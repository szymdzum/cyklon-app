CREATE TYPE session_type AS ENUM ('open-table', 'scheduled');
CREATE TYPE session_status AS ENUM ('open', 'full', 'cancelled', 'completed');
CREATE TYPE experience_level AS ENUM ('beginner', 'intermediate', 'experienced', 'any');
CREATE TYPE attendance_status AS ENUM ('confirmed', 'maybe', 'cancelled');

CREATE TABLE sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type session_type NOT NULL,
  title TEXT NOT NULL,
  host_id UUID REFERENCES profiles(id) NOT NULL,

  venue_id UUID REFERENCES venues(id),
  custom_location TEXT,
  location GEOGRAPHY(POINT, 4326) NOT NULL,

  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME,

  games JSONB NOT NULL DEFAULT '[]',

  min_players INTEGER NOT NULL DEFAULT 2,
  max_players INTEGER NOT NULL DEFAULT 6,

  status session_status NOT NULL DEFAULT 'open',
  experience experience_level DEFAULT 'any',
  description TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX sessions_location_idx ON sessions USING GIST (location);
CREATE INDEX sessions_date_idx ON sessions (date);
CREATE INDEX sessions_status_idx ON sessions (status);

ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read sessions" ON sessions
  FOR SELECT USING (true);

CREATE POLICY "Users create own sessions" ON sessions
  FOR INSERT WITH CHECK (auth.uid() = host_id);

CREATE POLICY "Users update own sessions" ON sessions
  FOR UPDATE USING (auth.uid() = host_id);

CREATE TABLE session_attendees (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id),
  status attendance_status NOT NULL DEFAULT 'confirmed',
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, user_id)
);

ALTER TABLE session_attendees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read attendees" ON session_attendees
  FOR SELECT USING (true);

CREATE POLICY "Users join sessions" ON session_attendees
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own attendance" ON session_attendees
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users cancel own attendance" ON session_attendees
  FOR DELETE USING (auth.uid() = user_id);

CREATE TABLE comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id),
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX comments_session_idx ON comments (session_id);

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read comments" ON comments
  FOR SELECT USING (true);

CREATE POLICY "Users comment" ON comments
  FOR INSERT WITH CHECK (auth.uid() = user_id);
