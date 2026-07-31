import Image from "next/image";
import Link from "next/link";
import { HeartHandshake, Clock, ShieldCheck, ArrowRight } from "lucide-react";
// Pastikan lu import Button dari komponen UI lu, misal:
import { Button } from "@/components/ui/button";

const points = [
  {
    icon: Clock,
    text: "Data selalu ditandai waktu update — kamu tahu kapan harus percaya atau konfirmasi ulang.",
  },
  {
    icon: HeartHandshake,
    text: "Dibangun untuk keluarga pasien, bukan sekadar direktori rumah sakit biasa.",
  },
  {
    icon: ShieldCheck,
    text: "Setiap rumah sakit direview sebelum tampil publik, menjaga data tetap kredibel.",
  },
];

export function WhySection() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-14">
      <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 lg:gap-12">
        {/* Kolom Kiri: Teks */}
        <div>
          <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">
            Kenapa RanapCheck?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Kami percaya keluarga pasien nggak seharusnya panik telepon
            satu-satu saat butuh kamar rawat inap darurat.
          </p>

          <ul className="mt-6 space-y-4">
            {points.map((p) => (
              <li key={p.text} className="flex items-start gap-3">
                <div className="rounded-full bg-primary/10 p-1.5 mt-0.5">
                  <p.icon className="size-4 shrink-0 text-primary" />
                </div>
                <span className="text-sm leading-relaxed text-foreground">
                  {p.text}
                </span>
              </li>
            ))}
          </ul>

          {/* Tambahan CTA biar user nggak bingung abis baca */}
          {/* Tambahan CTA biar user nggak bingung abis baca */}
          <div className="mt-8">
            <Link href="/cari">
              <Button variant="outline" className="gap-2 rounded-full">
                Coba Cari Kamar Sekarang
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Kolom Kanan: Gambar */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/50 shadow-xl shadow-primary/5">
<Image
  src="/images/doctor-patient.jpg"
  alt="Dokter berkonsultasi dengan pasien"
  fill
  priority
  quality={80}
  sizes="(max-width: 768px) 100vw, 50vw"
  className="object-cover"
/>
        </div>
      </div>
    </section>
  );
}
