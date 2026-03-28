import { z } from "zod/v4";

export const SESSION_TYPES = ["open-table", "scheduled"] as const;
export const SESSION_STATUSES = ["open", "full", "cancelled", "completed"] as const;
export const EXPERIENCE_LEVELS = ["beginner", "intermediate", "experienced", "any"] as const;

export type SessionType = (typeof SESSION_TYPES)[number];
export type SessionStatus = (typeof SESSION_STATUSES)[number];
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

export const GameSchema = z.object({
  bgg_id: z.number(),
  name: z.string(),
  image_url: z.nullable(z.string()),
  min_players: z.number(),
  max_players: z.number(),
  weight: z.nullable(z.number()),
  playing_time: z.nullable(z.number()),
});

export type Game = z.infer<typeof GameSchema>;

export const SessionSchema = z.object({
  id: z.uuid(),
  type: z.enum(SESSION_TYPES),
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
  status: z.enum(SESSION_STATUSES),
  experience: z.nullable(z.enum(EXPERIENCE_LEVELS)),
  description: z.nullable(z.string()),
  confirmed_count: z.number(),
  created_at: z.string(),
});

export type Session = z.infer<typeof SessionSchema>;
