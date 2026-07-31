"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { HospitalWithDistance, getAvailabilityStatus } from "@/types/hospital";

const availableIcon = new L.Icon({
  iconUrl:
    "data:image/svg+xml;base64," +
    btoa(
      `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42"><path d="M16 0C7.2 0 0 7.2 0 16c0 12 16 26 16 26s16-14 16-26c0-8.8-7.2-16-16-16z" fill="#16a34a"/><circle cx="16" cy="16" r="6" fill="white"/></svg>`,
    ),
  iconSize: [28, 36],
  iconAnchor: [14, 36],
  popupAnchor: [0, -36],
});

const limitedIcon = new L.Icon({
  iconUrl:
    "data:image/svg+xml;base64," +
    btoa(
      `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42"><path d="M16 0C7.2 0 0 7.2 0 16c0 12 16 26 16 26s16-14 16-26c0-8.8-7.2-16-16-16z" fill="#d97706"/><circle cx="16" cy="16" r="6" fill="white"/></svg>`,
    ),
  iconSize: [28, 36],
  iconAnchor: [14, 36],
  popupAnchor: [0, -36],
});

const fullIcon = new L.Icon({
  iconUrl:
    "data:image/svg+xml;base64," +
    btoa(
      `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42"><path d="M16 0C7.2 0 0 7.2 0 16c0 12 16 26 16 26s16-14 16-26c0-8.8-7.2-16-16-16z" fill="#dc2626"/><circle cx="16" cy="16" r="6" fill="white"/></svg>`,
    ),
  iconSize: [28, 36],
  iconAnchor: [14, 36],
  popupAnchor: [0, -36],
});

const userIcon = new L.Icon({
  iconUrl:
    "data:image/svg+xml;base64," +
    btoa(
      `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#2563EB" fill-opacity="0.3"/><circle cx="12" cy="12" r="5" fill="#2563EB" stroke="white" stroke-width="2"/></svg>`,
    ),
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

function getMarkerIcon(availableBeds: number, totalBeds: number) {
  const status = getAvailabilityStatus(availableBeds, totalBeds);
  if (status === "available") return availableIcon;
  if (status === "limited") return limitedIcon;
  return fullIcon;
}

function FlyToLocation({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  const hasFlown = useRef(false);

  useEffect(() => {
    if (!hasFlown.current) {
      map.flyTo([lat, lng], 14, { duration: 1.2 });
      hasFlown.current = true;
    }
  }, [lat, lng, map]);

  return null;
}

interface HospitalMapInnerProps {
  hospitals: HospitalWithDistance[];
  userLocation: { lat: number; lng: number } | null;
}

export function HospitalMapInner({ hospitals, userLocation }: HospitalMapInnerProps) {
  const center: [number, number] = userLocation
    ? [userLocation.lat, userLocation.lng]
    : hospitals.length > 0
      ? [hospitals[0].lat, hospitals[0].lng]
      : [-7.7828, 110.3672];

  const hospitalMarkers = useMemo(
    () =>
      hospitals.map((h) => {
        const totalAvailable = h.roomTypes.reduce((sum, r) => sum + r.availableBeds, 0);
        const totalBeds = h.roomTypes.reduce((sum, r) => sum + r.totalBeds, 0);

        return (
          <Marker key={h.id} position={[h.lat, h.lng]} icon={getMarkerIcon(totalAvailable, totalBeds)}>
            <Popup>
              <div className="min-w-[180px] p-1">
                <p className="font-semibold leading-tight text-foreground">{h.name}</p>
                <p className="mt-1 text-xs font-medium text-muted-foreground">
                  {totalAvailable} / {totalBeds} kamar tersedia
                </p>
                <Link
                  href={`/rs/${h.id}`}
                  className="mt-3 block w-full rounded-md bg-accent/10 px-3 py-2 text-center text-sm font-medium text-accent transition-colors hover:bg-accent hover:text-white"
                >
                  Lihat Detail
                </Link>
              </div>
            </Popup>
          </Marker>
        );
      }),
    [hospitals],
  );

  return (
    <MapContainer
      center={center}
      zoom={13}
      scrollWheelZoom={false}
      className="h-full w-full rounded-xl"
      style={{ isolation: "isolate" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {userLocation && <FlyToLocation lat={userLocation.lat} lng={userLocation.lng} />}
      {userLocation && (
        <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
          <Popup>Lokasi kamu</Popup>
        </Marker>
      )}

      {hospitalMarkers}
    </MapContainer>
  );
}