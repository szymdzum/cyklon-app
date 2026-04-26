import { z } from 'zod/v4';

export const EVENT_TYPES = ['open-table', 'scheduled'] as const;
export const EVENT_STATUSES = ['open', 'cancelled', 'completed'] as const;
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
  is_attending: z.boolean(),
  created_at: z.string(),
  distance_m: z.optional(z.number()),
});

export type Event = z.infer<typeof EventSchema>;

export const EventCreateFormSchema = z.object({
  title: z.string().min(1).max(200),
  type: z.enum(EVENT_TYPES),
  venue_id: z
    .optional(z.string())
    .transform((v) => (v === '' || v === undefined ? null : v))
    .pipe(z.nullable(z.uuid())),
  custom_location: z
    .optional(z.string())
    .transform((v) => (v === '' || v === undefined ? null : v))
    .pipe(z.nullable(z.string().max(200))),
  lng: z.coerce.number().min(-180).max(180).finite(),
  lat: z.coerce.number().min(-90).max(90).finite(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  start_time: z.string().regex(/^\d{2}:\d{2}$/),
  min_players: z.coerce.number().int().min(2).max(20),
  max_players: z.coerce.number().int().min(2).max(20),
  experience: z.enum(EXPERIENCE_LEVELS),
  description: z
    .optional(z.string())
    .transform((v) => (v === '' || v === undefined ? null : v))
    .pipe(z.nullable(z.string().max(2000))),
});

export const EventDeleteFormSchema = z.object({
  eventId: z.uuid(),
});

export const EventJoinFormSchema = z.object({
  eventId: z.uuid(),
  intent: z.enum(['join', 'leave']),
});
