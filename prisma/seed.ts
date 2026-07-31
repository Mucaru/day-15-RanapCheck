import "dotenv/config";
import { PrismaClient } from "../lib/generated/prisma";
import { PrismaNeon } from "@prisma/adapter-neon";
import bcrypt from "bcryptjs";

const neon = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const db = new PrismaClient({ adapter: neon });

async function main() {
  console.log("🌱 Seeding demo data...");

  // Bersihkan demo data lama saja (scoped, bukan wipe semua)
  // Urutan penting: hapus dari child ke parent, dan scope hospital juga cover
  // yang createdBy-nya user demo (bukan cuma nama RS mengandung "(Demo)")
  await db.watchlist.deleteMany({
    where: { user: { email: { contains: "@demo.ranapcheck.id" } } },
  });
  await db.roomType.deleteMany({
    where: {
      hospital: {
        OR: [
          { name: { contains: "(Demo)" } },
          { createdBy: { email: { contains: "@demo.ranapcheck.id" } } },
        ],
      },
    },
  });
  await db.hospital.deleteMany({
    where: {
      OR: [
        { name: { contains: "(Demo)" } },
        { createdBy: { email: { contains: "@demo.ranapcheck.id" } } },
      ],
    },
  });
  await db.user.deleteMany({
    where: { email: { contains: "@demo.ranapcheck.id" } },
  });

  const passwordHash = await bcrypt.hash("demo12345", 10);

  const superadmin = await db.user.create({
    data: {
      name: "Superadmin Demo",
      email: "superadmin@demo.ranapcheck.id",
      passwordHash,
      role: "SUPERADMIN",
    },
  });

  const adminUser = await db.user.create({
    data: {
      name: "Admin RS Demo",
      email: "admin@demo.ranapcheck.id",
      passwordHash,
      role: "ADMIN_RS",
    },
  });

  const adminUser2 = await db.user.create({
    data: {
      name: "Admin RS Demo 2",
      email: "admin2@demo.ranapcheck.id",
      passwordHash,
      role: "ADMIN_RS",
    },
  });

  const regularUser = await db.user.create({
    data: {
      name: "Warga Demo",
      email: "user@demo.ranapcheck.id",
      passwordHash,
      role: "USER",
    },
  });

  const hospitalsData = [
    {
      name: "RS Sardjito (Demo)",
      address: "Jl. Kesehatan No. 1, Sekip, Yogyakarta",
      lat: -7.7686,
      lng: 110.3733,
      phone: "0274-560000",
    },
    {
      name: "RS PKU Muhammadiyah (Demo)",
      address: "Jl. KH Ahmad Dahlan No. 20, Yogyakarta",
      lat: -7.8014,
      lng: 110.3644,
      phone: "0274-512653",
    },
    {
      name: "RS Bethesda (Demo)",
      address: "Jl. Jenderal Sudirman No. 70, Yogyakarta",
      lat: -7.7826,
      lng: 110.3776,
      phone: "0274-562246",
    },
    {
      name: "RSUD Kota Yogyakarta (Demo)",
      address: "Jl. Wirosaban No. 1, Yogyakarta",
      lat: -7.8156,
      lng: 110.3789,
      phone: "0274-371195",
    },
    // Wilayah Cilegon & sekitarnya (buat testing radius/nearest)
    {
      name: "RSUD Cilegon (Demo)",
      address: "Jl. Prof. Dr. Sitanala, Ciwaduk, Cilegon",
      lat: -6.0025,
      lng: 106.0416,
      phone: "0254-391271",
    },
    {
      name: "RS Krakatau Medika (Demo)",
      address: "Jl. Semang Raya, Kel. Kotasari, Cilegon",
      lat: -6.0198,
      lng: 106.0533,
      phone: "0254-372940",
    },
    {
      name: "RS Kurnia Cilegon (Demo)",
      address: "Jl. SA Tirtayasa No. 5, Cilegon",
      lat: -5.9908,
      lng: 106.0546,
      phone: "0254-397979",
    },
    {
      name: "RSIA Fatimah Cilegon (Demo)",
      address: "Jl. Jombang Masjid No. 40, Cilegon",
      lat: -6.0089,
      lng: 106.0287,
      phone: "0254-374388",
    },
    {
      name: "RSUD Kota Serang (Demo)",
      address: "Jl. Kh. Sochari, Kel. Cipare, Serang",
      lat: -6.1244,
      lng: 106.1508,
      phone: "0254-200022",
    },
  ];

  const roomCategories = [
    "VIP",
    "KELAS_1",
    "KELAS_2",
    "KELAS_3",
    "BPJS",
    "ICU",
    "ISOLASI",
  ] as const;

  const CATEGORY_PRICE_RANGE: Record<string, [number, number]> = {
    VIP: [800_000, 1_500_000],
    KELAS_1: [500_000, 800_000],
    KELAS_2: [300_000, 500_000],
    KELAS_3: [150_000, 300_000],
    ICU: [1_000_000, 2_000_000],
    ISOLASI: [700_000, 1_200_000],
    BPJS: [0, 0], // null, BPJS nggak ada harga per hari
  };

  for (const h of hospitalsData) {
    const isKrakatau = h.name.includes("Krakatau Medika");
    const assignedAdmin = isKrakatau ? adminUser2 : adminUser;

    const hospital = await db.hospital.create({
      data: {
        ...h,
        status: "APPROVED",
        createdById: adminUser.id,
        admins: { connect: { id: assignedAdmin.id } },
      },
    });

    if (isKrakatau) {
      await db.user.update({
        where: { id: adminUser2.id },
        data: { hospitalId: hospital.id },
      });
    } else if (h === hospitalsData[0]) {
      await db.user.update({
        where: { id: adminUser.id },
        data: { hospitalId: hospital.id },
      });
    }

    for (const category of roomCategories) {
      const totalBeds = Math.floor(Math.random() * 15) + 5;
      const availableBeds = Math.floor(Math.random() * (totalBeds + 1));
      const [min, max] = CATEGORY_PRICE_RANGE[category];
      const price =
        category === "BPJS"
          ? null
          : Math.floor((Math.random() * (max - min) + min) / 50_000) * 50_000;

      await db.roomType.create({
        data: {
          hospitalId: hospital.id,
          category,
          totalBeds,
          availableBeds,
          pricePerDay: price,
          lastUpdatedAt: new Date(
            Date.now() - Math.random() * 1000 * 60 * 60 * 6,
          ),
        },
      });
    }
  }

  console.log("✅ Seed selesai!");
  console.log("Login demo:");
  console.log("  Superadmin: superadmin@demo.ranapcheck.id / demo12345");
  console.log("  Admin RS:   admin@demo.ranapcheck.id / demo12345");
  console.log("  User:       user@demo.ranapcheck.id / demo12345");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
