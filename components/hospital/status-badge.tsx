import { CircleCheck, TriangleAlert, CircleX } from "lucide-react";
import { getAvailabilityStatus } from "@/types/hospital";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  availableBeds: number;
  totalBeds: number;
  size?: "sm" | "md";
}

const STATUS_CONFIG = {
  available: {
    label: "Tersedia",
    icon: CircleCheck,
    bg: "bg-status-available-bg",
    text: "text-status-available",
  },
  limited: {
    label: "Terbatas",
    icon: TriangleAlert,
    bg: "bg-status-limited-bg",
    text: "text-status-limited",
  },
  full: {
    label: "Penuh",
    icon: CircleX,
    bg: "bg-status-full-bg",
    text: "text-status-full",
  },
} as const;

export function StatusBadge({ availableBeds, totalBeds, size = "md" }: StatusBadgeProps) {
  const status = getAvailabilityStatus(availableBeds, totalBeds);
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium",
        config.bg,
        config.text,
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
      )}
    >
      <Icon className={size === "sm" ? "size-3" : "size-3.5"} />
      {config.label}
    </span>
  );
}