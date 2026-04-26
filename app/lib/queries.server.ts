import type { TypedSupabaseClient } from './supabase.server';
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

export function deleteEvent(supabase: TypedSupabaseClient, eventId: string) {
  return supabase.rpc('delete_event', { p_event_id: eventId });
}
