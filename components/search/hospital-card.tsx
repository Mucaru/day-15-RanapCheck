import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { HospitalWithDistance, ROOM_CATEGORY_LABELS, getAvailabilityStatus } from "@/types/hospital";
import { StatusBadge } from "@/components/hospital/status-badge";
import { StaleBadge } from "@/components/hospital/stale-badge";
import { CompareCheckbox } from "./compare-checkbox";
import { formatDistance } from "@/lib/geo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { StatusNumber } from "@/components/ui/status-number";

interface HospitalCardProps {
  hospital: HospitalWithDistance;
}

function sanitizePhoneForTel(phone: string | null): string {
  if (!phone) return "";
  return phone.replace(/[^\d+]/g, "");
};

export function HospitalCard({ hospital }: HospitalCardProps) {
  const totalAvailable = hospital.roomTypes.reduce((sum, r) => sum + r.availableBeds, 0);
  const totalBeds = hospital.roomTypes.reduce((sum, r) => sum + r.totalBeds, 0);
  const mostRecentUpdate = hospital.roomTypes.reduce<Date | string | null>((latest, r) => {
    if (!latest) return r.lastUpdatedAt;
    return new Date(r.lastUpdatedAt) > new Date(latest) ? r.lastUpdatedAt : latest;
  }, null);

  const status = getAvailabilityStatus(totalAvailable, totalBeds);

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-medium text-foreground">{hospital.name}</h3>
          <p className="mt-1 flex items-start gap-1.5 text-xs text-muted-foreground sm:items-center">
            <MapPin className="mt-0.5 size-3.5 shrink-0 sm:mt-0" />
            <span className="line-clamp-2 sm:line-clamp-1">{hospital.address}</span>
            {hospital.distanceKm !== null && (
              <span className="hidden shrink-0 font-mono text-accent sm:inline">
                {" "}· {formatDistance(hospital.distanceKm)}
              </span>
            )}
          </p>
          {hospital.distanceKm !== null && (
            <p className="mt-1 block font-mono text-xs text-accent sm:hidden">
              Jarak: {formatDistance(hospital.distanceKm)}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-end text-right">
          <span
            className={cn(
              "font-mono text-2xl font-bold leading-none tabular-nums",
              <StatusNumber value={totalAvailable} status={status} className="text-2xl font-bold leading-none" />
            )}
          >
            {totalAvailable}
          </span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Kamar Kosong
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {hospital.roomTypes.slice(0, 4).map((rt) => (
          <span
            key={rt.id}
            className="inline-flex items-center gap-1.5 rounded-md border border-border/60 bg-muted/30 px-2.5 py-1 text-[11px]"
          >
            <span className="font-medium text-muted-foreground">
              {ROOM_CATEGORY_LABELS[rt.category]}
            </span>
            <span className="tabular-nums">
              <span
                className={cn(
                  "text-sm font-bold",
                  rt.availableBeds > 0 ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {rt.availableBeds}
              </span>
              <span className="text-muted-foreground">/{rt.totalBeds}</span>
            </span>
          </span>
        ))}
        {hospital.roomTypes.length > 4 && (
          <span className="inline-flex items-center px-1 text-[11px] font-medium text-muted-foreground">
            +{hospital.roomTypes.length - 4} lainnya
          </span>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-4 border-t border-border/50 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <StatusBadge availableBeds={totalAvailable} totalBeds={totalBeds} size="sm" />
          {mostRecentUpdate && <StaleBadge lastUpdatedAt={mostRecentUpdate} />}
        </div>

        <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end">
          <CompareCheckbox hospitalId={hospital.id} />

          <div className="flex items-center gap-2">
            <a
              href={`tel:${sanitizePhoneForTel(hospital.phone)}`}
              className={cn(buttonVariants({ size: "sm", variant: "outline" }), "gap-1.5 bg-background")}
            >
              <Phone className="size-3.5" />
              <span className="hidden sm:inline">Telepon</span>
            </a>
            <Link href={`/rs/${hospital.id}`} className={cn(buttonVariants({ size: "sm" }))}>
              Detail
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}