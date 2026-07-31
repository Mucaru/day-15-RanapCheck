import Link from "next/link";
import { RegisterHospitalForm } from "@/components/auth/register-hospital-form";

export const metadata = { title: "Daftarkan Rumah Sakit | RanapCheck" };

export default function DaftarRSPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted px-6 py-10">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6">
        <h1 className="text-xl font-semibold text-foreground">Daftarkan Rumah Sakit</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          RS kamu akan direview tim kami sebelum bisa mulai update data kamar.
        </p>

        <div className="mt-5">
          <RegisterHospitalForm />
        </div>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Sudah punya akun?{" "}
          <Link href="/login" className="text-accent underline">
            Masuk
          </Link>
        </p>
      </div>
    </main>
  );
}