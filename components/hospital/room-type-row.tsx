import { ROOM_CATEGORY_LABELS, RoomTypeWithStatus } from "@/types/hospital";
import { StatusBadge } from "./status-badge";
import { StaleBadge } from "./stale-badge";

interface RoomTypeRowProps {
  room: RoomTypeWithStatus;
}

export function RoomTypeRow({ room }: RoomTypeRowProps) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border p-3">
      <div>
        <p className="text-sm font-medium text-foreground">
          {ROOM_CATEGORY_LABELS[room.category]}
        </p>
        <div className="mt-1 flex items-center gap-2">
          <StatusBadge
            availableBeds={room.availableBeds}
            totalBeds={room.totalBeds}
            size="sm"
          />
          <StaleBadge lastUpdatedAt={room.lastUpdatedAt} compact />
        </div>
      </div>
      <div className="text-right">
        <p className="font-mono text-sm font-semibold text-foreground tabular-nums">
          {room.availableBeds}/{room.totalBeds}
        </p>
        {room.pricePerDay && (
          <p className="text-xs text-muted-foreground font-mono">
            Rp{room.pricePerDay.toLocaleString("id-ID")}/hari
          </p>
        )}
      </div>
    </div>
  );
}
