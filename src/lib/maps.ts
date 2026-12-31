import { business } from '../data/business';
import type { Location } from '../data/locations';

export type PinKind = 'primary' | 'branch' | 'suburb' | 'active';

export interface MapPin {
  lat: number;
  lng: number;
  label: string;
  address?: string;
  kind?: PinKind;
}

/** HQ pin from business.geo. */
export function hqPin(): MapPin {
  return {
    lat: business.geo.lat,
    lng: business.geo.lng,
    label: `${business.name} — ${business.address.suburb}`,
    address: business.address.formatted,
    kind: 'primary',
  };
}

/** Extra branch pins from business.branches (empty for single-location businesses). */
export function branchPins(): MapPin[] {
  return business.branches.map((branch) => ({
    lat: branch.geo.lat,
    lng: branch.geo.lng,
    label: branch.name,
    address: branch.address,
    kind: 'branch' as const,
  }));
}

/** Suburb coverage pins from src/data/locations.ts; the active one is highlighted. */
export function suburbPins(locations: Location[], activeSlug?: string): MapPin[] {
  return locations.map((loc) => ({
    lat: loc.lat,
    lng: loc.lng,
    label: loc.suburb,
    kind: loc.slug === activeSlug ? ('active' as const) : ('suburb' as const),
  }));
}
