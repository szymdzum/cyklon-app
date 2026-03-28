-- Rename session-related types
ALTER TYPE session_type RENAME TO event_type;
ALTER TYPE session_status RENAME TO event_status;

-- Rename sessions table to events
ALTER TABLE sessions RENAME TO events;

-- Rename indexes
ALTER INDEX sessions_location_idx RENAME TO events_location_idx;
ALTER INDEX sessions_date_idx RENAME TO events_date_idx;
ALTER INDEX sessions_status_idx RENAME TO events_status_idx;

-- Rename RLS policies
ALTER POLICY "Public read sessions" ON events RENAME TO "Public read events";
ALTER POLICY "Users create own sessions" ON events RENAME TO "Users create own events";
ALTER POLICY "Users update own sessions" ON events RENAME TO "Users update own events";

-- Rename session_attendees table to event_attendees
ALTER TABLE session_attendees RENAME TO event_attendees;
ALTER TABLE event_attendees RENAME COLUMN session_id TO event_id;

-- Rename attendees policies
ALTER POLICY "Public read attendees" ON event_attendees RENAME TO "Public read event attendees";
ALTER POLICY "Users join sessions" ON event_attendees RENAME TO "Users join events";
ALTER POLICY "Users update own attendance" ON event_attendees RENAME TO "Users update own event attendance";
ALTER POLICY "Users cancel own attendance" ON event_attendees RENAME TO "Users cancel own event attendance";

-- Rename comments foreign key column
ALTER TABLE comments RENAME COLUMN session_id TO event_id;
ALTER INDEX comments_session_idx RENAME TO comments_event_idx;

-- Drop and recreate RPC function with new naming
DROP FUNCTION IF EXISTS get_upcoming_sessions();

CREATE OR REPLACE FUNCTION get_upcoming_events()
RETURNS TABLE (
  id UUID,
  type event_type,
  title TEXT,
  host_id UUID,
  host_username TEXT,
  venue_id UUID,
  venue_name TEXT,
  custom_location TEXT,
  lng FLOAT,
  lat FLOAT,
  date DATE,
  start_time TIME,
  end_time TIME,
  games JSONB,
  min_players INTEGER,
  max_players INTEGER,
  status event_status,
  experience experience_level,
  description TEXT,
  confirmed_count BIGINT,
  created_at TIMESTAMPTZ
) LANGUAGE sql STABLE AS $$
  SELECT
    e.id, e.type, e.title, e.host_id,
    p.username AS host_username,
    e.venue_id,
    v.name AS venue_name,
    e.custom_location,
    ST_X(e.location::geometry) AS lng,
    ST_Y(e.location::geometry) AS lat,
    e.date, e.start_time, e.end_time,
    e.games,
    e.min_players, e.max_players,
    e.status, e.experience, e.description,
    (SELECT COUNT(*) FROM event_attendees ea
     WHERE ea.event_id = e.id AND ea.status = 'confirmed') AS confirmed_count,
    e.created_at
  FROM events e
  JOIN profiles p ON e.host_id = p.id
  LEFT JOIN venues v ON e.venue_id = v.id
  WHERE e.date >= CURRENT_DATE
    AND e.status = 'open'
  ORDER BY e.date, e.start_time;
$$;
