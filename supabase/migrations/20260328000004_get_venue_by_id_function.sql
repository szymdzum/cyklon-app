CREATE OR REPLACE FUNCTION get_venue_by_id(venue_id UUID)
RETURNS TABLE (
  id UUID,
  name TEXT,
  type venue_type,
  city TEXT,
  address TEXT,
  lng FLOAT,
  lat FLOAT,
  description TEXT,
  website TEXT,
  phone TEXT,
  opening_hours TEXT,
  game_library_size INTEGER,
  photo_url TEXT,
  source TEXT,
  created_at TIMESTAMPTZ
) LANGUAGE sql STABLE AS $$
  SELECT
    v.id, v.name, v.type, v.city, v.address,
    ST_X(v.location::geometry) AS lng,
    ST_Y(v.location::geometry) AS lat,
    v.description, v.website, v.phone, v.opening_hours,
    v.game_library_size, v.photo_url, v.source, v.created_at
  FROM venues v
  WHERE v.id = venue_id;
$$;
