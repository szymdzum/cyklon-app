import { z } from 'zod/v4';

export const VENUE_TYPES = ['cafe', 'store', 'pub', 'library', 'club', 'other'] as const;

export type VenueType = (typeof VENUE_TYPES)[number];

export const VenueSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  type: z.enum(VENUE_TYPES),
  city: z.string(),
  address: z.string(),
  lng: z.number(),
  lat: z.number(),
  description: z.nullable(z.string()),
  website: z.nullable(z.string()),
});

export type Venue = z.infer<typeof VenueSchema>;

export const VenueDetailSchema = VenueSchema.extend({
  phone: z.nullable(z.string()),
  opening_hours: z.nullable(z.string()),
  game_library_size: z.nullable(z.number()),
  photo_url: z.nullable(z.string()),
  source: z.string(),
  created_at: z.string(),
});

export type VenueDetail = z.infer<typeof VenueDetailSchema>;

export const VenueOptionSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  city: z.string(),
});

export type VenueOption = z.infer<typeof VenueOptionSchema>;
