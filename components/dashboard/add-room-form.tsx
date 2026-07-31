"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Plus, LoaderCircle } from "lucide-react";
import { createRoomType } from "@/actions/room";
import { ROOM_CATEGORY_LABELS, RoomCategory } from "@/types/hospital";
import { Button } from "@/components/ui/button";

const ALL_CATEGORIES = Object.keys(ROOM_CATEGORY_LABELS) as RoomCategory[];

interface AddRoomFormProps {
  existingCategories: string[];
}

export function AddRoomForm({ existingCategories }: AddRoomFormProps) {
  const [isPending, startTransition] = useTransition();
  const [category, setCategory] = useState<RoomCategory | "">("");
  const [total, setTotal] = useState("1");
  const [available, setAvailable] = useState("0");

  const availableCategories = ALL_CATEGORIES.filter((c) => !existingCategories.includes(c));

  if (availableCategories.length === 0) return null;

  function handleAdd() {
    if (!category) {
      toast.error("Pilih tipe kamar dulu.");
      return;
    }

    const totalNum = parseInt(total) || 0;
    const availableNum = parseInt(available) || 0;

    if (totalNum < 1) {
      toast.error("Total kamar minimal 1.");
      return;
    }
    if (availableNum > totalNum) {
      toast.error("Kamar tersedia tidak boleh lebih dari total kamar.");
      return;
    }

    startTransition(async () => {
      const result = await createRoomType(category, totalNum, availableNum);
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Tipe kamar ditambahkan");
      setCategory("");
      setTotal("1");
      setAvailable("0");
    });
  }

  return (
    <div className="rounded-lg border border-dashed border-accent/40 bg-accent/5 p-3">
      <p className="text-xs font-medium text-accent">Tambah tipe kamar baru</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as RoomCategory)}
          className="rounded-md border border-border px-2 py-1 text-sm"
        >
          <option value="">Pilih tipe...</option>
          {availableCategories.map((c) => (
            <option key={c} value={c}>
              {ROOM_CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5">
          <label className="text-xs text-muted-foreground">Total</label>
          <input
            type="number"
            min={1}
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            className="w-16 rounded-md border border-border px-2 py-1 text-sm"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <label className="text-xs text-muted-foreground">Tersedia</label>
          <input
            type="number"
            min={0}
            value={available}
            onChange={(e) => setAvailable(e.target.value)}
            className="w-16 rounded-md border border-border px-2 py-1 text-sm"
          />
        </div>

        <Button size="sm" onClick={handleAdd} disabled={isPending || !category} className="gap-1.5">
          {isPending ? <LoaderCircle className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
          Tambah
        </Button>
      </div>
    </div>
  );
}