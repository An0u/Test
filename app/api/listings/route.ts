import { NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import type { Listing } from '@/lib/types';

export async function GET() {
  const listings = await storage.readJson<Listing[]>('listings.json', []);
  return NextResponse.json(listings);
}

export async function DELETE() {
  await storage.writeJson('listings.json', []);
  return NextResponse.json({ ok: true });
}
