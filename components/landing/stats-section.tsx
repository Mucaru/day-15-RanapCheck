import { Building2, BedDouble, MapPinned } from "lucide-react";
import { StatCard } from "./stat-card";
import { db } from "@/lib/db";

export async function StatsSection() {
  const [hospitalCount, availableBeds, roomTypeCount] = await Promise.all([
    db.hospital.count({ where: { status: "APPROVED" } }),
    db.roomType.aggregate({
      _sum: { availableBeds: true },
      where: { hospital: { status: "APPROVED" } },
    }),
    db.roomType.count({ where: { hospital: { status: "APPROVED" } } }),
  ]);

  return (
    // REVISI: Wajib ada `relative z-10`. Margin-top ditarik lebih ekstrem (-mt-14)
    // max-w ditarik dari 4xl ke 5xl biar kalau angkanya ribuan nggak desak-desakan.
    <section className="relative z-10 mx-auto -mt-14 max-w-5xl px-6">
      
      {/* REVISI: Gap dilebarin di layar besar (lg:gap-8) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:gap-8">
        <StatCard value={hospitalCount} label="Rumah sakit terdaftar">
          <Building2 className="size-5" /> {/* Color di-handle di wrapper StatCard */}
        </StatCard>
        
        <StatCard
          value={availableBeds._sum.availableBeds ?? 0}
          label="Kamar tersedia hari ini"
        >
          <BedDouble className="size-5" />
        </StatCard>
        
        <StatCard value={roomTypeCount} label="Tipe kamar terpantau">
          <MapPinned className="size-5" />
        </StatCard>
      </div>
    </section>
  );
}