import { Suspense } from "react";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = { title: "Masuk | RanapCheck" };

export default function LoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted px-6">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6">
        <h1 className="text-xl font-semibold text-foreground">Masuk ke RanapCheck</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pantau ketersediaan kamar & kelola data rumah sakit.
        </p>

        <div className="mt-5">
          <Suspense fallback={<div className="h-40 animate-pulse rounded-lg bg-muted" />}>
            <LoginForm />
          </Suspense>
        </div>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Belum punya akun?{" "}
        <Link href="/daftar" className="text-accent underline">
          Daftar sebagai warga
        </Link>
      </p>
      <p className="mt-1.5 text-center text-sm text-muted-foreground">
        Mengelola RS?{" "}
        <Link href="/daftar-rs" className="text-accent underline">
          Daftarkan rumah sakit
        </Link>
      </p>
      </div>
    </main>
  );
}