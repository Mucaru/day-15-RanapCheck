import { notFound } from "next/navigation";
import { Metadata } from "next";
import { MapPin, Phone, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getHospitalById } from "@/actions/hospital";
import { getWatchlistStatus } from "@/actions/watchlist";
import { auth } from "@/lib/auth";
import { WatchButton } from "@/components/hospital/watch-button";
import { StatusNumber } from "@/components/ui/status-number";
import { RoomTypeRow } from "@/components/hospital/room-type-row";
import { buttonVariants } from "@/components/ui/button";
import { getAvailabilityStatus } from "@/types/hospital";
import { cn } from "@/lib/utils";

function sanitizePhoneForTel(phone: string | null): string {
  if (!phone) return "";
  return phone.replace(/[^\d+]/g, "");
}

interface DetailRSPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: DetailRSPageProps): Promise<Metadata> {
  const { id } = await params;
  const hospital = await getHospitalById(id);

  if (!hospital) {
    return { title: "RS Tidak Ditemukan | RanapCheck" };
  }

  const totalAvailable = hospital.roomTypes.reduce(
    (sum, r) => sum + r.availableBeds,
    0,
  );

  return {
    title: `${hospital.name} - ${totalAvailable} kamar tersedia | RanapCheck`,
    description: `Cek Ketersediaaan kamar rawat inap di ${hospital.name}, ${hospital.address}. ${totalAvailable} kamar tersedia dari total Kapasitas`,
  };
}

export default async function DetailRSPage({ params }: DetailRSPageProps) {
  const { id } = await params;
  const hospital = await getHospitalById(id);

  if (!hospital) {
    notFound();
  }

  const session = await auth();
  const isWatching = session?.user ? await getWatchlistStatus(id) : false;

  const totalAvailable = hospital.roomTypes.reduce(
    (sum, r) => sum + r.availableBeds,
    0,
  );
  const totalBeds = hospital.roomTypes.reduce((sum, r) => sum + r.totalBeds, 0);
  const status = getAvailabilityStatus(totalAvailable, totalBeds);

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <Link
        href="/cari"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Kembali ke pencarian
      </Link>

      <div className="rounded-xl border border-border bg-card p-6">
        <h1 className="text-xl font-semibold text-foreground">
          {hospital.name}
        </h1>
        <p className="mt-1 flex items-start gap-1.5 text-sm text-muted-foreground">
          <MapPin className="mt-0.5 size-4 shrink-0" />
          {hospital.address}
        </p>

        <div className="mt-4 flex items-center justify-between rounded-lg bg-muted p-3">
          <div>
            <p className="text-xs text-muted-foreground">
              Total kamar tersedia
            </p>
         <p className="flex items-baseline gap-1">
          <StatusNumber value={totalAvailable} status={status} className="text-2xl" />
          <span className="text-sm font-normal text-muted-foreground">/ {totalBeds}</span>
        </p>
          </div>
          <div className="flex gap-2">
            <a
              href={`tel:${sanitizePhoneForTel(hospital.phone)}`}
              className={cn(buttonVariants({ size: "default" }), "gap-2")}
            >
              <Phone className="size-4" />
              Telepon RS
            </a>
            <WatchButton
              hospitalId={hospital.id}
              initialWatching={isWatching ?? false}
              isLoggedIn={!!session?.user}
            />
          </div>
        </div>
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-sm font-medium text-foreground">
          Ketersediaan per tipe kamar
        </h2>
        <div className="space-y-2">
          {hospital.roomTypes.map((room) => (
            <RoomTypeRow key={room.id} room={room} />
          ))}
        </div>
      </div>
    </div>
  );
}
