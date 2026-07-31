import { Suspense } from "react";
import { LoaderCircle, Bell } from "lucide-react";
import { getMyWatchlist } from "@/actions/watchlist";
import { WatchlistItem } from "@/components/watchlist/watchlist-item";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Watchlist Saya | RanapCheck" };

async function WatchlistData() {
  const watchlist = await getMyWatchlist();

  if (watchlist.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
        <Bell className="size-10 text-muted-foreground" />
        <div>
          <p className="font-medium text-foreground">Belum ada RS yang dipantau</p>
          <p className="text-sm text-muted-foreground">
            Cari RS dan tekan tombol "Pantau" di halaman detail.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-3">
      {watchlist.map((w) => (
        <WatchlistItem key={w.id} id={w.id} hospital={w.hospital} roomType={w.roomType} />
      ))}
    </div>
  );
}

export default async function WatchlistPage() {
  await requireRole(["USER"]);

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold text-foreground">Watchlist Saya</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        RS yang kamu pantau — kamu akan dapat email begitu kamarnya tersedia.
      </p>

      <Suspense
        fallback={
          <div className="mt-10 flex justify-center py-10">
            <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
          </div>
        }
      >
        <WatchlistData />
      </Suspense>
    </div>
  );
}