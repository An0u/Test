export type Coordinates = {
  lat: number;
  lon: number;
};

export type GlobalFilters = {
  query?: string;
  minPrice?: number;
  maxPrice?: number;
  minBedrooms?: number;
  maxBedrooms?: number;
  radiusKm?: number; // distance from home
};

export type Listing = {
  id: string; // stable hash or provider id
  provider: string;
  title: string;
  url: string;
  price?: number;
  bedrooms?: number;
  bathrooms?: number;
  address?: string;
  thumbnail?: string;
  location?: Coordinates;
  createdAt: string; // ISO timestamp
  distanceKm?: number;
};

export type ProviderConfig = {
  id: string; // e.g., "daft", "myhome"
  name: string;
  enabled: boolean;
  // Arbitrary provider-specific options
  options?: Record<string, unknown>;
};

export type Settings = {
  homeLocationText: string; // e.g., address or area
  homeCoordinates?: Coordinates; // derived
  globalFilters: GlobalFilters;
  providers: ProviderConfig[];
  notificationEmail?: string;
};
