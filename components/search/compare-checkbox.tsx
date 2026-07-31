"use client";

import { Check } from "lucide-react";
import { useCompareSelection } from "@/hooks/use-compare-selection";
import { cn } from "@/lib/utils";

interface CompareCheckboxProps {
  hospitalId: string;
}

export function CompareCheckbox({ hospitalId }: CompareCheckboxProps) {
  const { isSelected, toggle, maxReached } = useCompareSelection();
  const selected = isSelected(hospitalId);

  return (
    <button
      type="button"
      onClick={() => toggle(hospitalId)}
      disabled={!selected && maxReached}
      className={cn(
        "flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        selected
          ? "border-accent bg-accent/10 text-accent"
          : "border-border text-muted-foreground hover:border-accent/40",
      )}
    >
      <span
        className={cn(
          "flex size-3.5 items-center justify-center rounded-[3px] border",
          selected ? "border-accent bg-accent" : "border-muted-foreground",
        )}
      >
        {selected && <Check className="size-2.5 text-white" />}
      </span>
      Bandingkan
    </button>
  );
}