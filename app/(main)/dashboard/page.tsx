import { Suspense } from "react";
import { LoaderCircle, Building2 } from "lucide-react";
import { getMyHospital } from "@/actions/hospital";
import { RoomEditRow } from "@/components/dashboard/room-edit-row";
import { LogoutButton } from "@/components/auth/logout-button";
import { AddRoomForm } from "@/components/dashboard/add-room-form";
import { requireRole } from "@/lib/session";


export const metadata = { title: "Dashboard Admin RS | RanapCheck" };

async function DashboardData() {
  const hospital = await getMyHospital();

  if (!hospital) {
    return (
      <div className="rounded-xl border border-dashed border-border py-16 text-center">
        <p className="text-sm text-muted-foreground">
          Akun kamu belum terhubung ke rumah sakit manapun. Hubungi superadmin.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Building2 className="size-4" />
          Mengelola
        </div>
        <h2 className="mt-1 text-lg font-semibold text-foreground">{hospital.name}</h2>
        <p className="text-sm text-muted-foreground">{hospital.address}</p>
      </div>

        <div className="mt-6 space-y-2">
        <h3 className="text-sm font-medium text-foreground">Ketersediaan Kamar</h3>
        {hospital.roomTypes.length === 0 && (
            <p className="text-sm text-muted-foreground">
            Belum ada tipe kamar. Tambahkan minimal 1 tipe kamar di bawah ini.
            </p>
        )}
        {hospital.roomTypes.map((room) => (
            <RoomEditRow key={room.id} room={room} />
        ))}
        <AddRoomForm existingCategories={hospital.roomTypes.map((r) => r.category)} />
        </div>
    </>
  );
}

export default async function DashboardPage() {
  await requireRole(["ADMIN_RS"]);

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
    <div className="flex items-start justify-between">
        <div>
        <h1 className="text-2xl font-semibold text-foreground">Dashboard Admin</h1>
        <p className="mt-1 text-sm text-muted-foreground">
            Perbarui ketersediaan kamar secara berkala agar data tetap akurat.
        </p>
        </div>
        <LogoutButton />
    </div>

      <div className="mt-6">
        <Suspense
          fallback={
            <div className="flex justify-center py-10">
              <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
            </div>
          }
        >
          <DashboardData />
        </Suspense>
      </div>
    </div>
  );
}