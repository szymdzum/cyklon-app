-- Atomic delete with ownership check inside the same transaction.
-- Replaces a JS-side SELECT host_id + DELETE which had a TOCTOU window:
-- between the two round-trips, host_id could change (or the row could be
-- deleted by another tab) and the JS check would not catch it.
-- Mirrors the discriminated-string-status shape of join_event.

CREATE OR REPLACE FUNCTION delete_event(p_event_id UUID) RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_host UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN 'unauthorized';
  END IF;

  SELECT host_id INTO v_host FROM events WHERE id = p_event_id FOR UPDATE;

  IF NOT FOUND THEN
    RETURN 'not_found';
  END IF;

  IF v_host <> v_user_id THEN
    RETURN 'not_host';
  END IF;

  DELETE FROM events WHERE id = p_event_id;
  RETURN 'success';
END;
$$;
