CREATE POLICY "Hosts delete own events" ON events
  FOR DELETE USING (auth.uid() = host_id);
