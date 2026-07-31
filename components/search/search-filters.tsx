"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import {
  MapPin,
  LoaderCircle,
  SlidersHorizontal,
  X,
  List,
  Map as MapIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROOM_CATEGORY_LABELS, RoomCategory } from "@/types/hospital";
import { cn } from "@/lib/utils";

const RADIUS_OPTIONS = [5, 10, 25, 50];

export function SearchFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const activeCategory = searchParams.get("kategori") as RoomCategory | null;
  const activeRadius = searchParams.get("radius") ?? "10";
  const hasLocation = Boolean(
    searchParams.get("lat") && searchParams.get("lng"),
  );

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null) {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }
      startTransition(() => {
        router.push(`/cari?${params.toString()}`);
      });
    },
    [router, searchParams],
  );

  function handleUseLocation() {
    setLocationError(null);
    if (!navigator.geolocation) {
      setLocationError("Browser tidak mendukung deteksi lokasi.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        updateParams({
          lat: position.coords.latitude.toString(),
          lng: position.coords.longitude.toString(),
          radius: activeRadius, // Pastikan radius terkirim
        });
      },
      (error) => {
        setLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError(
            "Akses lokasi ditolak. Harap izinkan di pengaturan browser.",
          );
        } else {
          setLocationError("Gagal mengambil lokasi. Silakan coba lagi.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function handleClearLocation() {
    updateParams({ lat: null, lng: null, radius: null });
  }

  const categories = Object.entries(ROOM_CATEGORY_LABELS) as [
    RoomCategory,
    string,
  ][];

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <SlidersHorizontal className="size-4 text-accent" />
          Filter pencarian
        </div>
        {isPending && (
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground animate-pulse">
            <LoaderCircle className="size-3 animate-spin" /> Memperbarui...
          </span>
        )}
      </div>

      <div className="mt-4 space-y-4">
        {/* Lokasi */}
        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">
            Lokasi Saya
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant={hasLocation ? "default" : "outline"}
              size="sm"
              onClick={handleUseLocation}
              disabled={locating || isPending}
              className="gap-2"
            >
              {locating ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <MapPin className="size-4" />
              )}
              {hasLocation ? "Perbarui lokasi" : "Gunakan lokasi saya"}
            </Button>

            {hasLocation && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearLocation}
                className="text-xs text-muted-foreground hover:text-foreground gap-1 px-2"
                title="Hapus lokasi"
              >
                <X className="size-3.5" />
                Hapus
              </Button>
            )}
          </div>

          {locationError && (
            <p className="mt-1.5 text-xs text-destructive">{locationError}</p>
          )}
        </div>

        {/* Radius */}
        {hasLocation && (
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              Radius pencarian
            </p>
            <div
              className="flex flex-wrap gap-2"
              role="radiogroup"
              aria-label="Radius pencarian"
            >
              {RADIUS_OPTIONS.map((r) => {
                const isActive = activeRadius === r.toString();
                return (
                  <button
                    key={r}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    disabled={isPending}
                    onClick={() => updateParams({ radius: r.toString() })}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:border-primary/40",
                    )}
                  >
                    {r} km
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Kategori kamar */}
        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">
            Tipe / kelas kamar
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={() => updateParams({ kategori: null })}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                !activeCategory
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40",
              )}
            >
              Semua
            </button>
            {categories.map(([value, label]) => {
              const isActive = activeCategory === value;
              return (
                <button
                  key={value}
                  type="button"
                  disabled={isPending}
                  onClick={() => updateParams({ kategori: value })}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-primary/40",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-1 rounded-lg border border-border p-1">
          <button
            type="button"
            onClick={() => updateParams({ view: null })}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors",
              searchParams.get("view") !== "map"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground",
            )}
          >
            <List className="size-3.5" />
            List
          </button>
          <button
            type="button"
            onClick={() => updateParams({ view: "map" })}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors",
              searchParams.get("view") === "map"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground",
            )}
          >
            <MapIcon className="size-3.5" />
            Peta
          </button>
        </div>
      </div>
    </div>
  );
}
