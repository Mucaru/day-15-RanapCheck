import { Suspense } from "react";
import { ShieldCheck, LoaderCircle } from "lucide-react";
import { getPendingHospitals, getHospitalHistory } from "@/actions/hospital";
import { HospitalApprovalCard } from "@/components/approval/hospital-approval-card";
import { LogoutButton } from "@/components/auth/logout-button";
import { requireRole } from "@/lib/session";
import { CheckCircle2, XCircle } from "lucide-react";

export const metadata = { title: "Approval RS | RanapCheck" };

async function PendingList() {
  const pending = await getPendingHospitals();

  if (pending.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
        <ShieldCheck className="size-10 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Tidak ada pendaftaran RS yang menunggu review.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {pending.map((h) => (
        <HospitalApprovalCard key={h.id} hospital={h} />
      ))}
    </div>
  );
}

async function HistoryList() {
  const history = await getHospitalHistory();

  if (history.length === 0) return null;

  return (
    <div className="mt-8">
      <h2 className="text-sm font-medium text-foreground">Riwayat Terbaru</h2>
      <div className="mt-2 space-y-1.5">
        {history.map((h) => (
          <div
            key={h.id}
            className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5"
          >
            <span className="text-sm text-foreground">{h.name}</span>
            {h.status === "APPROVED" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-status-available-bg px-2 py-0.5 text-[11px] font-medium text-status-available">
                <CheckCircle2 className="size-3" />
                Disetujui
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-status-full-bg px-2 py-0.5 text-[11px] font-medium text-status-full">
                <XCircle className="size-3" />
                Ditolak
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function ApprovalPage() {
  await requireRole(["SUPERADMIN"]);

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Approval Rumah Sakit
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review pendaftaran RS baru sebelum tampil ke publik.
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
          <PendingList />
          <HistoryList />
        </Suspense>
      </div>
    </div>
  );
}
