import { data } from 'react-router';
import { z } from 'zod/v4';

import { supabaseContext, userContext } from '../middleware/context';
import { EVENT_TYPES, EXPERIENCE_LEVELS } from '../types/event';

import type { ActionError } from '../types/action';
import type { Route } from './+types/api.event-create';

const EventFormSchema = z.object({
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

export async function action({ request, context }: Route.ActionArgs) {
  const user = context.get(userContext);
  if (!user) {
    return data({ ok: false, error: 'Unauthorized' } satisfies ActionError, { status: 401 });
  }

  const supabase = context.get(supabaseContext);

  const { data: profile } = await supabase.from('profiles').select('id').eq('id', user.id).single();

  if (!profile) {
    return data(
      { ok: false, error: 'Profile required', redirect: '/profile' } satisfies ActionError,
      { status: 403 },
    );
  }

  const formData = await request.formData();
  const raw = Object.fromEntries(formData);
  const result = EventFormSchema.safeParse(raw);

  if (!result.success) {
    return data({ ok: false, error: z.prettifyError(result.error) } satisfies ActionError, {
      status: 400,
    });
  }

  const v = result.data;

  const { data: event, error } = await supabase
    .from('events')
    .insert({
      type: v.type,
      title: v.title,
      host_id: user.id,
      venue_id: v.venue_id,
      custom_location: v.custom_location,
      location: `SRID=4326;POINT(${v.lng} ${v.lat})`,
      date: v.date,
      start_time: v.start_time,
      min_players: v.min_players,
      max_players: v.max_players,
      experience: v.experience,
      description: v.description,
      games: [],
    })
    .select('id')
    .single();

  if (error) {
    return data({ ok: false, error: error.message } satisfies ActionError, { status: 500 });
  }

  await supabase.from('event_attendees').insert({
    event_id: event.id,
    user_id: user.id,
    status: 'confirmed',
  });

  return data({ ok: true, eventId: event.id });
}
