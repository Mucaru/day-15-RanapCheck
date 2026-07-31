"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Check, X, MapPin, Phone, Mail, LoaderCircle } from "lucide-react";
import { approveHospital, rejectHospital } from "@/actions/hospital";
import { Button } from "@/components/ui/button";

interface HospitalApprovalCardProps {
  hospital: {
    id: string;
    name: string;
    address: string;
    phone: string;
    createdAt: Date | string;
    createdBy: { name: string; email: string };
    _count: { roomTypes: number };
  };
}

export function HospitalApprovalCard({ hospital }: HospitalApprovalCardProps) {
  const [, startTransition] = useTransition();
  const [loadingAction, setLoadingAction] = useState<"approve" | "reject" | null>(null);

  function handleApprove() {
    setLoadingAction("approve");
    startTransition(async () => {
      const result = await approveHospital(hospital.id);
      setLoadingAction(null);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(`${hospital.name} disetujui`);
    });
  }

  function handleReject() {
    if (!confirm(`Yakin mau tolak pendaftaran ${hospital.name}?`)) return;
    setLoadingAction("reject");
    startTransition(async () => {
      const result = await rejectHospital(hospital.id);
      setLoadingAction(null);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(`${hospital.name} ditolak`);
    });
  }

  const isPending = loadingAction !== null;

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-medium text-foreground">{hospital.name}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3" />
            {hospital.address}
          </p>
        </div>
        <span className="rounded-full bg-status-limited-bg px-2 py-0.5 text-[11px] font-medium text-status-limited">
          Menunggu
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-1.5 rounded-lg bg-muted p-2.5 text-xs sm:grid-cols-2">
        <p className="flex items-center gap-1.5 text-muted-foreground">
          <Phone className="size-3" />
          {hospital.phone}
        </p>
        <p className="flex items-center gap-1.5 text-muted-foreground">
          <Mail className="size-3" />
          {hospital.createdBy.email}
        </p>
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        Didaftarkan oleh <span className="font-medium text-foreground">{hospital.createdBy.name}</span> ·{" "}
        {hospital._count.roomTypes} tipe kamar sudah diisi
      </p>

      <div className="mt-3 flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={handleReject}
          disabled={isPending}
          className="flex-1 gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10"
        >
          {loadingAction === "reject" ? (
            <LoaderCircle className="size-3.5 animate-spin" />
          ) : (
            <X className="size-3.5" />
          )}
          Tolak
        </Button>
        <Button size="sm" onClick={handleApprove} disabled={isPending} className="flex-1 gap-1.5">
          {loadingAction === "approve" ? (
            <LoaderCircle className="size-3.5 animate-spin" />
          ) : (
            <Check className="size-3.5" />
          )}
          Setujui
        </Button>
      </div>
    </div>
  );
}