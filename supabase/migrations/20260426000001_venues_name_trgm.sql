CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS venues_name_trgm_idx
  ON venues USING gin (name gin_trgm_ops);

CREATE OR REPLACE FUNCTION search_venues_by_name(q TEXT, max_rows INT DEFAULT 5)
RETURNS TABLE (
  id UUID,
  name TEXT,
  type venue_type,
  city TEXT,
  address TEXT,
  lng FLOAT,
  lat FLOAT
) LANGUAGE sql STABLE AS $$
  SELECT
    id, name, type, city, address,
    ST_X(location::geometry) AS lng,
    ST_Y(location::geometry) AS lat
  FROM venues
  WHERE name ILIKE '%' || q || '%'
  ORDER BY similarity(name, q) DESC
  LIMIT max_rows;
$$;
