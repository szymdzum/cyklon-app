-- Test data: fake profiles and events for development
-- These use fixed UUIDs so they can be referenced consistently

-- Create test auth users (Supabase local dev only)
INSERT INTO auth.users (id, email, raw_user_meta_data, created_at, updated_at, instance_id, aud, role)
VALUES
  ('aaaaaaaa-1111-4000-a000-000000000001', 'ania@test.pl', '{}', NOW(), NOW(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('aaaaaaaa-1111-4000-a000-000000000002', 'bartek@test.pl', '{}', NOW(), NOW(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('aaaaaaaa-1111-4000-a000-000000000003', 'celina@test.pl', '{}', NOW(), NOW(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated')
ON CONFLICT (id) DO NOTHING;

-- Create test profiles
INSERT INTO profiles (id, username, city, bgg_username) VALUES
  ('aaaaaaaa-1111-4000-a000-000000000001', 'Ania', 'Warszawa', 'ania_bgg'),
  ('aaaaaaaa-1111-4000-a000-000000000002', 'Bartek', 'Warszawa', NULL),
  ('aaaaaaaa-1111-4000-a000-000000000003', 'Celina', 'Krakow', 'celina_plays')
ON CONFLICT (id) DO NOTHING;

-- Events in Warsaw (hosted by Ania and Bartek)
INSERT INTO events (id, type, title, host_id, venue_id, location, date, start_time, min_players, max_players, status, experience, description, games)
VALUES
  (
    'eeeeeeee-0001-4000-a000-000000000001',
    'open-table',
    'Brass: Birmingham w Kawadzieścia',
    'aaaaaaaa-1111-4000-a000-000000000001',
    (SELECT id FROM venues WHERE name = 'Kawadzieścia'),
    ST_MakePoint(21.0101, 52.2277)::geography,
    CURRENT_DATE + INTERVAL '2 days',
    '18:00',
    3, 5, 'open', 'intermediate',
    'Szukam graczy do Brass: Birmingham. Zasady wytlumacze na miejscu.',
    '[]'
  ),
  (
    'eeeeeeee-0002-4000-a000-000000000002',
    'scheduled',
    'Wieczor gier w Boardowa',
    'aaaaaaaa-1111-4000-a000-000000000002',
    (SELECT id FROM venues WHERE name = 'Boardowa'),
    ST_MakePoint(21.0097, 52.2314)::geography,
    CURRENT_DATE + INTERVAL '4 days',
    '19:00',
    2, 6, 'open', 'any',
    'Przyjdz z ulubiona gra albo wybierzemy na miejscu!',
    '[]'
  ),
  (
    'eeeeeeee-0003-4000-a000-000000000003',
    'open-table',
    'Terraforming Mars u Punkt Zwyciestwa',
    'aaaaaaaa-1111-4000-a000-000000000001',
    (SELECT id FROM venues WHERE name = 'Punkt Zwycięstwa'),
    ST_MakePoint(21.0695, 52.2482)::geography,
    CURRENT_DATE + INTERVAL '7 days',
    '17:00',
    2, 4, 'open', 'experienced',
    NULL,
    '[]'
  )
ON CONFLICT (id) DO NOTHING;

-- Events in Krakow (hosted by Celina)
INSERT INTO events (id, type, title, host_id, venue_id, location, date, start_time, min_players, max_players, status, experience, description, games)
VALUES
  (
    'eeeeeeee-0004-4000-a000-000000000004',
    'open-table',
    'Gloomhaven w Paradox Cafe',
    'aaaaaaaa-1111-4000-a000-000000000003',
    (SELECT id FROM venues WHERE name = 'Paradox Cafe'),
    ST_MakePoint(19.9408, 50.0641)::geography,
    CURRENT_DATE + INTERVAL '3 days',
    '16:00',
    2, 4, 'open', 'any',
    'Kontynuujemy kampanie, ale nowi gracze tez mile widziani.',
    '[]'
  )
ON CONFLICT (id) DO NOTHING;

-- Auto-join hosts as attendees
INSERT INTO event_attendees (event_id, user_id, status) VALUES
  ('eeeeeeee-0001-4000-a000-000000000001', 'aaaaaaaa-1111-4000-a000-000000000001', 'confirmed'),
  ('eeeeeeee-0002-4000-a000-000000000002', 'aaaaaaaa-1111-4000-a000-000000000002', 'confirmed'),
  ('eeeeeeee-0003-4000-a000-000000000003', 'aaaaaaaa-1111-4000-a000-000000000001', 'confirmed'),
  ('eeeeeeee-0004-4000-a000-000000000004', 'aaaaaaaa-1111-4000-a000-000000000003', 'confirmed')
ON CONFLICT DO NOTHING;

-- Add Bartek as attendee to Ania's Brass event
INSERT INTO event_attendees (event_id, user_id, status) VALUES
  ('eeeeeeee-0001-4000-a000-000000000001', 'aaaaaaaa-1111-4000-a000-000000000002', 'confirmed')
ON CONFLICT DO NOTHING;
