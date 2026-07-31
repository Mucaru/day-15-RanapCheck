export type RoomCategory =
  | "VIP"
  | "KELAS_1"
  | "KELAS_2"
  | "KELAS_3"
  | "BPJS"
  | "ICU"
  | "ISOLASI";

export const ROOM_CATEGORY_LABELS: Record<RoomCategory, string> = {
  VIP: "VIP",
  KELAS_1: "Kelas 1",
  KELAS_2: "Kelas 2",
  KELAS_3: "Kelas 3",
  BPJS: "BPJS",
  ICU: "ICU",
  ISOLASI: "Isolasi",
};

export type AvailabilityStatus = "available" | "limited" | "full";

export interface RoomTypeWithStatus {
  id: string;
  category: RoomCategory;
  totalBeds: number;
  availableBeds: number;
  pricePerDay: number | null;
  lastUpdatedAt: Date | string;
}

export interface HospitalWithDistance {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  roomTypes: RoomTypeWithStatus[];
  distanceKm: number | null;
}


export function getAvailabilityStatus(
  totalAvailable: number,
  totalBeds: number,
): AvailabilityStatus {
  if (totalBeds <= 0) return "full";
  if (totalAvailable <= 0) return "full";

  const ratio = totalAvailable / totalBeds;
  if (ratio < 0.2) return "limited";
  return "available";
}

export function isDataStale(
  lastUpdatedAt: Date | string | number,
  hoursThreshold = 12,
): boolean {
  const hoursSince =
    (Date.now() - new Date(lastUpdatedAt).getTime()) / (1000 * 60 * 60);
  return hoursSince > hoursThreshold;
}



