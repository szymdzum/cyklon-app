CREATE OR REPLACE FUNCTION get_venues()
RETURNS TABLE (
  id UUID,
  name TEXT,
  type venue_type,
  city TEXT,
  address TEXT,
  lng FLOAT,
  lat FLOAT,
  description TEXT,
  website TEXT
) LANGUAGE sql STABLE AS $$
  SELECT
    id, name, type, city, address,
    ST_X(location::geometry) AS lng,
    ST_Y(location::geometry) AS lat,
    description, website
  FROM venues;
$$;
