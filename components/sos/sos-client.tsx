"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoaderCircle, MapPinOff, TriangleAlert } from "lucide-react";
import { HospitalWithDistance } from "@/types/hospital";
import { findNearestAvailableHospital } from "@/actions/hospital";
import { SosResult } from "./sos-result";

type SosState =
  | { status: "locating" }
  | { status: "loading" }
  | { status: "location-denied" }
  | { status: "location-error" }
  | { status: "no-hospital-nearby" }
  | {
      status: "ready";
      best: HospitalWithDistance;
      alternatives: HospitalWithDistance[];
      allFull: boolean;
    };

export function SosClient() {
  const [state, setState] = useState<SosState>({ status: "locating" });

  useEffect(() => {
    if (!navigator.geolocation) {
      setState({ status: "location-denied" });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        setState({ status: "loading" });
        try {
          const data = await findNearestAvailableHospital(
            position.coords.latitude,
            position.coords.longitude,
          );

          if (!data.best) {
            setState({ status: "no-hospital-nearby" });
            return;
          }

          setState({
            status: "ready",
            best: data.best,
            alternatives: data.alternatives,
            allFull: data.allFull,
          });
        } catch {
          setState({ status: "no-hospital-nearby" });
        }
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setState({ status: "location-denied" });
        } else {
          setState({ status: "location-error" });
        }
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, []);

  if (state.status === "locating" || state.status === "loading") {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-3 bg-primary px-6 text-primary-foreground">
        <LoaderCircle className="size-8 animate-spin" />
        <p className="text-sm text-primary-foreground/80">
          {state.status === "locating" ? "Mengambil lokasi kamu..." : "Mencari RS terdekat..."}
        </p>
      </div>
    );
  }

  if (state.status === "location-denied") {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-primary px-6 text-center text-primary-foreground">
        <MapPinOff className="size-10" />
        <div>
          <p className="font-medium">Akses lokasi diperlukan untuk SOS Mode</p>
          <p className="mt-1 text-sm text-primary-foreground/70">
            Izinkan akses lokasi di browser, atau cari manual sebagai gantinya.
          </p>
        </div>
        <Link href="/cari" className="rounded-md bg-primary-foreground px-4 py-2 text-sm font-medium text-primary">
          Cari Manual
        </Link>
      </div>
    );
  }

  if (state.status === "location-error") {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-primary px-6 text-center text-primary-foreground">
        <TriangleAlert className="size-10" />
        <div>
          <p className="font-medium">Gagal mendapatkan sinyal lokasi</p>
          <p className="mt-1 text-sm text-primary-foreground/70">
            Pastikan GPS aktif, atau coba lagi di area dengan sinyal lebih baik.
          </p>
        </div>
        <Link href="/cari" className="rounded-md bg-primary-foreground px-4 py-2 text-sm font-medium text-primary">
          Cari Manual
        </Link>
      </div>
    );
  }

  if (state.status === "no-hospital-nearby") {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-primary px-6 text-center text-primary-foreground">
        <TriangleAlert className="size-10" />
        <div>
          <p className="font-medium">Tidak ada RS ditemukan dalam radius 25 km</p>
          <p className="mt-1 text-sm text-primary-foreground/70">
            Coba perluas pencarian secara manual.
          </p>
        </div>
        <Link href="/cari" className="rounded-md bg-primary-foreground px-4 py-2 text-sm font-medium text-primary">
          Cari Manual
        </Link>
      </div>
    );
  }

  return <SosResult best={state.best} alternatives={state.alternatives} allFull={state.allFull} />;
}