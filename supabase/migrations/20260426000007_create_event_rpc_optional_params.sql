-- Reorder create_event params so optional ones come last with DEFAULT NULL,
-- so the TypeScript type generator marks them optional.

DROP FUNCTION IF EXISTS create_event(
  event_type, TEXT, UUID, TEXT, FLOAT, FLOAT, DATE, TIME,
  INT, INT, experience_level, TEXT
);

CREATE OR REPLACE FUNCTION create_event(
  p_type event_type,
  p_title TEXT,
  p_lng FLOAT,
  p_lat FLOAT,
  p_date DATE,
  p_start_time TIME,
  p_min_players INT,
  p_max_players INT,
  p_experience experience_level,
  p_venue_id UUID DEFAULT NULL,
  p_custom_location TEXT DEFAULT NULL,
  p_description TEXT DEFAULT NULL
) RETURNS UUID
LANGUAGE plpgsql
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_event_id UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;

  INSERT INTO events (
    type, title, host_id, venue_id, custom_location, location,
    date, start_time, min_players, max_players, experience, description, games
  ) VALUES (
    p_type, p_title, v_user_id, p_venue_id, p_custom_location,
    ST_MakePoint(p_lng, p_lat)::geography,
    p_date, p_start_time, p_min_players, p_max_players, p_experience, p_description,
    '[]'::jsonb
  )
  RETURNING id INTO v_event_id;

  INSERT INTO event_attendees (event_id, user_id, status)
  VALUES (v_event_id, v_user_id, 'confirmed');

  RETURN v_event_id;
END;
$$;
