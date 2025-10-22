"use client";

import useSWR from 'swr';
import { useEffect, useMemo, useState } from 'react';
import type { Listing, Settings } from '@/lib/types';
import dynamic from 'next/dynamic';

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false });

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function DashboardPage() {
  const { data: settings, mutate: mutateSettings } = useSWR<Settings>('/api/settings', fetcher);
  const { data: listings, mutate: mutateListings } = useSWR<Listing[]>('/api/listings', fetcher);
  const [showMap, setShowMap] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && Notification && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => undefined);
    }
  }, []);

  const onRun = async () => {
    setIsRunning(true);
    try {
      const res = await fetch('/api/run', { method: 'POST' });
      const data = await res.json();
      await mutateListings();
      if (data?.new && data.new > 0 && Notification?.permission === 'granted') {
        new Notification(`${data.new} new properties found`);
      }
    } finally {
      setIsRunning(false);
    }
  };

  const onUpdateSettings = async (partial: Partial<Settings>) => {
    const next = { ...(settings as Settings), ...partial };
    await fetch('/api/settings', { method: 'PUT', body: JSON.stringify(next) });
    await mutateSettings();
  };

  const providerToggles = useMemo(() => settings?.providers ?? [], [settings]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Property Finder</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded border space-y-3">
          <h2 className="font-medium">Filters</h2>
          <label className="block text-sm">Search query</label>
          <input
            className="w-full border rounded px-2 py-1"
            value={settings?.globalFilters?.query ?? ''}
            onChange={(e) => onUpdateSettings({ globalFilters: { ...(settings?.globalFilters || {}), query: e.target.value } })}
            placeholder="e.g., Dublin 2, Rathmines"
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm">Min price</label>
              <input
                type="number"
                className="w-full border rounded px-2 py-1"
                value={settings?.globalFilters?.minPrice ?? ''}
                onChange={(e) => onUpdateSettings({ globalFilters: { ...(settings?.globalFilters || {}), minPrice: e.target.value ? Number(e.target.value) : undefined } })}
              />
            </div>
            <div>
              <label className="block text-sm">Max price</label>
              <input
                type="number"
                className="w-full border rounded px-2 py-1"
                value={settings?.globalFilters?.maxPrice ?? ''}
                onChange={(e) => onUpdateSettings({ globalFilters: { ...(settings?.globalFilters || {}), maxPrice: e.target.value ? Number(e.target.value) : undefined } })}
              />
            </div>
            <div>
              <label className="block text-sm">Min beds</label>
              <input
                type="number"
                className="w-full border rounded px-2 py-1"
                value={settings?.globalFilters?.minBedrooms ?? ''}
                onChange={(e) => onUpdateSettings({ globalFilters: { ...(settings?.globalFilters || {}), minBedrooms: e.target.value ? Number(e.target.value) : undefined } })}
              />
            </div>
            <div>
              <label className="block text-sm">Max beds</label>
              <input
                type="number"
                className="w-full border rounded px-2 py-1"
                value={settings?.globalFilters?.maxBedrooms ?? ''}
                onChange={(e) => onUpdateSettings({ globalFilters: { ...(settings?.globalFilters || {}), maxBedrooms: e.target.value ? Number(e.target.value) : undefined } })}
              />
            </div>
          </div>
          <label className="block text-sm">Home location</label>
          <input
            className="w-full border rounded px-2 py-1"
            value={settings?.homeLocationText ?? ''}
            onChange={(e) => onUpdateSettings({ homeLocationText: e.target.value })}
            placeholder="e.g., St Stephen's Green, Dublin"
          />
          <label className="block text-sm">Radius (km)</label>
          <input
            type="number"
            className="w-full border rounded px-2 py-1"
            value={settings?.globalFilters?.radiusKm ?? ''}
            onChange={(e) => onUpdateSettings({ globalFilters: { ...(settings?.globalFilters || {}), radiusKm: e.target.value ? Number(e.target.value) : undefined } })}
          />
          <button onClick={onRun} disabled={isRunning} className="w-full bg-blue-600 text-white rounded px-3 py-2 disabled:opacity-60">
            {isRunning ? 'Running…' : 'Run search'}
          </button>

          <div className="pt-2 text-sm text-gray-600">Notifications use your browser. Allow them when prompted.</div>
        </div>

        <div className="p-4 bg-white rounded border space-y-3">
          <h2 className="font-medium">Providers</h2>
          <div className="space-y-2">
            {providerToggles.map((p, idx) => (
              <label key={p.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={p.enabled}
                  onChange={(e) => {
                    const nextProviders = [...(settings?.providers || [])];
                    nextProviders[idx] = { ...p, enabled: e.target.checked };
                    onUpdateSettings({ providers: nextProviders });
                  }}
                />
                <span>{p.name}</span>
              </label>
            ))}
          </div>
          <label className="block text-sm">Notification email (optional)</label>
          <input
            className="w-full border rounded px-2 py-1"
            value={settings?.notificationEmail ?? ''}
            onChange={(e) => onUpdateSettings({ notificationEmail: e.target.value })}
            placeholder="you@example.com"
          />
          <button
            onClick={async () => {
              await fetch('/api/listings', { method: 'DELETE' });
              await mutateListings();
            }}
            className="w-full bg-gray-100 text-gray-800 rounded px-3 py-2"
          >
            Clear saved listings
          </button>
        </div>

        <div className="md:col-span-1 p-4 bg-white rounded border">
          <h2 className="font-medium mb-2">View</h2>
          <div className="flex gap-2">
            <button className={`px-3 py-1 rounded border ${!showMap ? 'bg-blue-600 text-white' : ''}`} onClick={() => setShowMap(false)}>List</button>
            <button className={`px-3 py-1 rounded border ${showMap ? 'bg-blue-600 text-white' : ''}`} onClick={() => setShowMap(true)}>Map</button>
          </div>
        </div>
      </div>

      {!showMap ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(listings || []).map((l) => (
            <a key={l.url || l.id} href={l.url} target="_blank" className="p-3 bg-white rounded border flex gap-3 hover:shadow">
              {l.thumbnail && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={l.thumbnail} alt="thumb" className="w-40 h-28 object-cover rounded" />
              )}
              <div className="flex-1">
                <div className="font-medium">{l.title}</div>
                <div className="text-sm text-gray-600">{l.address}</div>
                <div className="text-sm">{l.price ? `€${l.price.toLocaleString()}` : 'Price on application'}</div>
                {typeof l.distanceKm === 'number' && (
                  <div className="text-xs text-gray-600">{l.distanceKm.toFixed(1)} km away</div>
                )}
                <div className="text-xs text-gray-500">{l.provider}</div>
              </div>
            </a>
          ))}
        </div>
      ) : (
        <div className="h-[600px] bg-white rounded border overflow-hidden">
          <MapView listings={listings || []} />
        </div>
      )}
    </div>
  );
}
