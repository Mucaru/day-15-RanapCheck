"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { X, GitCompareArrows } from "lucide-react";
import { useCompareSelection } from "@/hooks/use-compare-selection";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CompareBar() {
  const { selectedIds, toggle } = useCompareSelection();
  const searchParams = useSearchParams();
  const router = useRouter();

  if (selectedIds.length < 1) return null;

function handleCompareClick() {
  if (selectedIds.length < 2) return;

  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  console.log("DEBUG compare click:", { lat, lng, allParams: searchParams.toString() });

  const compareUrl = new URLSearchParams();
  compareUrl.set("ids", selectedIds.join(","));
  if (lat && lng) {
    compareUrl.set("lat", lat);
    compareUrl.set("lng", lng);
  }

  router.push(`/bandingkan?${compareUrl.toString()}`);
}

  return (
    <div className="fixed inset-x-0 bottom-4 z-50 mx-auto flex w-fit items-center gap-3 rounded-full border border-border bg-card px-4 py-2.5 shadow-lg">
      <span className="text-sm text-foreground">
        <span className="font-mono font-semibold">{selectedIds.length}</span> RS dipilih
      </span>

      <div className="flex -space-x-1">
        {selectedIds.slice(0, 3).map((id) => (
          <button
            key={id}
            onClick={() => toggle(id)}
            className="flex size-5 items-center justify-center rounded-full border border-card bg-muted text-muted-foreground hover:bg-destructive hover:text-white"
            title="Hapus dari perbandingan"
          >
            <X className="size-3" />
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={handleCompareClick}
        disabled={selectedIds.length < 2}
        className={cn(buttonVariants({ size: "sm" }), "gap-1.5 disabled:pointer-events-none disabled:opacity-40")}
      >
        <GitCompareArrows className="size-3.5" />
        Bandingkan {selectedIds.length >= 2 ? `(${selectedIds.length})` : ""}
      </button>
    </div>
  );
}