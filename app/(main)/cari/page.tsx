import { Suspense } from "react";
import { SearchFilters } from "@/components/search/search-filters";
import { HospitalCard } from "@/components/search/hospital-card";
import { HospitalMap } from "@/components/search/hospital-map";
import { CompareBar } from "@/components/search/compare-bar"
import { searchHospitals } from "@/actions/hospital";
import { RoomCategory } from "@/types/hospital";
import { MapPinOff } from "lucide-react";

interface CariPageProps {
  searchParams: Promise<{
    kategori?: string;
    lat?: string;
    lng?: string;
    radius?: string;
    view?: string;
  }>;
}

async function SearchResults({ searchParams }: CariPageProps) {
  const params = await searchParams;
  const lat = params.lat ? parseFloat(params.lat) : undefined;
  const lng = params.lng ? parseFloat(params.lng) : undefined;
  const radiusKm = params.radius ? parseFloat(params.radius) : 10;

  const hospitals = await searchHospitals({
    category: params.kategori as RoomCategory | undefined,
    lat,
    lng,
    radiusKm,
  });

  if (hospitals.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
        <MapPinOff className="size-10 text-muted-foreground" />
        <div>
          <p className="font-medium text-foreground">Tidak ada RS ditemukan</p>
          <p className="text-sm text-muted-foreground">
            Coba perluas radius pencarian atau ubah filter tipe kamar.
          </p>
        </div>
      </div>
    );
  }

  if (params.view === "map"){
    return (
        <HospitalMap
         hospitals={hospitals}
         userLocation={lat && lng ? {lat, lng} : null}
        />
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {hospitals.length} rumah sakit ditemukan
      </p>
      {hospitals.map((h) => (
        <HospitalCard key={h.id} hospital={h} />
      ))}
    </div>
  );
}

function SearchResultsSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-40 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}

function SearchFiltersSkeleton() {
    return (<div className="h-48 animate-pulse rounded-xl bg-muted" />);
}

export default function CariPage({ searchParams }: CariPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold text-foreground">Cari Kamar Rumah Sakit</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Filter berdasarkan lokasi, radius, dan tipe kamar yang kamu butuhkan.
      </p>

      <div className="mt-6">
        <Suspense fallback={<SearchFiltersSkeleton />}>
            <SearchFilters />
        </Suspense>
      </div>

      <div className="mt-6">
        <Suspense fallback={<SearchResultsSkeleton />}>
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </div>
      <Suspense fallback={null}>
        <CompareBar />
      </Suspense>
    </div>
  );
} 