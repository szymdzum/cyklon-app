import { z } from 'zod/v4';

export const EVENT_TYPES = ['open-table', 'scheduled'] as const;
export const EVENT_STATUSES = ['open', 'full', 'cancelled', 'completed'] as const;
export const EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'experienced', 'any'] as const;

export const GameSchema = z.object({
  bgg_id: z.number(),
  name: z.string(),
  image_url: z.nullable(z.string()),
  min_players: z.number(),
  max_players: z.number(),
  weight: z.nullable(z.number()),
  playing_time: z.nullable(z.number()),
});

export const EventSchema = z.object({
  id: z.uuid(),
  type: z.enum(EVENT_TYPES),
  title: z.string(),
  host_id: z.uuid(),
  host_username: z.string(),
  venue_id: z.nullable(z.uuid()),
  venue_name: z.nullable(z.string()),
  custom_location: z.nullable(z.string()),
  lng: z.number(),
  lat: z.number(),
  date: z.string(),
  start_time: z.string(),
  end_time: z.nullable(z.string()),
  games: z.array(GameSchema),
  min_players: z.number(),
  max_players: z.number(),
  status: z.enum(EVENT_STATUSES),
  experience: z.nullable(z.enum(EXPERIENCE_LEVELS)),
  description: z.nullable(z.string()),
  confirmed_count: z.number(),
  created_at: z.string(),
});

export type Event = z.infer<typeof EventSchema>;

export const EventMapSchema = EventSchema.pick({
  id: true,
  title: true,
  host_id: true,
  lng: true,
  lat: true,
  date: true,
  start_time: true,
  status: true,
  confirmed_count: true,
  max_players: true,
});

export type EventMapItem = z.infer<typeof EventMapSchema>;
