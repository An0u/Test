import type { Listing } from '../types';

export type Provider = {
  id: string;
  name: string;
  fetchListings: (opts: ProviderFetchOptions) => Promise<Listing[]>;
};

export type ProviderFetchOptions = {
  query?: string;
  minPrice?: number;
  maxPrice?: number;
  minBedrooms?: number;
  maxBedrooms?: number;
};
