import { actionError, actionSuccess, parseForm } from '../lib/api-action.server';
import { requireApiUser, requireProfile } from '../lib/auth.server';
import { joinEvent } from '../lib/queries.server';
import { supabaseContext, userContext } from '../middleware/context';
import { setUser } from '../middleware/supabase';
import { EventJoinFormSchema } from '../types/event';

import type { Route } from './+types/api.event-join';

export const middleware: Route.MiddlewareFunction[] = [setUser];

const JOIN_FAILURE_MESSAGES: Record<string, { error: string; status: number }> = {
  unauthorized: { error: 'Unauthorized', status: 401 },
  not_found: { error: 'Event not found', status: 404 },
  not_open: { error: 'Event is not open', status: 400 },
  is_host: { error: 'Host cannot join own event', status: 400 },
  full: { error: 'Event is full', status: 400 },
};

export async function action({ request, context }: Route.ActionArgs) {
  const user = requireApiUser(context.get(userContext));
  const supabase = context.get(supabaseContext);
  await requireProfile(supabase, user.id);

  const { eventId, intent } = await parseForm(request, EventJoinFormSchema);

  if (intent === 'leave') {
    const { error } = await supabase
      .from('event_attendees')
      .delete()
      .eq('event_id', eventId)
      .eq('user_id', user.id);

    if (error) {
      return actionError(error.message, { status: 500 });
    }
    return actionSuccess();
  }

  const { data: status, error } = await joinEvent(supabase, eventId);

  if (error) {
    return actionError(error.message, { status: 500 });
  }

  if (status !== 'success') {
    const failure = JOIN_FAILURE_MESSAGES[status ?? ''] ?? {
      error: 'Failed to join event',
      status: 500,
    };
    return actionError(failure.error, { status: failure.status });
  }

  return actionSuccess();
}
