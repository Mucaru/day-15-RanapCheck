"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { sendRoomAvailableEmail } from "@/lib/email";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const updateRoomSchema = z
  .object({
    availableBeds: z.number().int().min(0),
    totalBeds: z.number().int().min(1),
  })
  .refine((data) => data.availableBeds <= data.totalBeds, {
    message: "Kamar tersedia tidak boleh lebih dari total kamar.",
    path: ["availableBeds"],
  });

export async function updateRoomAvailability(
  roomTypeId: string,
  newAvailableBeds: number,
  newTotalBeds: number,
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_RS") {
    return { error: "Tidak diizinkan." };
  }

  const room = await db.roomType.findUnique({
    where: { id: roomTypeId },
    include: { hospital: true },
  });

  if (!room) {
    return { error: "Tipe kamar tidak ditemukan." };
  }

  // WAJIB: ownership check — admin cuma boleh update kamar RS yang dia kelola
  if (room.hospitalId !== session.user.hospitalId) {
    return { error: "Kamu tidak memiliki akses ke rumah sakit ini." };
  }

  const parsed = updateRoomSchema.safeParse({
    availableBeds: newAvailableBeds,
    totalBeds: newTotalBeds,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const wasFullOrEmpty = room.availableBeds === 0;
  const isNowAvailable = newAvailableBeds > 0;

  await db.roomType.update({
    where: { id: roomTypeId },
    data: {
      availableBeds: newAvailableBeds,
      totalBeds: newTotalBeds,
      lastUpdatedAt: new Date(),
    },
  });

  if (wasFullOrEmpty && isNowAvailable) {
    await notifyWatchers(room.hospitalId, roomTypeId, room.hospital.name, newAvailableBeds, room.category);
  }

  revalidatePath(`/rs/${room.hospitalId}`);
  revalidatePath("/cari");
  revalidatePath("/watchlist");
  revalidatePath("/dashboard");

  return { success: true };
}

async function notifyWatchers(
  hospitalId: string,
  roomTypeId: string,
  hospitalName: string,
  availableBeds: number,
  category: string,
) {
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const watchers = await db.watchlist.findMany({
    where: {
      hospitalId,
      AND: [
        { OR: [{ roomTypeId: null }, { roomTypeId }] },
        { OR: [{ notifiedAt: null }, { notifiedAt: { lt: twentyFourHoursAgo } }] },
      ],
    },
    include: { user: true },
  });

  if (watchers.length === 0) return;

  const results = await Promise.allSettled(
    watchers.map(async (watcher) => {
      const result = await sendRoomAvailableEmail({
        to: watcher.user.email,
        userName: watcher.user.name,
        hospitalName,
        hospitalId,
        availableBeds,
        category: watcher.roomTypeId ? category : undefined,
      });

      if (result.success) {
        await db.$transaction([
          db.watchlist.update({ where: { id: watcher.id }, data: { notifiedAt: new Date() } }),
          db.notificationLog.create({ data: { watchlistId: watcher.id } }),
        ]);
      }
    }),
  );

  const failed = results.filter((r) => r.status === "rejected").length;
  if (failed > 0) {
    console.error(`${failed} notifikasi gagal terkirim untuk hospital ${hospitalId}`);
  }
}

const createRoomSchema = z.object({
  category: z.enum(["VIP", "KELAS_1", "KELAS_2", "KELAS_3", "BPJS", "ICU", "ISOLASI"]),
  totalBeds: z.number().int().min(1).max(5000, "Angka tidak masuk akal"),
  availableBeds: z.number().int().min(0).max(5000),
});

export async function createRoomType(category: string, totalBeds: number, availableBeds: number) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN_RS" || !session.user.hospitalId) {
    return { error: "Tidak diizinkan." };
  }

  const parsed = createRoomSchema.safeParse({ category, totalBeds, availableBeds });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }
  if (parsed.data.availableBeds > parsed.data.totalBeds) {
    return { error: "Kamar tersedia tidak boleh lebih dari total kamar." };
  }

  try {
    await db.roomType.create({
      data: {
        hospitalId: session.user.hospitalId,
        category: parsed.data.category,
        totalBeds: parsed.data.totalBeds,
        availableBeds: parsed.data.availableBeds,
      },
    });

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      return { error: "Tipe kamar ini sudah ada. Silakan edit yang sudah ada." };
    }
    console.error("Gagal membuat tipe kamar:", error);
    return { error: "Terjadi kesalahan pada server." };
  }
}