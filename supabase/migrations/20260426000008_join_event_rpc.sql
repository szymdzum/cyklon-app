-- Closes the capacity / status race window: two concurrent join attempts
-- on the same event used to read count=N-1 and both insert.
-- SELECT ... FOR UPDATE serialises join attempts on the same event row.

CREATE OR REPLACE FUNCTION join_event(p_event_id UUID) RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_event RECORD;
  v_count BIGINT;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN 'unauthorized';
  END IF;

  SELECT host_id, max_players, status
  INTO v_event
  FROM events
  WHERE id = p_event_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN 'not_found';
  END IF;

  IF v_event.status <> 'open' THEN
    RETURN 'not_open';
  END IF;

  IF v_event.host_id = v_user_id THEN
    RETURN 'is_host';
  END IF;

  SELECT COUNT(*) INTO v_count
  FROM event_attendees
  WHERE event_id = p_event_id AND status = 'confirmed';

  IF v_count >= v_event.max_players THEN
    RETURN 'full';
  END IF;

  INSERT INTO event_attendees (event_id, user_id, status)
  VALUES (p_event_id, v_user_id, 'confirmed')
  ON CONFLICT (event_id, user_id) DO UPDATE SET status = 'confirmed';

  RETURN 'success';
END;
$$;
