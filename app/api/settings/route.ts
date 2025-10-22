import { NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import type { Settings } from '@/lib/types';

const DEFAULT_SETTINGS: Settings = {
  homeLocationText: 'Dublin, Ireland',
  globalFilters: { radiusKm: 10 },
  providers: [
    { id: 'daft', name: 'Daft', enabled: false },
    { id: 'myhome', name: 'MyHome', enabled: false },
    { id: 'mock', name: 'Mock', enabled: true },
  ],
};

export async function GET() {
  const settings = await storage.readJson<Settings>('settings.json', DEFAULT_SETTINGS);
  return NextResponse.json(settings);
}

export async function PUT(request: Request) {
  const body = (await request.json()) as Partial<Settings>;
  const current = await storage.readJson<Settings>('settings.json', DEFAULT_SETTINGS);
  const next: Settings = { ...current, ...body };
  await storage.writeJson('settings.json', next);
  return NextResponse.json(next);
}
