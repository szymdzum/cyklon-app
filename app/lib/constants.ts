import type { VenueType } from '../types/venue';

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const MAP_STYLE = 'https://tiles.openfreemap.org/styles/positron';

export const EVENT_PIN_COLOR = '#df523a';

export const DEFAULT_NEARBY_RADIUS_M = 50000;

export const POLAND_BBOX = '14.07,49.00,24.15,54.84';

export const VENUE_TINTS: Record<VenueType, string> = {
  cafe: 'var(--color-t-cafe)',
  store: 'var(--color-t-store)',
  pub: 'var(--color-t-pub)',
  library: 'var(--color-t-library)',
  club: 'var(--color-t-club)',
  other: 'var(--color-t-other)',
};

export const VENUE_GLYPHS: Record<VenueType, string> = {
  cafe: 'K',
  store: 'S',
  pub: 'P',
  library: 'B',
  club: 'KL',
  other: '?',
};
