"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Save, LoaderCircle, TriangleAlert } from "lucide-react";
import { updateRoomAvailability } from "@/actions/room";
import { ROOM_CATEGORY_LABELS, isDataStale } from "@/types/hospital";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RoomEditRowProps {
  room: {
    id: string;
    category: string;
    availableBeds: number;
    totalBeds: number;
    lastUpdatedAt: Date | string;
  };
}

export function RoomEditRow({ room }: RoomEditRowProps) {
  const [available, setAvailable] = useState(room.availableBeds);
  const [total, setTotal] = useState(room.totalBeds);
  const [isPending, startTransition] = useTransition();

  const stale = isDataStale(room.lastUpdatedAt);
  const isDirty = available !== room.availableBeds || total !== room.totalBeds;
  const isOvercapacity = available > total;

  function handleSave() {
    if (isOvercapacity) {
      toast.error("Kamar tersedia tidak boleh lebih dari total kamar.");
      return;
    }

    startTransition(async () => {
      const result = await updateRoomAvailability(room.id, available, total);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(
        `${ROOM_CATEGORY_LABELS[room.category as keyof typeof ROOM_CATEGORY_LABELS]} diperbarui`,
      );
    });
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between",
        stale
          ? "border-border border-l-4 border-l-status-limited bg-status-limited-bg/20"
          : "border-border",
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <p className="w-24 shrink-0 text-sm font-medium text-foreground">
          {
            ROOM_CATEGORY_LABELS[
              room.category as keyof typeof ROOM_CATEGORY_LABELS
            ]
          }
        </p>
        {stale && (
          <span className="flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] text-status-limited">
            <TriangleAlert className="size-3" />
            Belum update &gt;12 jam
          </span>
        )}
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <label className="text-xs text-muted-foreground">Tersedia</label>
          <input
            type="number"
            min={0}
            value={available}
            onChange={(e) => setAvailable(parseInt(e.target.value) || 0)}
            className={cn(
              "w-16 rounded-md border px-2 py-1 text-sm tabular-nums",
              isOvercapacity
                ? "border-destructive text-destructive"
                : "border-border",
            )}
          />
        </div>

        <span className="text-muted-foreground">/</span>

        <div className="flex items-center gap-1.5">
          <label className="text-xs text-muted-foreground">Total</label>
          <input
            type="number"
            min={1}
            value={total}
            onChange={(e) => setTotal(parseInt(e.target.value) || 1)}
            className="w-16 rounded-md border border-border px-2 py-1 text-sm tabular-nums"
          />
        </div>

        <Button
          size="sm"
          onClick={handleSave}
          disabled={isPending || !isDirty || isOvercapacity}
          className="gap-1.5"
        >
          {isPending ? (
            <LoaderCircle className="size-3.5 animate-spin" />
          ) : (
            <Save className="size-3.5" />
          )}
          Simpan
        </Button>
      </div>
    </div>
  );
}
