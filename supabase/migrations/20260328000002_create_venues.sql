CREATE TYPE venue_type AS ENUM ('cafe', 'store', 'pub', 'library', 'club', 'other');

CREATE TABLE venues (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  type venue_type NOT NULL DEFAULT 'cafe',
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  description TEXT,
  website TEXT,
  phone TEXT,
  opening_hours TEXT,
  game_library_size INTEGER,
  photo_url TEXT,
  source TEXT NOT NULL DEFAULT 'manual',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX venues_location_idx ON venues USING GIST (location);

ALTER TABLE venues ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read venues" ON venues
  FOR SELECT USING (true);
