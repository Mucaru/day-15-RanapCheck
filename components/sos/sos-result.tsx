"use client";

import Link from "next/link";
import {
  Phone,
  MapPin,
  ChevronDown,
  ChevronUp,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";
import { HospitalWithDistance, ROOM_CATEGORY_LABELS } from "@/types/hospital";
import { StatusBadge } from "@/components/hospital/status-badge";
import { StaleBadge } from "@/components/hospital/stale-badge";
import { StatusNumber } from "@/components/ui/status-number";
import { buttonVariants } from "@/components/ui/button";
import { formatDistance } from "@/lib/geo";
import { cn } from "@/lib/utils";
import { getAvailabilityStatus } from "@/types/hospital";

function sanitizePhoneForTel(phone: string | null): string {
  if (!phone) return "";
  return phone.replace(/[^\d+]/g, "");
}

interface SosResultProps {
  best: HospitalWithDistance;
  alternatives: HospitalWithDistance[];
  allFull: boolean;
}

export function SosResult({ best, alternatives, allFull }: SosResultProps) {
  const [showAlternatives, setShowAlternatives] = useState(false);
  const totalAvailable = best.roomTypes.reduce(
    (sum, r) => sum + r.availableBeds,
    0,
  );
  const totalBedsAll = best.roomTypes.reduce((s, r) => s + r.totalBeds, 0);
  const overallStatus = getAvailabilityStatus(totalAvailable, totalBedsAll);
  const CRITICAL_CATEGORIES = ["ICU", "ISOLASI"];
  const mostRecentUpdate = best.roomTypes.reduce<Date | string | null>(
    (latest, r) => {
      if (!latest) return r.lastUpdatedAt;
      return new Date(r.lastUpdatedAt) > new Date(latest)
        ? r.lastUpdatedAt
        : latest;
    },
    null,
  );

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-primary px-6 py-12 text-primary-foreground">
      {allFull && (
        <div className="mb-4 flex items-center gap-2 rounded-full bg-status-full/20 px-4 py-1.5 text-sm text-status-full">
          <TriangleAlert className="size-4" />
          Semua RS di sekitar penuh — ini yang terdekat
        </div>
      )}

      <div className="w-full max-w-md rounded-2xl bg-card p-6 text-foreground shadow-2xl">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Rekomendasi terdekat
        </p>
        <h1 className="mt-1 text-xl font-semibold text-foreground">
          {best.name}
        </h1>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-3.5" />
          {best.address}
          {best.distanceKm !== null && (
            <span className="font-mono text-accent">
              {" "}
              · {formatDistance(best.distanceKm)}
            </span>
          )}
        </p>

        <div className="mt-4 flex items-center justify-between rounded-lg bg-muted p-3">
          <div>
            <p className="text-xs text-muted-foreground">Kamar tersedia</p>
            <StatusNumber
              value={totalAvailable}
              status={overallStatus}
              className="text-2xl"
            />
          </div>
          <div className="text-right">
            <StatusBadge
              availableBeds={totalAvailable}
              totalBeds={best.roomTypes.reduce((s, r) => s + r.totalBeds, 0)}
            />
            {mostRecentUpdate && (
              <div className="mt-1">
                <StaleBadge lastUpdatedAt={mostRecentUpdate} />
              </div>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {best.roomTypes
            .filter((rt) => rt.availableBeds > 0)
            .sort((a, b) => {
              const aCritical = CRITICAL_CATEGORIES.includes(a.category);
              const bCritical = CRITICAL_CATEGORIES.includes(b.category);
              if (aCritical && !bCritical) return -1;
              if (!aCritical && bCritical) return 1;
              return b.availableBeds - a.availableBeds;
            })
            .slice(0, 4)
            .map((rt) => (
              <span
                key={rt.id}
                className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] text-muted-foreground"
              >
                {ROOM_CATEGORY_LABELS[rt.category]}:{" "}
                <span className="font-medium text-foreground">
                  {rt.availableBeds}
                </span>
              </span>
            ))}
          {best.roomTypes.filter((rt) => rt.availableBeds > 0).length > 4 && (
            <span className="rounded-md px-1 py-0.5 text-[11px] text-muted-foreground/70">
              +{best.roomTypes.filter((rt) => rt.availableBeds > 0).length - 4}{" "}
              lainnya
            </span>
          )}
        </div>
        <a
          href={`tel:${sanitizePhoneForTel(best.phone)}`}
          className={cn(
            buttonVariants({ size: "lg" }),
            "mt-5 w-full gap-2 bg-status-full text-white hover:bg-status-full/90",
          )}
        >
          <Phone className="size-5" />
          Telepon Sekarang
        </a>

        <Link
          href={`/rs/${best.id}`}
          className="mt-2 block text-center text-sm text-accent underline"
        >
          Lihat detail lengkap
        </Link>
      </div>

      {alternatives.length > 0 && (
        <div className="mt-4 w-full max-w-md">
          <button
            type="button"
            onClick={() => setShowAlternatives((s) => !s)}
            className="flex w-full items-center justify-center gap-1.5 text-sm text-primary-foreground/80 hover:text-primary-foreground"
          >
            {showAlternatives ? "Sembunyikan" : "Lihat RS lain"}
            {showAlternatives ? (
              <ChevronUp className="size-4" />
            ) : (
              <ChevronDown className="size-4" />
            )}
          </button>

          {showAlternatives && (
            <div className="mt-3 space-y-2">
              {alternatives.map((h) => {
                const avail = h.roomTypes.reduce(
                  (sum, r) => sum + r.availableBeds,
                  0,
                );
                return (
                  <Link
                    key={h.id}
                    href={`/rs/${h.id}`}
                    className="flex items-center justify-between rounded-lg bg-card/95 p-3 text-foreground hover:bg-card"
                  >
                    <div>
                      <p className="text-sm font-medium">{h.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {h.distanceKm !== null && formatDistance(h.distanceKm)}{" "}
                        · {avail} kamar
                      </p>
                    </div>
                    <StatusBadge
                      availableBeds={avail}
                      totalBeds={h.roomTypes.reduce(
                        (s, r) => s + r.totalBeds,
                        0,
                      )}
                      size="sm"
                    />
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}

      <Link
        href="/cari"
        className="mt-6 text-sm text-primary-foreground/60 underline hover:text-primary-foreground/90"
      >
        Cari manual sebagai gantinya
      </Link>
    </div>
  );
}
