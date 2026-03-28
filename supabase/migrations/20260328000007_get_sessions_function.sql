CREATE OR REPLACE FUNCTION get_upcoming_sessions()
RETURNS TABLE (
  id UUID,
  type session_type,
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
  status session_status,
  experience experience_level,
  description TEXT,
  confirmed_count BIGINT,
  created_at TIMESTAMPTZ
) LANGUAGE sql STABLE AS $$
  SELECT
    s.id, s.type, s.title, s.host_id,
    p.username AS host_username,
    s.venue_id,
    v.name AS venue_name,
    s.custom_location,
    ST_X(s.location::geometry) AS lng,
    ST_Y(s.location::geometry) AS lat,
    s.date, s.start_time, s.end_time,
    s.games,
    s.min_players, s.max_players,
    s.status, s.experience, s.description,
    (SELECT COUNT(*) FROM session_attendees sa
     WHERE sa.session_id = s.id AND sa.status = 'confirmed') AS confirmed_count,
    s.created_at
  FROM sessions s
  JOIN profiles p ON s.host_id = p.id
  LEFT JOIN venues v ON s.venue_id = v.id
  WHERE s.date >= CURRENT_DATE
    AND s.status = 'open'
  ORDER BY s.date, s.start_time;
$$;
