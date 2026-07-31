"use client";

import { useCountUp } from "@/hooks/use-count-up";
import { ReactNode } from "react";

interface StatCardProps {
  children: ReactNode;
  value: number;
  label: string;
  suffix?: string;
}

export function StatCard({
  children,
  value,
  label,
  suffix = "",
}: StatCardProps) {
  const animatedValue = useCountUp(value);

  return (
    // REVISI: Tambah group hover, soft shadow (hitam+primary), backdrop blur, dan animasi translate-y
    <div className="group flex flex-col items-center gap-3 rounded-2xl border border-border/50 bg-background/80 p-6 text-center shadow-xl shadow-black/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-primary/10">
      
      {/* REVISI: Ikon membesar dikit (size-12) dan warnanya invert pas di-hover */}
      <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
        {children}
      </div>
      
      {/* REVISI: Wrapper buat teks biar lebih rapat, font dibikin lebih bold (tracking-tight) */}
      <div className="space-y-1">
        <p className="font-mono text-3xl font-bold tracking-tight text-foreground tabular-nums">
          {animatedValue.toLocaleString("id-ID")}
          {suffix}
        </p>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}