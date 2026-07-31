"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

const MAX_COMPARE = 5;

export function useCompareSelection() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedIds = useMemo(() => {
    const raw = searchParams.get("compare");
    return raw ? raw.split(",").filter(Boolean) : [];
  }, [searchParams]);

  const toggle = useCallback(
    (id: string) => {
      const params = new URLSearchParams(searchParams.toString());
      const current = selectedIds;

      let next: string[];
      if (current.includes(id)) {
        next = current.filter((x) => x !== id);
      } else {
        if (current.length >= MAX_COMPARE) return; // limit tercapai, abaikan
        next = [...current, id];
      }

      if (next.length > 0) {
        params.set("compare", next.join(","));
      } else {
        params.delete("compare");
      }

      router.replace(`?${params.toString()}`, { scroll: false });
    },
    [router, searchParams, selectedIds],
  );

  const isSelected = useCallback((id: string) => selectedIds.includes(id), [selectedIds]);

  return { selectedIds, toggle, isSelected, maxReached: selectedIds.length >= MAX_COMPARE };
}