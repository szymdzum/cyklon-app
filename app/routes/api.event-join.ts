import { data } from 'react-router';

import { supabaseContext, userContext } from '../middleware/context';

import type { ActionError } from '../types/action';
import type { Route } from './+types/api.event-join';

export async function action({ request, context }: Route.ActionArgs) {
  const user = context.get(userContext);
  if (!user) {
    return data({ ok: false, error: 'Unauthorized' } satisfies ActionError, { status: 401 });
  }

  const formData = await request.formData();
  const eventId = String(formData.get('eventId') ?? '');
  const intent = String(formData.get('intent') ?? '');

  if (!eventId || !['join', 'leave'].includes(intent)) {
    return data({ ok: false, error: 'Invalid request' } satisfies ActionError, { status: 400 });
  }

  const supabase = context.get(supabaseContext);

  if (intent === 'leave') {
    const { error } = await supabase
      .from('event_attendees')
      .delete()
      .eq('event_id', eventId)
      .eq('user_id', user.id);

    if (error) {
      return data({ ok: false, error: error.message } satisfies ActionError, { status: 500 });
    }

    return data({ ok: true });
  }

  const { data: event } = await supabase
    .from('events')
    .select('host_id, max_players, status')
    .eq('id', eventId)
    .single();

  if (!event) {
    return data({ ok: false, error: 'Event not found' } satisfies ActionError, { status: 404 });
  }

  if (event.status !== 'open') {
    return data({ ok: false, error: 'Event is not open' } satisfies ActionError, { status: 400 });
  }

  if (event.host_id === user.id) {
    return data({ ok: false, error: 'Host cannot join own event' } satisfies ActionError, {
      status: 400,
    });
  }

  const { count } = await supabase
    .from('event_attendees')
    .select('*', { count: 'exact', head: true })
    .eq('event_id', eventId)
    .eq('status', 'confirmed');

  if (count != null && count >= event.max_players) {
    return data({ ok: false, error: 'Event is full' } satisfies ActionError, { status: 400 });
  }

  const { error } = await supabase
    .from('event_attendees')
    .upsert(
      { event_id: eventId, user_id: user.id, status: 'confirmed' },
      { onConflict: 'event_id,user_id' },
    );

  if (error) {
    return data({ ok: false, error: error.message } satisfies ActionError, { status: 500 });
  }

  return data({ ok: true });
}
