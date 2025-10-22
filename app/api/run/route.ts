import { NextResponse } from 'next/server';
import type { Listing, Settings } from '@/lib/types';
import { storage } from '@/lib/storage';
import { geocodeAddress, haversineDistanceKm } from '@/lib/geocode';
import { ALL_PROVIDERS } from '@/lib/providers';
import { sendEmailNotification } from '@/lib/notify';

const DEFAULT_SETTINGS: Settings = {
  homeLocationText: 'Dublin, Ireland',
  globalFilters: { radiusKm: 10 },
  providers: [
    { id: 'daft', name: 'Daft', enabled: false },
    { id: 'myhome', name: 'MyHome', enabled: false },
    { id: 'mock', name: 'Mock', enabled: true },
  ],
};

function applyGlobalFilters(listings: Listing[], settings: Settings): Listing[] {
  const f = settings.globalFilters || {};
  return listings.filter((l) => {
    if (typeof f.minPrice === 'number' && typeof l.price === 'number' && l.price < f.minPrice) return false;
    if (typeof f.maxPrice === 'number' && typeof l.price === 'number' && l.price > f.maxPrice) return false;
    if (typeof f.minBedrooms === 'number' && typeof l.bedrooms === 'number' && l.bedrooms < f.minBedrooms) return false;
    if (typeof f.maxBedrooms === 'number' && typeof l.bedrooms === 'number' && l.bedrooms > f.maxBedrooms) return false;
    if (f.query && !(`${l.title} ${l.address ?? ''}`.toLowerCase().includes(f.query.toLowerCase()))) return false;
    return true;
  });
}

function dedupeByUrlOrId(list: Listing[]): Listing[] {
  const seen = new Map<string, Listing>();
  for (const l of list) {
    const key = l.url || l.id;
    if (!seen.has(key)) seen.set(key, l);
  }
  return Array.from(seen.values());
}

export async function POST() {
  // Load settings and existing listings
  const settings = await storage.readJson<Settings>('settings.json', DEFAULT_SETTINGS);
  const existing = await storage.readJson<Listing[]>('listings.json', []);

  // Ensure home coordinates
  let homeCoords = settings.homeCoordinates;
  if (!homeCoords && settings.homeLocationText) {
    homeCoords = await geocodeAddress(settings.homeLocationText) ?? undefined;
    if (homeCoords) {
      await storage.writeJson('settings.json', { ...settings, homeCoordinates: homeCoords });
    }
  }

  // Fetch from enabled providers
  const providerOpts = {
    query: settings.globalFilters.query,
    minPrice: settings.globalFilters.minPrice,
    maxPrice: settings.globalFilters.maxPrice,
    minBedrooms: settings.globalFilters.minBedrooms,
    maxBedrooms: settings.globalFilters.maxBedrooms,
  };

  const enabledProviders = settings.providers.filter((p) => p.enabled && ALL_PROVIDERS[p.id]);
  const allResultsArrays = await Promise.all(
    enabledProviders.map((p) => ALL_PROVIDERS[p.id].fetchListings(providerOpts).catch(() => []))
  );
  const fetched = allResultsArrays.flat();

  // Geocode listing addresses if needed and compute distance
  const withGeo: Listing[] = [];
  for (const l of fetched) {
    let loc = l.location;
    if (!loc && l.address) {
      const coords = await geocodeAddress(l.address);
      if (coords) loc = coords;
    }
    let distanceKm: number | undefined = undefined;
    if (loc && homeCoords) {
      distanceKm = haversineDistanceKm(homeCoords, loc);
    }
    withGeo.push({ ...l, location: loc, distanceKm });
  }

  // Apply global filters
  let filtered = applyGlobalFilters(withGeo, settings);
  if (typeof settings.globalFilters.radiusKm === 'number' && homeCoords) {
    filtered = filtered.filter((l) => typeof l.distanceKm === 'number' && (l.distanceKm as number) <= (settings.globalFilters.radiusKm as number));
  }

  // Merge with existing and dedupe
  const merged = dedupeByUrlOrId([...filtered, ...existing]);
  await storage.writeJson('listings.json', merged);

  const newListings = merged.filter((m) => !existing.some((e) => (e.url || e.id) === (m.url || m.id)));

  // Send email notification if configured
  if (newListings.length > 0) {
    await sendEmailNotification(settings, newListings).catch(() => undefined);
  }

  return NextResponse.json({
    fetched: fetched.length,
    saved: merged.length,
    new: newListings.length,
    listings: merged,
  });
}
