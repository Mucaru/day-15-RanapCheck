import { cn } from "@/lib/utils";
import { AvailabilityStatus } from "@/types/hospital";

const STATUS_COLOR_MAP: Record<AvailabilityStatus, string> = {
  available: "text-status-available",
  limited: "text-status-limited",
  full: "text-status-full",
};

interface StatusNumberProps extends React.HTMLAttributes<HTMLSpanElement> {
  value: number;
  status: AvailabilityStatus;
}

export function StatusNumber({ value, status, className, ...props }: StatusNumberProps) {
  return (
    <span
      className={cn("font-mono font-semibold tabular-nums", STATUS_COLOR_MAP[status], className)}
      data-status={status}
      {...props}
    >
      {value.toLocaleString("id-ID")}
    </span>
  );
}