"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { haversineDistance } from "@/lib/geo";
import { HospitalWithDistance, RoomCategory } from "@/types/hospital";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";

interface SearchHospitalsParams {
  category?: RoomCategory;
  lat?: number;
  lng?: number;
  radiusKm?: number;
}

export async function searchHospitals({
  category,
  lat,
  lng,
  radiusKm = 10,
}: SearchHospitalsParams): Promise<HospitalWithDistance[]> {
  const hasGeo = lat !== undefined && lng !== undefined;

  const hospitals = await db.hospital.findMany({
    where: {
      status: "APPROVED",
      ...(category && { roomTypes: { some: { category } } }),
    },
    include: {
      roomTypes: category ? { where: { category } } : true,
    },
  });

  let result: HospitalWithDistance[] = hospitals.map((h) => ({
    id: h.id,
    name: h.name,
    address: h.address,
    lat: h.lat,
    lng: h.lng,
    phone: h.phone,
    roomTypes: h.roomTypes,
    distanceKm: hasGeo ? haversineDistance(lat, lng, h.lat, h.lng) : null,
  }));

  if (hasGeo) {
    result = result.filter((h) => h.distanceKm !== null && h.distanceKm <= radiusKm);
  }

  result.sort((a, b) => {
    if (a.distanceKm !== null && b.distanceKm !== null) {
      return a.distanceKm - b.distanceKm;
    }
    return a.name.localeCompare(b.name);
  });

  return result;
}

export async function getHospitalById(id: string) {
    const hospital = await db.hospital.findUnique({
        where: { id, status: "APPROVED"},
        include: {
            roomTypes: {orderBy: {category: "asc"} },
        },
    });
    return hospital;
}

export async function getHospitalsByIds(ids: string[]) {
    const hospitals = await db.hospital.findMany({
        where: { id: {in: ids}, status: "APPROVED"},
        include: { roomTypes: { orderBy: { category: "asc" } } },
    });

    return ids
    .map((id) => hospitals.find((h) => h.id === id))
    .filter((h): h is NonNullable<typeof h> => h !== undefined);
}   

export async function findNearestAvailableHospital(lat: number, lng: number, radiusKm = 25) {
  const hospitals = await searchHospitals({ lat, lng, radiusKm });

  const notFull = hospitals.filter((h) => {
    const totalAvailable = h.roomTypes.reduce((sum, r) => sum + r.availableBeds, 0);
    return totalAvailable > 0;
  });

  const allFull = hospitals.length > 0 && notFull.length === 0;

  return {
    best: notFull.length > 0 ? notFull[0] : hospitals.length > 0 ? hospitals[0] : null,
    alternatives: (notFull.length > 0 ? notFull.slice(1) : hospitals.slice(1)).slice(0, 4),
    allFull,
  };
}

export async function getMyHospital() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_RS" || !session.user.hospitalId) {
    return null;
  }

  return db.hospital.findUnique({
    where: { id: session.user.hospitalId },
    include: { roomTypes: { orderBy: { category: "asc" } } },
  });
}

const registerHospitalSchema = z.object({
  hospitalName: z.string().min(3, "Nama RS minimal 3 karakter"),
  address: z.string().min(5, "Alamat minimal 5 karakter"),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  phone: z.string().min(6, "Nomor telepon tidak valid"),
  adminName: z.string().min(2, "Nama minimal 2 karakter"),
  adminEmail: z.string().email("Email tidak valid"),
  adminPassword: z.string().min(8, "Password minimal 8 karakter"),
});

export async function registerHospital(formData: FormData) {
  const parsed = registerHospitalSchema.safeParse({
    hospitalName: formData.get("hospitalName"),
    address: formData.get("address"),
    lat: formData.get("lat"),
    lng: formData.get("lng"),
    phone: formData.get("phone"),
    adminName: formData.get("adminName"),
    adminEmail: formData.get("adminEmail"),
    adminPassword: formData.get("adminPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { hospitalName, address, lat, lng, phone, adminName, adminEmail, adminPassword } = parsed.data;

  const existingUser = await db.user.findUnique({ where: { email: adminEmail } });
  if (existingUser) {
    return { error: "Email sudah terdaftar." };
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  try {
    await db.$transaction(async (tx) => {
      const admin = await tx.user.create({
        data: { name: adminName, email: adminEmail, passwordHash, role: "ADMIN_RS" },
      });

      const hospital = await tx.hospital.create({
        data: {
          name: hospitalName,
          address,
          lat,
          lng,
          phone,
          status: "PENDING",
          createdById: admin.id,
          admins: { connect: { id: admin.id } },
        },
      });

      await tx.user.update({
        where: { id: admin.id },
        data: { hospitalId: hospital.id },
      });
    });

    return { success: true, email: adminEmail };
  } catch (error) {
    console.error("Gagal mendaftarkan RS:", error);
    return { error: "Terjadi kesalahan saat menyimpan data. Silakan coba lagi." };
  }
}

export async function getPendingHospitals() {
  const session = await auth();
  if (!session?.user || session.user.role !== "SUPERADMIN") return [];

  return db.hospital.findMany({
    where: { status: "PENDING" },
    select: {
      id: true,
      name: true,
      address: true,
      phone: true,
      createdAt: true,
      _count: { select: { roomTypes: true } },
      createdBy: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function getHospitalHistory() {
  const session = await auth();
  if (!session?.user || session.user.role !== "SUPERADMIN") return [];

  return db.hospital.findMany({
    where: { status: { in: ["APPROVED", "REJECTED"] } },
    select: {
      id: true,
      name: true,
      status: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: "desc" },
    take: 20,
  });
}

export async function approveHospital(hospitalId: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "SUPERADMIN") {
    return { error: "Tidak diizinkan." };
  }

  try {
    await db.hospital.update({
      where: { id: hospitalId, status: "PENDING" },
      data: { status: "APPROVED" },
    });

    revalidatePath("/approval");
    revalidatePath("/cari");
    return { success: true };
  } catch {
    return { error: "RS tidak ditemukan atau sudah diproses sebelumnya." };
  }
}

export async function rejectHospital(hospitalId: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "SUPERADMIN") {
    return { error: "Tidak diizinkan." };
  }

  try {
    await db.hospital.update({
      where: { id: hospitalId, status: "PENDING" },
      data: { status: "REJECTED" },
    });

    revalidatePath("/approval");
    return { success: true };
  } catch {
    return { error: "RS tidak ditemukan atau sudah diproses sebelumnya." };
  }
}