CREATE OR REPLACE FUNCTION get_event_by_id(event_id UUID)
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
  WHERE e.id = event_id;
$$;
