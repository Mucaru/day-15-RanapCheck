import { Clock } from "lucide-react";
import { isDataStale } from "@/types/hospital";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

interface StaleBadgeProps {
  lastUpdatedAt: Date | string;
  compact?: boolean;
}

export function StaleBadge({ lastUpdatedAt, compact = false }: StaleBadgeProps) {
  const stale = isDataStale(lastUpdatedAt);
  const relativeTime = formatDistanceToNow(new Date(lastUpdatedAt), {
    addSuffix: true,
    locale: id,
  });

  if (compact) {
    return (
      <span
        className={
          stale
            ? "inline-flex items-center gap-0.5 text-[11px] text-status-limited"
            : "inline-flex items-center gap-0.5 text-[11px] text-muted-foreground"
        }
        title={`Update ${relativeTime}${stale ? " — info mungkin belum terkini" : ""}`}
      >
        <Clock className="size-3" />
        {stale && "⚠"}
      </span>
    );
  }

  return (
    <span
      className={
        stale
          ? "inline-flex items-center gap-1 text-[11px] text-status-limited"
          : "inline-flex items-center gap-1 text-[11px] text-muted-foreground"
      }
      title={stale ? "Info mungkin belum terkini — sebaiknya konfirmasi ulang" : undefined}
    >
      <Clock className="size-3" />
      Update {relativeTime}
      {stale && " ⚠️"}
    </span>
  );
}