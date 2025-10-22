import { storage } from './storage';
import type { Coordinates } from './types';

export type GeocodeCache = Record<string, Coordinates>;

const GEOCACHE_FILE = 'geocache.json';

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function geocodeAddress(address: string): Promise<Coordinates | null> {
  const cache = await storage.readJson<GeocodeCache>(GEOCACHE_FILE, {});
  const key = address.trim().toLowerCase();
  if (cache[key]) return cache[key];

  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('format', 'json');
  url.searchParams.set('q', address);
  url.searchParams.set('limit', '1');

  const res = await fetch(url.toString(), {
    headers: {
      'User-Agent': 'PropertyFinder/1.0 (contact: example@example.com)',
      'Accept-Language': 'en',
    },
  });

  if (!res.ok) return null;
  const data = (await res.json()) as Array<{ lat: string; lon: string }>;
  if (!data?.length) return null;

  const coords: Coordinates = { lat: Number(data[0].lat), lon: Number(data[0].lon) };
  cache[key] = coords;
  await storage.writeJson(GEOCACHE_FILE, cache);
  // be polite to Nominatim
  await sleep(500);
  return coords;
}

export function haversineDistanceKm(a: Coordinates, b: Coordinates): number {
  const R = 6371; // km
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const aa = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));
  return R * c;
}
