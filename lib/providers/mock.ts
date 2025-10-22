import type { Listing } from '../types';
import type { Provider, ProviderFetchOptions } from './base';

export const MockProvider: Provider = {
  id: 'mock',
  name: 'Mock',
  async fetchListings(_opts: ProviderFetchOptions): Promise<Listing[]> {
    const now = new Date().toISOString();
    return [
      {
        id: 'mock-1',
        provider: 'mock',
        title: 'Demo Apartment, City Centre',
        url: 'https://example.com/listing/1',
        price: 1800,
        bedrooms: 2,
        bathrooms: 1,
        address: 'Dublin 2, Ireland',
        thumbnail: 'https://placehold.co/400x300',
        createdAt: now,
      },
      {
        id: 'mock-2',
        provider: 'mock',
        title: 'Cozy House near Park',
        url: 'https://example.com/listing/2',
        price: 2200,
        bedrooms: 3,
        bathrooms: 2,
        address: 'Dublin 8, Ireland',
        thumbnail: 'https://placehold.co/400x300',
        createdAt: now,
      },
    ];
  },
};
