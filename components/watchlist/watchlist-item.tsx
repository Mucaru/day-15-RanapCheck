"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Trash2, MapPin } from "lucide-react";
import { removeFromWatchlist } from "@/actions/watchlist";
import { StatusBadge } from "@/components/hospital/status-badge";
import { StaleBadge } from "@/components/hospital/stale-badge";
import { ROOM_CATEGORY_LABELS } from "@/types/hospital";
import { buttonVariants } from "@/components/ui/button";
import { toast } from "sonner"
import { cn } from "@/lib/utils";

interface WatchlistItemProps {
  id: string;
  hospital: {
    id: string;
    name: string;
    address: string;
    roomTypes: {
      id: string;
      category: string;
      availableBeds: number;
      totalBeds: number;
      lastUpdatedAt: Date | string;
    }[];
  };
  roomType: { id: string; category: string } | null;
}

export function WatchlistItem({ id, hospital, roomType }: WatchlistItemProps) {
  const [isPending, startTransition] = useTransition();

  const relevantRooms = roomType
    ? hospital.roomTypes.filter((r) => r.id === roomType.id)
    : hospital.roomTypes;

  const totalAvailable = relevantRooms.reduce((sum, r) => sum + r.availableBeds, 0);
  const totalBeds = relevantRooms.reduce((sum, r) => sum + r.totalBeds, 0);
  const mostRecentUpdate = relevantRooms.reduce<Date | string | null>((latest, r) => {
    if (!latest) return r.lastUpdatedAt;
    return new Date(r.lastUpdatedAt) > new Date(latest) ? r.lastUpdatedAt : latest;
  }, null);

  function handleRemove() {
    startTransition(async () => {
        const result = await removeFromWatchlist(id);
        if(result?.error){
            toast.error(result.error)
        } else{
            toast.success("RS dihapus dari pantauan")
        }
    });
  }

  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
      <div className="flex-1">
        <h3 className="font-medium text-foreground">{hospital.name}</h3>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3" />
          {hospital.address}
        </p>
        {roomType && (
          <p className="mt-1 text-xs text-accent">
            Memantau: {ROOM_CATEGORY_LABELS[roomType.category as keyof typeof ROOM_CATEGORY_LABELS]}
          </p>
        )}

        <div className="mt-2 flex items-center gap-2">
          <StatusBadge availableBeds={totalAvailable} totalBeds={totalBeds} size="sm" />
          <span className="font-mono text-xs text-muted-foreground">
            {totalAvailable}/{totalBeds} kamar
          </span>
          {mostRecentUpdate && <StaleBadge lastUpdatedAt={mostRecentUpdate} />}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link href={`/rs/${hospital.id}`} className={cn(buttonVariants({ size: "sm", variant: "outline" }))}>
          Lihat
        </Link>
        <button
          type="button"
          onClick={handleRemove}
          disabled={isPending}
          className="rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
          title="Berhenti memantau"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </div>
  );
}