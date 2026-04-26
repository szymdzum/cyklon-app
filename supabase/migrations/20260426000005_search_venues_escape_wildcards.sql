-- ILIKE treats `%` and `_` in user input as wildcards. Escape them before
-- pattern matching so a user typing "100%" gets a literal substring match.
-- Similarity ordering still uses the unescaped query.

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
  WHERE name ILIKE
    '%' || replace(replace(replace(q, E'\\', E'\\\\'), '%', E'\\%'), '_', E'\\_') || '%'
    ESCAPE E'\\'
  ORDER BY similarity(name, q) DESC
  LIMIT max_rows;
$$;
