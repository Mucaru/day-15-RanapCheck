"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Building2 } from "lucide-react";
import { registerHospital } from "@/actions/hospital";
import { Button } from "@/components/ui/button";

export function RegisterHospitalForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await registerHospital(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setSuccess(true);
    });
  }

    if (success) {
    return (
        <div className="rounded-lg bg-status-available-bg p-4 text-center">
        <Building2 className="mx-auto size-8 text-status-available" />
        <p className="mt-2 font-medium text-foreground">Pendaftaran berhasil dikirim!</p>
        <p className="mt-1 text-sm text-muted-foreground">
            Kamu sudah bisa login sekarang untuk mulai mengisi data kamar. RS kamu akan tampil
            ke publik setelah disetujui tim kami.
        </p>
        <Button className="mt-4" onClick={() => router.push("/login")}>
            Masuk & mulai isi data
        </Button>
        </div>
    );
    }
  const inputClass =
    "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-foreground">Data Rumah Sakit</h3>
        <div className="mt-2 space-y-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Nama RS</label>
            <input name="hospitalName" required className={inputClass} placeholder="RS Contoh Sejahtera" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Alamat</label>
            <input name="address" required className={inputClass} placeholder="Jl. Contoh No. 1, Kota" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Latitude</label>
              <input name="lat" type="number" step="any" required className={inputClass} placeholder="-6.02" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Longitude</label>
              <input name="lng" type="number" step="any" required className={inputClass} placeholder="106.01" />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Telepon RS</label>
            <input name="phone" required className={inputClass} placeholder="0254-xxxxxx" />
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-4">
        <h3 className="text-sm font-semibold text-foreground">Akun Admin Kamu</h3>
        <div className="mt-2 space-y-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Nama Kamu</label>
            <input name="adminName" required className={inputClass} placeholder="Nama lengkap" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Email</label>
            <input name="adminEmail" type="email" required className={inputClass} placeholder="admin@rs.com" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Password</label>
            <input
              name="adminPassword"
              type="password"
              required
              minLength={8}
              className={inputClass}
              placeholder="Minimal 8 karakter"
            />
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={isPending} className="w-full gap-2">
        {isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Building2 className="size-4" />}
        Daftarkan RS
      </Button>
    </form>
  );
}