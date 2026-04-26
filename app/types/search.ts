import { z } from 'zod/v4';

import { VENUE_TYPES } from './venue';

export type SearchResultKind = 'city' | 'district' | 'venue';

const SearchResultBaseSchema = z.object({
  id: z.string(),
  label: z.string(),
  sub: z.string(),
  lat: z.number(),
  lng: z.number(),
});

export const CitySearchResultSchema = SearchResultBaseSchema.extend({
  kind: z.literal('city'),
});

export const DistrictSearchResultSchema = SearchResultBaseSchema.extend({
  kind: z.literal('district'),
});

export const VenueSearchResultSchema = SearchResultBaseSchema.extend({
  kind: z.literal('venue'),
  venueType: z.enum(VENUE_TYPES),
});

export const PlaceSearchResultSchema = z.discriminatedUnion('kind', [
  CitySearchResultSchema,
  DistrictSearchResultSchema,
]);

export const SearchResultSchema = z.discriminatedUnion('kind', [
  CitySearchResultSchema,
  DistrictSearchResultSchema,
  VenueSearchResultSchema,
]);

export const PlacesResponseSchema = z.object({ results: z.array(PlaceSearchResultSchema) });
export const VenuesResponseSchema = z.object({ results: z.array(VenueSearchResultSchema) });

export type CitySearchResult = z.infer<typeof CitySearchResultSchema>;
export type DistrictSearchResult = z.infer<typeof DistrictSearchResultSchema>;
export type VenueSearchResult = z.infer<typeof VenueSearchResultSchema>;
export type PlaceSearchResult = z.infer<typeof PlaceSearchResultSchema>;
export type SearchResult = z.infer<typeof SearchResultSchema>;
export type PlacesResponse = z.infer<typeof PlacesResponseSchema>;
export type VenuesResponse = z.infer<typeof VenuesResponseSchema>;
