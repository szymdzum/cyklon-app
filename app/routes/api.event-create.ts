import { actionError, actionSuccess, parseForm } from '../lib/api-action.server';
import { requireApiUser, requireProfile } from '../lib/auth.server';
import { createEvent } from '../lib/queries.server';
import { supabaseContext, userContext } from '../middleware/context';
import { setUser } from '../middleware/supabase';
import { EventCreateFormSchema } from '../types/event';

import type { Route } from './+types/api.event-create';

export const middleware: Route.MiddlewareFunction[] = [setUser];

export async function action({ request, context }: Route.ActionArgs) {
  const user = requireApiUser(context.get(userContext));
  const supabase = context.get(supabaseContext);

  await requireProfile(supabase, user.id);

  const v = await parseForm(request, EventCreateFormSchema);

  const { data: eventId, error } = await createEvent(supabase, {
    p_type: v.type,
    p_title: v.title,
    p_lng: v.lng,
    p_lat: v.lat,
    p_date: v.date,
    p_start_time: v.start_time,
    p_min_players: v.min_players,
    p_max_players: v.max_players,
    p_experience: v.experience,
    p_venue_id: v.venue_id ?? undefined,
    p_custom_location: v.custom_location ?? undefined,
    p_description: v.description ?? undefined,
  });

  if (error || !eventId) {
    return actionError(error?.message ?? 'Failed to create event', { status: 500 });
  }

  return actionSuccess({ eventId });
}
