import type { SupabaseClient } from '@supabase/supabase-js';

export function getVenues(supabase: SupabaseClient) {
  return supabase.rpc('get_venues');
}

export function getUpcomingEvents(supabase: SupabaseClient) {
  return supabase.rpc('get_upcoming_events');
}

export function getVenueById(supabase: SupabaseClient, venueId: string) {
  return supabase.rpc('get_venue_by_id', { venue_id: venueId });
}

export function getEventById(supabase: SupabaseClient, eventId: string) {
  return supabase.rpc('get_event_by_id', { event_id: eventId });
}

export function getNearbyEvents(
  supabase: SupabaseClient,
  lng: number,
  lat: number,
  radiusM: number,
) {
  return supabase.rpc('get_nearby_events', {
    user_lng: lng,
    user_lat: lat,
    radius_m: radiusM,
  });
}

export function getMyAttendance(supabase: SupabaseClient, eventId: string, userId: string) {
  return supabase
    .from('event_attendees')
    .select('status')
    .eq('event_id', eventId)
    .eq('user_id', userId)
    .maybeSingle();
}
