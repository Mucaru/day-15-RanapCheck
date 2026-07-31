"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function toggleWatchlist(hospitalId: string, roomTypeId: string | null) {
  const session = await auth();
  if (!session?.user) {
    return { error: "Kamu harus login dulu untuk memantau RS." };
  }

  // Validasi: kalau roomTypeId dikirim, pastikan dia beneran milik hospitalId ini
  if (roomTypeId) {
    const room = await db.roomType.findUnique({ where: { id: roomTypeId } });
    if (!room || room.hospitalId !== hospitalId) {
      return { error: "Data tipe kamar tidak valid." };
    }
  }

  const existing = await db.watchlist.findFirst({
    where: { userId: session.user.id, hospitalId, roomTypeId },
  });

  if (existing) {
    await db.watchlist.delete({ where: { id: existing.id } });
    revalidatePath(`/rs/${hospitalId}`);
    revalidatePath("/watchlist");
    return { watching: false };
  }

  await db.watchlist.create({
    data: { userId: session.user.id, hospitalId, roomTypeId },
  });
  revalidatePath(`/rs/${hospitalId}`);
  revalidatePath("/watchlist");
  return { watching: true };
}

export async function getWatchlistStatus(hospitalId: string) {
  const session = await auth();
  if (!session?.user) return null;

  const existing = await db.watchlist.findFirst({
    where: { userId: session.user.id, hospitalId, roomTypeId: null },
  });
  return !!existing;
}

export async function getMyWatchlist() {
  const session = await auth();
  if (!session?.user) return [];

  return db.watchlist.findMany({
    where: { userId: session.user.id },
    include: {
      hospital: { include: { roomTypes: true } },
      roomType: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function removeFromWatchlist(watchlistId: string) {
  const session = await auth();
  if (!session?.user) {
    return { error: "Kamu harus login." };
  }

  const item = await db.watchlist.findUnique({ where: { id: watchlistId } });
  if (!item || item.userId !== session.user.id) {
    return { error: "Data tidak ditemukan atau bukan milikmu." };
  }

  await db.watchlist.delete({ where: { id: watchlistId } });
  revalidatePath("/watchlist");
  return { success: true };
}