import type { VenueType } from '../types/venue';

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

export const EVENT_PIN_COLOR = '#ef4444';

export const DEFAULT_NEARBY_RADIUS_M = 50000;

export const POLAND_BBOX = '14.07,49.00,24.15,54.84';

export const VENUE_COLORS: Record<VenueType, string> = {
  cafe: '#d97706',
  store: '#2563eb',
  pub: '#7c3aed',
  library: '#059669',
  club: '#dc2626',
  other: '#6b7280',
};
