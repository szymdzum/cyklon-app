import { actionError, actionSuccess, parseForm } from '../lib/api-action.server';
import { requireApiUser } from '../lib/auth.server';
import { deleteEvent } from '../lib/queries.server';
import { supabaseContext, userContext } from '../middleware/context';
import { setUser } from '../middleware/supabase';
import { EventDeleteFormSchema } from '../types/event';

import type { Route } from './+types/api.event-delete';

export const middleware: Route.MiddlewareFunction[] = [setUser];

const DELETE_FAILURE_MESSAGES: Record<string, { error: string; status: number }> = {
  unauthorized: { error: 'Unauthorized', status: 401 },
  not_found: { error: 'Event not found', status: 404 },
  not_host: { error: 'Not the host', status: 403 },
};

export async function action({ request, context }: Route.ActionArgs) {
  requireApiUser(context.get(userContext));
  const { eventId } = await parseForm(request, EventDeleteFormSchema);

  const supabase = context.get(supabaseContext);
  const { data: status, error } = await deleteEvent(supabase, eventId);

  if (error) {
    return actionError(error.message, { status: 500 });
  }

  if (status !== 'success') {
    const failure = DELETE_FAILURE_MESSAGES[status ?? ''] ?? {
      error: 'Failed to delete event',
      status: 500,
    };
    return actionError(failure.error, { status: failure.status });
  }

  return actionSuccess();
}
