import { actionError, actionSuccess, parseForm, requireApiUser } from '../lib/api-action.server';
import { supabaseContext, userContext } from '../middleware/context';
import { setUser } from '../middleware/supabase';
import { EventDeleteFormSchema } from '../types/event';

import type { Route } from './+types/api.event-delete';

export const middleware: Route.MiddlewareFunction[] = [setUser];

export async function action({ request, context }: Route.ActionArgs) {
  const user = requireApiUser(context.get(userContext));
  const { eventId } = await parseForm(request, EventDeleteFormSchema);

  const supabase = context.get(supabaseContext);

  const { data: event } = await supabase
    .from('events')
    .select('host_id')
    .eq('id', eventId)
    .single();

  if (!event) {
    return actionError('Event not found', { status: 404 });
  }

  if (event.host_id !== user.id) {
    return actionError('Not the host', { status: 403 });
  }

  const { error } = await supabase.from('events').delete().eq('id', eventId);

  if (error) {
    return actionError(error.message, { status: 500 });
  }

  return actionSuccess();
}
