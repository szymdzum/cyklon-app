import {
  actionError,
  actionSuccess,
  parseForm,
  requireApiUser,
  requireProfile,
} from '../lib/api-action.server';
import { JOIN_FAILURE_MESSAGES, joinEvent } from '../lib/queries.server';
import { supabaseContext, userContext } from '../middleware/context';
import { setUser } from '../middleware/supabase';
import { EventJoinFormSchema } from '../types/event';

import type { Route } from './+types/api.event-join';

export const middleware: Route.MiddlewareFunction[] = [setUser];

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
