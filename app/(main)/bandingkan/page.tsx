import Link from "next/link";
import { ArrowLeft, GitCompareArrows } from "lucide-react";
import { getHospitalsByIds } from "@/actions/hospital";
import { ComparisonCard } from "@/components/comparison/comparison-card";
import { computeHighlights } from "@/lib/comparison";
import { haversineDistance } from "@/lib/geo";

interface BandingkanPageProps {
  searchParams: Promise<{ ids?: string; lat?: string; lng?: string }>;
}

export default async function BandingkanPage({ searchParams }: BandingkanPageProps) {
  const params = await searchParams;
  const ids = params.ids ? params.ids.split(",").filter(Boolean) : [];
  const lat = params.lat ? parseFloat(params.lat) : undefined;
  const lng = params.lng ? parseFloat(params.lng) : undefined;
  const hasGeo = lat !== undefined && lng !== undefined;

  if (ids.length < 2) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <GitCompareArrows className="mx-auto size-10 text-muted-foreground" />
        <h1 className="mt-3 text-xl font-semibold text-foreground">
          Pilih minimal 2 RS untuk dibandingkan
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Kembali ke pencarian dan centang RS yang ingin dibandingkan.
        </p>
        <Link
          href="/cari"
          className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent underline"
        >
          <ArrowLeft className="size-4" />
          Kembali ke pencarian
        </Link>
      </div>
    );
  }

  const hospitalsRaw = await getHospitalsByIds(ids);
  const hospitals = hospitalsRaw.map((h) => ({
    ...h,
    distanceKm: hasGeo ? haversineDistance(lat, lng, h.lat, h.lng) : null,
  }));

  const highlights = computeHighlights(hospitals);

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <Link
        href="/cari"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Kembali ke pencarian
      </Link>

      <h1 className="text-2xl font-semibold text-foreground">Bandingkan Rumah Sakit</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {hospitals.length} RS dibandingkan — RS dengan keunggulan tertentu ditandai badge.
        {!hasGeo && " Aktifkan lokasi di halaman pencarian untuk melihat RS terdekat."}
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {hospitals.map((h) => {
          const badges: ("cheapest" | "mostAvailable" | "nearest")[] = [];
          if (highlights.cheapestId === h.id) badges.push("cheapest");
          if (highlights.mostAvailableId === h.id) badges.push("mostAvailable");
          if (highlights.nearestId === h.id) badges.push("nearest");

          return <ComparisonCard key={h.id} hospital={h} badges={badges} />;
        })}
      </div>
    </div>
  );
}