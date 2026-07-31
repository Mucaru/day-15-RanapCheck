"use client";

import dynamic from "next/dynamic";
import { HospitalWithDistance } from "@/types/hospital";
import { cn } from "@/lib/utils";

const HospitalMapInner = dynamic(
  () => import("./hospital-map-inner").then((mod) => mod.HospitalMapInner),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center rounded-xl bg-muted">
        <p className="text-sm text-muted-foreground">Memuat peta...</p>
      </div>
    ),
  },
);

const LEGEND_ITEMS = [
  { label: "Tersedia", color: "bg-status-available" },
  { label: "Terbatas", color: "bg-status-limited" },
  { label: "Penuh", color: "bg-status-full" },
];

interface HospitalMapProps {
  hospitals: HospitalWithDistance[];
  userLocation: { lat: number; lng: number } | null;
}

export function HospitalMap({ hospitals, userLocation }: HospitalMapProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card p-3 shadow-sm">
        <p className="text-sm font-medium text-foreground">
          {hospitals.length} <span className="font-normal text-muted-foreground">rumah sakit ditemukan</span>
        </p>
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground">
          {LEGEND_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-full", item.color)} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="h-[300px] w-full overflow-hidden rounded-xl border border-border md:h-[450px]">
        <HospitalMapInner hospitals={hospitals} userLocation={userLocation} />
      </div>
    </div>
  );
}