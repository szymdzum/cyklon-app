-- Foreign key indexes for JOIN performance
CREATE INDEX events_host_id_idx ON events (host_id);
CREATE INDEX event_attendees_user_id_idx ON event_attendees (user_id);
CREATE INDEX comments_user_id_idx ON comments (user_id);

-- updated_at columns
ALTER TABLE profiles ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE events ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER events_updated_at BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- CHECK constraints
ALTER TABLE events ADD CONSTRAINT events_player_range
  CHECK (min_players >= 2 AND max_players >= min_players);

ALTER TABLE events ADD CONSTRAINT events_games_is_array
  CHECK (jsonb_typeof(games) = 'array');
