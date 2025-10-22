"use client";

import type { Listing } from '@/lib/types';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default icon paths in Leaflet when bundling
// @ts-ignore
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function MapViewInner({ listings }: { listings: Listing[] }) {
  const hasAny = listings.some((l) => l.location);
  const center = hasAny
    ? [
        listings.find((l) => l.location)?.location?.lat || 53.3498,
        listings.find((l) => l.location)?.location?.lon || -6.2603,
      ]
    : [53.3498, -6.2603]; // Dublin

  return (
    <MapContainer center={center as [number, number]} zoom={12} style={{ height: '600px', width: '100%' }} scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {listings
        .filter((l) => l.location)
        .map((l) => (
          <Marker key={l.url || l.id} position={[l.location!.lat, l.location!.lon]}>
            <Popup>
              <div className="space-y-1">
                <div className="font-medium">{l.title}</div>
                {l.thumbnail && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={l.thumbnail} alt="thumb" style={{ width: 200, height: 120, objectFit: 'cover' }} />
                )}
                <div className="text-sm">{l.address}</div>
                <div className="text-sm">{l.price ? `€${l.price.toLocaleString()}` : 'POA'}</div>
                {typeof l.distanceKm === 'number' && (
                  <div className="text-xs text-gray-600">{l.distanceKm.toFixed(1)} km away</div>
                )}
                <a href={l.url} target="_blank" rel="noreferrer" className="text-blue-600 underline text-sm">Open</a>
              </div>
            </Popup>
          </Marker>
        ))}
    </MapContainer>
  );
}
