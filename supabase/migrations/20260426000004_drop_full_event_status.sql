-- 'full' was never set anywhere in code; fullness is derived from confirmed_count.
-- Drop the unused enum value to eliminate the dual source of truth.

UPDATE events SET status = 'open' WHERE status = 'full';

DROP FUNCTION IF EXISTS get_upcoming_events(UUID);
DROP FUNCTION IF EXISTS get_nearby_events(FLOAT, FLOAT, INTEGER, UUID);
DROP FUNCTION IF EXISTS get_event_by_id(UUID, UUID);

ALTER TYPE event_status RENAME TO event_status_old;
CREATE TYPE event_status AS ENUM ('open', 'cancelled', 'completed');

ALTER TABLE events ALTER COLUMN status DROP DEFAULT;
ALTER TABLE events ALTER COLUMN status TYPE event_status USING status::text::event_status;
ALTER TABLE events ALTER COLUMN status SET DEFAULT 'open';

DROP TYPE event_status_old;

CREATE OR REPLACE FUNCTION get_upcoming_events(current_user_id UUID DEFAULT NULL)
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
  is_attending BOOLEAN,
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
    EXISTS (
      SELECT 1 FROM event_attendees ea
      WHERE ea.event_id = e.id
        AND ea.status = 'confirmed'
        AND ea.user_id = current_user_id
    ) AS is_attending,
    e.created_at
  FROM events e
  JOIN profiles p ON e.host_id = p.id
  LEFT JOIN venues v ON e.venue_id = v.id
  WHERE e.date >= CURRENT_DATE
    AND e.status = 'open'
  ORDER BY e.date, e.start_time;
$$;

CREATE OR REPLACE FUNCTION get_nearby_events(
  user_lng FLOAT,
  user_lat FLOAT,
  radius_m INTEGER DEFAULT 50000,
  current_user_id UUID DEFAULT NULL
)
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
  is_attending BOOLEAN,
  created_at TIMESTAMPTZ,
  distance_m FLOAT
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
    EXISTS (
      SELECT 1 FROM event_attendees ea
      WHERE ea.event_id = e.id
        AND ea.status = 'confirmed'
        AND ea.user_id = current_user_id
    ) AS is_attending,
    e.created_at,
    ST_Distance(e.location, ST_MakePoint(user_lng, user_lat)::geography) AS distance_m
  FROM events e
  JOIN profiles p ON e.host_id = p.id
  LEFT JOIN venues v ON e.venue_id = v.id
  WHERE e.date >= CURRENT_DATE
    AND e.status = 'open'
    AND ST_DWithin(e.location, ST_MakePoint(user_lng, user_lat)::geography, radius_m)
  ORDER BY distance_m, e.date, e.start_time;
$$;

CREATE OR REPLACE FUNCTION get_event_by_id(event_id UUID, current_user_id UUID DEFAULT NULL)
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
  is_attending BOOLEAN,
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
    EXISTS (
      SELECT 1 FROM event_attendees ea
      WHERE ea.event_id = e.id
        AND ea.status = 'confirmed'
        AND ea.user_id = current_user_id
    ) AS is_attending,
    e.created_at
  FROM events e
  JOIN profiles p ON e.host_id = p.id
  LEFT JOIN venues v ON e.venue_id = v.id
  WHERE e.id = event_id;
$$;
