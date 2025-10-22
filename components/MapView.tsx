"use client";

import { useEffect } from 'react';
import type { Listing } from '@/lib/types';
import dynamic from 'next/dynamic';

const DynamicInner = dynamic(() => import('./MapViewInner'), { ssr: false });

export default function MapView({ listings }: { listings: Listing[] }) {
  useEffect(() => {
    // ensure leaflet css is loaded by globals.css
  }, []);
  return <DynamicInner listings={listings} />;
}
