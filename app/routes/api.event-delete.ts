import { actionError, actionSuccess, parseForm, requireApiUser } from '../lib/api-action.server';
import { deleteEvent } from '../lib/queries.server';
import { supabaseContext, userContext } from '../middleware/context';
import { setUser } from '../middleware/supabase';
import { EventDeleteFormSchema } from '../types/event';

import type { Route } from './+types/api.event-delete';

export const middleware: Route.MiddlewareFunction[] = [setUser];

export async function action({ request, context }: Route.ActionArgs) {
  const user = requireApiUser(context.get(userContext));
  const { eventId } = await parseForm(request, EventDeleteFormSchema);

  const supabase = context.get(supabaseContext);
  const result = await deleteEvent(supabase, eventId, user.id);

  return result.ok ? actionSuccess() : actionError(result.error, { status: result.status });
}
