import { HospitalWithDistance } from "@/types/hospital";

export interface ComparisonHighlights {
  cheapestId: string | null;
  mostAvailableId: string | null;
  nearestId: string | null;
}

export function computeHighlights(
  hospitals: (HospitalWithDistance & { distanceKm?: number | null })[],
): ComparisonHighlights {
  let cheapestId: string | null = null;
  let cheapestAvg = Infinity;

  let mostAvailableId: string | null = null;
  let mostAvailable = -1;

  let nearestId: string | null = null;
  let nearestDist = Infinity;

  for (const h of hospitals) {
    const pricedRooms = h.roomTypes.filter((r) => r.pricePerDay !== null);
    if (pricedRooms.length > 0) {
      const avgPrice =
        pricedRooms.reduce((sum, r) => sum + (r.pricePerDay ?? 0), 0) / pricedRooms.length;
      if (avgPrice < cheapestAvg) {
        cheapestAvg = avgPrice;
        cheapestId = h.id;
      }
    }

    const totalAvailable = h.roomTypes.reduce((sum, r) => sum + r.availableBeds, 0);
    if (totalAvailable > mostAvailable) {
      mostAvailable = totalAvailable;
      mostAvailableId = h.id;
    }

    if (h.distanceKm !== null && h.distanceKm !== undefined && h.distanceKm < nearestDist) {
      nearestDist = h.distanceKm;
      nearestId = h.id;
    }
  }

  return { cheapestId, mostAvailableId, nearestId };
}