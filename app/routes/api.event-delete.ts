import { data } from 'react-router';

import { supabaseContext, userContext } from '../middleware/context';

import type { ActionError } from '../types/action';
import type { Route } from './+types/api.event-delete';

export async function action({ request, context }: Route.ActionArgs) {
  const user = context.get(userContext);
  if (!user) {
    return data({ ok: false, error: 'Unauthorized' } satisfies ActionError, { status: 401 });
  }

  const formData = await request.formData();
  const eventId = String(formData.get('eventId') ?? '');
  if (!eventId) {
    return data({ ok: false, error: 'Missing eventId' } satisfies ActionError, { status: 400 });
  }

  const supabase = context.get(supabaseContext);

  const { data: event } = await supabase
    .from('events')
    .select('host_id')
    .eq('id', eventId)
    .single();

  if (!event) {
    return data({ ok: false, error: 'Event not found' } satisfies ActionError, { status: 404 });
  }

  if (event.host_id !== user.id) {
    return data({ ok: false, error: 'Not the host' } satisfies ActionError, { status: 403 });
  }

  const { error } = await supabase.from('events').delete().eq('id', eventId);

  if (error) {
    return data({ ok: false, error: error.message } satisfies ActionError, { status: 500 });
  }

  return data({ ok: true });
}
