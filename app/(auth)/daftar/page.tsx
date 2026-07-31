import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata = { title: "Daftar | RanapCheck" };

export default function DaftarPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted px-6">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6">
        <h1 className="text-xl font-semibold text-foreground">Daftar Akun</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pantau kamar RS favoritmu & dapat notifikasi saat tersedia.
        </p>

        <div className="mt-5">
          <RegisterForm />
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