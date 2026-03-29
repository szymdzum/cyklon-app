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
