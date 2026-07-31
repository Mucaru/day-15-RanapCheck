import Link from "next/link";
import { Phone, MapPin, Wallet, BedDouble } from "lucide-react";
import { StatusBadge } from "@/components/hospital/status-badge";
import { StaleBadge } from "@/components/hospital/stale-badge";
import { getAvailabilityStatus } from "@/types/hospital";
import { ROOM_CATEGORY_LABELS } from "@/types/hospital";
import { buttonVariants } from "@/components/ui/button";
import { StatusNumber } from "@/components/ui/status-number";
import { cn } from "@/lib/utils";

function sanitizePhoneForTel(phone: string | null): string {
  if (!phone) return "";
  return phone.replace(/[^\d+]/g, "");
}

function formatCompactPrice(price: number): string {
  if (price === 0) return "Gratis";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(price);
}

interface ComparisonCardProps {
  hospital: {
    id: string;
    name: string;
    address: string;
    phone: string;
    roomTypes: {
      id: string;
      category: string;
      availableBeds: number;
      totalBeds: number;
      pricePerDay: number | null;
      lastUpdatedAt: Date | string;
    }[];
  };
  badges: ("cheapest" | "mostAvailable" | "nearest")[];
}

const BADGE_CONFIG = {
  cheapest: { label: "Termurah", icon: Wallet },
  mostAvailable: { label: "Kamar terbanyak", icon: BedDouble },
  nearest: { label: "Terdekat", icon: MapPin },
} as const;

export function ComparisonCard({ hospital, badges }: ComparisonCardProps) {
  const totalAvailable = hospital.roomTypes.reduce(
    (sum, r) => sum + r.availableBeds,
    0,
  );
  const totalBedsAll = hospital.roomTypes.reduce((s, r) => s + r.totalBeds, 0);
  const overallStatus = getAvailabilityStatus(totalAvailable, totalBedsAll);
  const mostRecentUpdate = hospital.roomTypes.reduce<Date | string | null>(
    (latest, r) => {
      if (!latest) return r.lastUpdatedAt;
      return new Date(r.lastUpdatedAt) > new Date(latest)
        ? r.lastUpdatedAt
        : latest;
    },
    null,
  );

  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border bg-card p-4",
        badges.length > 0
          ? "border-accent ring-1 ring-accent/30"
          : "border-border",
      )}
    >
      {badges.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {badges.map((b) => {
            const config = BADGE_CONFIG[b];
            const Icon = config.icon;
            return (
              <span
                key={b}
                className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-medium text-accent"
              >
                <Icon className="size-3" />
                {config.label}
              </span>
            );
          })}
        </div>
      )}

      <h3 className="font-medium text-foreground">{hospital.name}</h3>
      <p className="mt-0.5 flex items-start gap-1 text-xs text-muted-foreground">
        <MapPin className="mt-0.5 size-3 shrink-0" />
        {hospital.address}
      </p>

      <div className="mt-3 flex items-center justify-between rounded-lg bg-muted p-2.5">
        <div>
          <p className="text-[11px] text-muted-foreground">Kamar tersedia</p>
          <StatusNumber
            value={totalAvailable}
            status={overallStatus}
            className="text-lg"
          />
        </div>
        {mostRecentUpdate && (
          <StaleBadge lastUpdatedAt={mostRecentUpdate} compact />
        )}
      </div>

      <div className="mt-3 flex-1 space-y-1.5">
        {hospital.roomTypes.map((rt) => (
          <div
            key={rt.id}
            className="flex items-center justify-between text-xs"
          >
            <span className="text-muted-foreground">
              {
                ROOM_CATEGORY_LABELS[
                  rt.category as keyof typeof ROOM_CATEGORY_LABELS
                ]
              }
            </span>
            <div className="flex items-center justify-end gap-2">
              <StatusBadge
                availableBeds={rt.availableBeds}
                totalBeds={rt.totalBeds}
                size="sm"
              />
              <span className="w-12 text-center font-mono tabular-nums text-foreground">
                {rt.availableBeds}/{rt.totalBeds}
              </span>
              {typeof rt.pricePerDay === "number" && (
                <span className="min-w-[52px] text-right font-mono text-[11px] tabular-nums text-muted-foreground">
                  {formatCompactPrice(rt.pricePerDay)}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <a
          href={`tel:${sanitizePhoneForTel(hospital.phone)}`}
          className={cn(
            buttonVariants({ size: "sm", variant: "outline" }),
            "flex-1 gap-1.5",
          )}
        >
          <Phone className="size-3.5" />
          Telepon
        </a>
        <Link
          href={`/rs/${hospital.id}`}
          className={cn(buttonVariants({ size: "sm" }), "flex-1")}
        >
          Detail
        </Link>
      </div>
    </div>
  );
}
