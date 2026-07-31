import Link from "next/link";
import Image from "next/image";
import { Siren, Search } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Hero() {
  return (
    // 1. REVISI PADDING: Pisahkan pt (padding-top) dan pb (padding-bottom)
    // pb dibikin lebih besar buat ngasih ruang ke stat-cards yang naik (-mt-6)
    <section className="relative overflow-hidden px-6 pt-20 pb-32 text-primary-foreground sm:pt-28 sm:pb-40">
      
      {/* Layer 1: Background foto */}
      <div className="absolute inset-0 -z-20 bg-background">
        <Image
          src="/images/hero-hospital.jpg"
          alt=""
          fill
          priority
          quality={70}
          className="object-cover object-[75%_center] blur-sm scale-105"
        />
      </div>

      {/* 2. REVISI OVERLAY: Pakai gradient dari 75% ke 95% + mix-blend-multiply */}
      {/* Biar gambar tetap kerasa teksturnya tapi teks super aman dibaca */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary/75 to-primary/95 mix-blend-multiply" />

      {/* Layer 3: Konten */}
      <div className="relative mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        <span className="rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-medium tracking-wide text-primary-foreground">
          Info kamar rumah sakit, tanpa telepon satu-satu
        </span>

        <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
          Cari kamar rawat inap kosong dalam hitungan detik
        </h1>

        <p className="max-w-xl text-balance text-base text-primary-foreground/80 sm:text-lg">
          RanapCheck menghimpun ketersediaan kamar dari banyak rumah sakit
          sekaligus — lengkap dengan jarak, kelas kamar, dan status yang
          selalu ditandai waktu update terakhir.
        </p>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:gap-3">
          <Link
            href="/sos"
            className={cn(
              buttonVariants({ size: "lg" }),
              "gap-2 bg-status-full text-white hover:bg-status-full/90 relative group overflow-hidden",
            )}
          >
            {/* Animasi pulse ditahan di dalam button biar nggak meluber berantakan */}
            <span className="absolute inset-0 rounded-md animate-pulse bg-white/20 group-hover:bg-transparent transition-colors" />
            <Siren className="size-5 relative z-10" />
            <span className="relative z-10 font-semibold">SOS: Cari Kamar Terdekat</span>
          </Link>

          <Link
            href="/cari"
            className={cn(
              buttonVariants({ size: "lg", variant: "secondary" }),
              "gap-2 font-medium",
            )}
          >
            <Search className="size-5 text-muted-foreground" />
            Cari Manual
          </Link>
        </div>
      </div>
    </section>
  );
}