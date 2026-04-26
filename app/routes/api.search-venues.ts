import { data } from 'react-router';
import { z } from 'zod/v4';

import { logger } from '../lib/logger';
import { supabaseContext } from '../middleware/context';
import { VENUE_TYPES } from '../types/venue';

import type { VenueSearchResult } from '../types/search';
import type { Route } from './+types/api.search-venues';

const VenueRowSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  type: z.enum(VENUE_TYPES),
  city: z.string(),
  address: z.string(),
  lng: z.number(),
  lat: z.number(),
});

export async function loader({ request, context }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const q = url.searchParams.get('q')?.trim() ?? '';

  if (q.length < 2) {
    return data({ results: [] as VenueSearchResult[] });
  }

  const supabase = context.get(supabaseContext);

  const { data: rows, error } = await supabase.rpc('search_venues_by_name', {
    q,
    max_rows: 5,
  });

  if (error) {
    logger.error('Venue search failed', { error });
    return data({ results: [] as VenueSearchResult[] });
  }

  const parsed = z.array(VenueRowSchema).safeParse(rows);
  if (!parsed.success) {
    logger.error('Venue search validation failed', { issues: parsed.error.issues });
    return data({ results: [] as VenueSearchResult[] });
  }

  const results: VenueSearchResult[] = parsed.data.map((v) => ({
    kind: 'venue',
    id: v.id,
    label: v.name,
    sub: [v.city, v.address].filter(Boolean).join(' · '),
    lat: v.lat,
    lng: v.lng,
    venueType: v.type,
  }));

  return data({ results });
}
