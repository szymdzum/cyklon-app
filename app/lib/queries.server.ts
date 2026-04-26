import type { TypedSupabaseClient } from '../middleware/context';
import type { Database } from '../types/database';

type CreateEventArgs = Database['public']['Functions']['create_event']['Args'];

export function getVenues(supabase: TypedSupabaseClient) {
  return supabase.rpc('get_venues');
}

export function getUpcomingEvents(supabase: TypedSupabaseClient, currentUserId: string | null) {
  return supabase.rpc('get_upcoming_events', {
    current_user_id: currentUserId ?? undefined,
  });
}

export function getVenueById(supabase: TypedSupabaseClient, venueId: string) {
  return supabase.rpc('get_venue_by_id', { venue_id: venueId });
}

export function getEventById(
  supabase: TypedSupabaseClient,
  eventId: string,
  currentUserId: string | null,
) {
  return supabase.rpc('get_event_by_id', {
    event_id: eventId,
    current_user_id: currentUserId ?? undefined,
  });
}

export function getNearbyEvents(
  supabase: TypedSupabaseClient,
  lng: number,
  lat: number,
  radiusM: number,
  currentUserId: string | null,
) {
  return supabase.rpc('get_nearby_events', {
    user_lng: lng,
    user_lat: lat,
    radius_m: radiusM,
    current_user_id: currentUserId ?? undefined,
  });
}

export function createEvent(supabase: TypedSupabaseClient, args: CreateEventArgs) {
  return supabase.rpc('create_event', args);
}

export function joinEvent(supabase: TypedSupabaseClient, eventId: string) {
  return supabase.rpc('join_event', { p_event_id: eventId });
}

export const JOIN_FAILURE_MESSAGES: Record<string, { error: string; status: number }> = {
  unauthorized: { error: 'Unauthorized', status: 401 },
  not_found: { error: 'Event not found', status: 404 },
  not_open: { error: 'Event is not open', status: 400 },
  is_host: { error: 'Host cannot join own event', status: 400 },
  full: { error: 'Event is full', status: 400 },
};

export type DeleteEventResult = { ok: true } | { ok: false; status: number; error: string };

export async function deleteEvent(
  supabase: TypedSupabaseClient,
  eventId: string,
  userId: string,
): Promise<DeleteEventResult> {
  const { data: event } = await supabase
    .from('events')
    .select('host_id')
    .eq('id', eventId)
    .single();

  if (!event) return { ok: false, status: 404, error: 'Event not found' };
  if (event.host_id !== userId) return { ok: false, status: 403, error: 'Not the host' };

  const { error } = await supabase.from('events').delete().eq('id', eventId);
  if (error) return { ok: false, status: 500, error: error.message };

  return { ok: true };
}
