# Technical Specification — MVP Build Plan

**Project:** Tabletop Player Matching Platform (working title TBD)
**Stack:** React Router v7 + Supabase (PostgreSQL/PostGIS) + Leaflet/OSM + TypeScript
**Date:** 2026-03-28

---

## Build Order

Four milestones. Each one is deployable and usable independently.
Ship each one before starting the next.

---

## Milestone 1: The Map (No Auth Required)

**Goal:** A public page with a map showing board game venues across Poland. Anyone can browse. No login. No backend interactions from the user — just pre-seeded data.

**Why first:** This is the cold-start visual hack. A map with 50-100 pins looks alive. It's shareable, SEO-indexable, and useful even if nobody signs up.

### Routes

```
/                → Map view (full screen, this IS the landing page)
/venue/:id       → Venue detail page
/about           → What is this, why does it exist
```

### Database Schema

```sql
-- Enable PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;

-- Venue types
CREATE TYPE venue_type AS ENUM ('cafe', 'store', 'pub', 'library', 'club', 'other');

CREATE TABLE venues (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,                          -- "Ludiversum"
  type venue_type NOT NULL DEFAULT 'cafe',
  city TEXT NOT NULL,                          -- "Katowice"
  address TEXT NOT NULL,                       -- "Kamienna 7/1"
  location GEOGRAPHY(POINT, 4326) NOT NULL,   -- PostGIS point (lng, lat)
  description TEXT,
  website TEXT,
  phone TEXT,
  opening_hours TEXT,                          -- freeform text for MVP
  game_library_size INTEGER,                   -- approx number of games
  photo_url TEXT,
  source TEXT NOT NULL DEFAULT 'manual',       -- 'gramywgry' | 'manual' | 'user-submitted'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Spatial index for proximity queries
CREATE INDEX venues_location_idx ON venues USING GIST (location);
```

### Key Query: Find Venues Nearby

```sql
-- Find venues within 30km of a point
SELECT *, ST_Distance(location, ST_MakePoint(19.02, 50.26)::geography) AS distance_m
FROM venues
WHERE ST_DWithin(location, ST_MakePoint(19.02, 50.26)::geography, 30000)
ORDER BY distance_m;
```

### Map Component

```
Leaflet + OpenStreetMap tiles
Default view: Poland centered (~51.9, 19.1), zoom level 6
Pins: venue type determines icon/colour
Click pin → popup with name, type, city, link to /venue/:id
Clustering for dense areas (leaflet.markercluster)
```

### Data Seeding

Pre-populate from:
- gramywgry.pl venue directory (scrape/manual entry)
- Google Maps search for "kawiarnia planszówkowa" / "sklep z grami planszowymi" in major cities
- Known venues from research: Ludiversum, Kawadzieścia, Punkt Zwycięstwa, Paradox Cafe, Boardowa, Hex locations, Cybermachina, etc.

Target: 50-100 venues across Poland before launch.

### Deliverable
A public website with a map of Polish board game venues. Looks like something is happening. Shareable URL. Mobile-friendly.

---

## Milestone 2: Sessions on the Map (Auth Required to Create)

**Goal:** Users can create sessions ("I'm playing Catan at Ludiversum on Saturday"). Sessions appear as pins on the map alongside venues. Anyone can browse sessions without login. Login required to create.

### New Routes

```
/session/new     → Create session form (auth required)
/session/:id     → Session detail page (public)
/login           → Magic link auth
/profile         → Basic user profile (auth required)
```

### New Database Schema

```sql
-- Session types and enums
CREATE TYPE session_type AS ENUM ('open-table', 'scheduled');
CREATE TYPE session_status AS ENUM ('open', 'full', 'cancelled', 'completed');
CREATE TYPE experience_level AS ENUM ('beginner', 'intermediate', 'experienced', 'any');
CREATE TYPE attendance_status AS ENUM ('confirmed', 'maybe', 'cancelled');

-- User profiles (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  city TEXT NOT NULL,
  bgg_username TEXT,
  contact_method TEXT,               -- WhatsApp/Discord/Telegram link
  contact_label TEXT,                -- "WhatsApp" | "Discord" | etc.
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sessions (game events on the map)
CREATE TABLE sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type session_type NOT NULL,
  title TEXT NOT NULL,                          -- "Wieczór z Brass: Birmingham"
  host_id UUID REFERENCES profiles(id) NOT NULL,

  -- Location — either venue reference OR custom
  venue_id UUID REFERENCES venues(id),
  custom_location TEXT,                         -- "u mnie, Kraków Nowa Huta"
  location GEOGRAPHY(POINT, 4326) NOT NULL,    -- PostGIS point for proximity queries

  -- Time
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME,

  -- Game details (JSONB array — flexible, queryable)
  games JSONB NOT NULL DEFAULT '[]',
  -- Each element: { bgg_id, name, image_url, min_players, max_players, weight, playing_time }

  -- Capacity
  min_players INTEGER NOT NULL DEFAULT 2,
  max_players INTEGER NOT NULL DEFAULT 6,

  -- Status
  status session_status NOT NULL DEFAULT 'open',
  experience experience_level DEFAULT 'any',
  description TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Spatial + date index for the core query
CREATE INDEX sessions_location_idx ON sessions USING GIST (location);
CREATE INDEX sessions_date_idx ON sessions (date);
CREATE INDEX sessions_status_idx ON sessions (status);

-- Session attendees
CREATE TABLE session_attendees (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id),
  status attendance_status NOT NULL DEFAULT 'confirmed',
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, user_id)
);

-- Comments
CREATE TABLE comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id),
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX comments_session_idx ON comments (session_id);

-- BGG collections cache
CREATE TABLE bgg_collections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) UNIQUE,
  bgg_username TEXT NOT NULL,
  games JSONB NOT NULL DEFAULT '[]',
  -- Each element: { bgg_id, name, image_url, year, min_players, max_players, weight, playing_time, status }
  last_synced_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_attendees ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE bgg_collections ENABLE ROW LEVEL SECURITY;

-- Public read access for browsing without auth
CREATE POLICY "Public read venues" ON venues FOR SELECT USING (true);
CREATE POLICY "Public read sessions" ON sessions FOR SELECT USING (true);
CREATE POLICY "Public read comments" ON comments FOR SELECT USING (true);
CREATE POLICY "Public read profiles" ON profiles FOR SELECT USING (true);

-- Authenticated write access
CREATE POLICY "Users create own sessions" ON sessions
  FOR INSERT WITH CHECK (auth.uid() = host_id);
CREATE POLICY "Users update own sessions" ON sessions
  FOR UPDATE USING (auth.uid() = host_id);
CREATE POLICY "Users join sessions" ON session_attendees
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users comment" ON comments
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own profile" ON profiles
  FOR ALL USING (auth.uid() = id);
CREATE POLICY "Users manage own collection" ON bgg_collections
  FOR ALL USING (auth.uid() = user_id);
```

### Core Query: Find Sessions Nearby

```sql
-- The query that powers the map: sessions within X km, upcoming, still open
SELECT
  s.*,
  p.username AS host_username,
  p.city AS host_city,
  v.name AS venue_name,
  ST_Distance(s.location, ST_MakePoint($lng, $lat)::geography) AS distance_m,
  (SELECT COUNT(*) FROM session_attendees sa WHERE sa.session_id = s.id AND sa.status = 'confirmed') AS confirmed_count
FROM sessions s
JOIN profiles p ON s.host_id = p.id
LEFT JOIN venues v ON s.venue_id = v.id
WHERE ST_DWithin(s.location, ST_MakePoint($lng, $lat)::geography, $radius_m)
  AND s.date >= CURRENT_DATE
  AND s.status = 'open'
ORDER BY s.date, s.start_time;
```

### Session Creation Flow

```
1. User clicks "Add Session" button on map (or FAB)
2. If not logged in → redirect to /login → magic link → back to form
3. Form fields:
   a. Session type: Open Table | Scheduled (toggle)
   b. Game(s): search BGG API, select 1-3 games (shows cover, weight, player count)
   c. Location: pick from venue list OR enter custom location + pin on map
   d. Date + start time (+ optional end time)
   e. Player count: min / max
   f. Experience level: Beginner / Intermediate / Experienced / Any
   g. Description (optional freeform)
4. Submit → session appears on map as a new pin
```

### Map Updates

```
Two pin types on the map now:
- Venue pins (permanent, muted colour — always visible)
- Session pins (temporary, bright colour — filtered by date)

Default map filter: "upcoming sessions" (today + next 7 days)
Filter controls: date range, game type (board game / RPG / wargaming / card game)

Click session pin → popup with:
  - Game cover image(s)
  - Title
  - Date/time
  - X/Y players confirmed
  - Host username
  - Link to /session/:id
```

### Session Detail Page (/session/:id)

```
Public view (no login):
  - Game details with BGG data (cover, weight, player count, playing time)
  - Host username + city
  - Date, time, location (venue link or area name — no exact address for private locations)
  - Players confirmed (count + usernames)
  - Experience level indicator
  - Description
  - Comments section (read-only without login)

Logged-in view adds:
  - "Join" / "Maybe" / "Cancel" buttons
  - Comment input
  - Host contact method (visible after joining)
  - If host: edit/cancel session
```

### BGG Game Search (Supabase Edge Function)

```typescript
// supabase/functions/bgg-search/index.ts (Deno)

// Search BGG for games by name
// GET https://boardgamegeek.com/xmlapi2/search?query=brass&type=boardgame

// Get game details by ID
// GET https://boardgamegeek.com/xmlapi2/thing?id=224517&stats=1

// Returns: name, image, minPlayers, maxPlayers, weight, playingTime, categories, mechanics

// Cache results in a bgg_games table to avoid repeated API calls
// BGG rate limit: be polite, max 1 request/second
```

### Deliverable
Users can create board game sessions that appear on the map. Other users can browse, join, and comment. The map shows both permanent venues and temporary sessions.

---

## Milestone 3: Comments + Contact Bridge

**Goal:** Pre-join questions via public comments. Post-join contact method reveal.

### Schema

Comments table already defined in Milestone 2 schema. No new tables needed.

### Comment Flow

```
Session detail page shows comments thread.
Anyone logged in can post a comment.
Host gets notified (email digest — not real-time for MVP).
Comments are public and visible without login.
```

### Contact Bridge

```
Before joining: contact method is hidden, shows "Join to see contact details"
After clicking "Join":
  - User's attendance is recorded
  - Host's contact method (WhatsApp/Discord/Telegram link) is revealed
  - If host hasn't set a contact method, show "Contact via comments"
```

### Deliverable
Full session lifecycle: discover on map → read details → ask questions → join → get contact info → coordinate externally.

---

## Milestone 4: BGG Collection Sync + Group Game Picker

**Goal:** The trojan horse. Users link BGG accounts, collections sync, and the group game picker suggests what to play based on who's attending.

### Schema

BGG collections table already defined in Milestone 2 schema. No new tables needed.

### BGG Sync Flow (Supabase Edge Function)

```
1. User goes to profile → enters BGG username
2. Supabase Edge Function fetches collection from BGG XML API:
   GET https://boardgamegeek.com/xmlapi2/collection?username=X&own=1&stats=1
3. Parse XML → extract games with status, player count, weight
4. Upsert into bgg_collections table (JSONB column)
5. Re-sync on demand (button) or via pg_cron scheduled job (daily)
```

### Group Game Picker

```
On session detail page, when 2+ attendees have linked BGG accounts:

1. Merge all attendees' collections (games with status "own")
2. Filter by:
   - Player count: fits the number of confirmed attendees
   - At least one attendee owns the game
3. Sort by:
   - Combined BGG rating across attendees (if available)
   - Weight match to session's experience level
4. Display: "Games you can play together" — grid of BGG covers with key stats

Bonus filters (can add later):
   - Weight range slider
   - Playing time range
   - "Only games someone wants to teach"
   - "Only games everyone has played before"
```

### Standalone Game Picker Tool

```
Route: /picker

No session needed. Enter 2+ BGG usernames → see combined collection.
Filter by player count, weight, time.
Shareable URL: /picker?users=user1,user2,user3

This works independently of the matchmaking platform.
It's the tool people share in their WhatsApp groups.
It's the trojan horse.
```

### Deliverable
BGG collections sync. Group game picker works both within sessions and as a standalone tool. Users share the picker link organically.

---

## Routes Summary

```
Public (no auth):
  /                    → Map with venue + session pins
  /venue/:id           → Venue detail
  /session/:id         → Session detail (browse, read comments)
  /picker              → Standalone group game picker
  /about               → About page

Auth required:
  /login               → Magic link auth
  /profile             → User profile + BGG linking
  /session/new         → Create session
  POST /session/:id    → Join, comment, cancel actions
```

---

## What's NOT in This Spec

- Recurring sessions (campaigns, weekly game nights)
- Tournament brackets / scoring / Swiss pairing
- Teaching session type
- Venue booking / management toolkit
- Player reputation / ratings
- Push notifications
- Admin dashboard
- i18n (Polish only in MVP, but strings externalized)
- Social features (friends, following, activity feed)

These are Phase 2+ based on what we learn from MVP usage.

---

## File Structure (Suggested)

```
app/
├── routes/
│   ├── _index.tsx              # Map page (home)
│   ├── venue.$id.tsx           # Venue detail
│   ├── session.$id.tsx         # Session detail
│   ├── session.new.tsx         # Create session (auth)
│   ├── picker.tsx              # Group game picker
│   ├── profile.tsx             # User profile (auth)
│   ├── login.tsx               # Auth flow
│   └── about.tsx               # About
├── components/
│   ├── map/
│   │   ├── GameMap.tsx          # Leaflet map wrapper
│   │   ├── VenuePin.tsx        # Venue marker + popup
│   │   ├── SessionPin.tsx      # Session marker + popup
│   │   └── MapFilters.tsx      # Date/type filters
│   ├── session/
│   │   ├── SessionForm.tsx     # Create session form
│   │   ├── SessionCard.tsx     # Session summary card
│   │   ├── GameSearch.tsx      # BGG game search typeahead
│   │   ├── AttendeeList.tsx    # Who's coming
│   │   └── CommentThread.tsx   # Comments section
│   ├── picker/
│   │   ├── GamePicker.tsx      # Group game picker UI
│   │   └── GameCard.tsx        # Individual game display
│   └── ui/
│       ├── Header.tsx
│       ├── AuthGuard.tsx
│       └── ...
├── lib/
│   ├── supabase.server.ts      # Supabase client (server-side, used in loaders/actions)
│   ├── supabase.client.ts      # Supabase client (browser-side, for real-time subscriptions)
│   ├── bgg.ts                  # BGG API helper (XML parsing, types)
│   └── geo.ts                  # PostGIS helper (point creation, distance formatting)
supabase/
├── migrations/
│   ├── 001_enable_postgis.sql
│   ├── 002_create_venues.sql
│   ├── 003_create_profiles.sql
│   ├── 004_create_sessions.sql
│   ├── 005_create_attendees_comments.sql
│   ├── 006_create_bgg_collections.sql
│   └── 007_rls_policies.sql
├── functions/
│   ├── bgg-search/index.ts     # BGG game search
│   └── bgg-sync/index.ts       # BGG collection sync
└── seed.sql                    # Pre-seeded venue data
```

---

## First Weekend: What to Actually Build

If you sit down on a Saturday morning, here's the order:

1. `npx create-react-router@latest tableplayer` (or whatever the name is)
2. Create a Supabase project (cloud free tier)
3. Enable PostGIS extension in Supabase dashboard (Database → Extensions)
4. Run `001_enable_postgis.sql` and `002_create_venues.sql` migrations
5. Write `seed.sql` — insert 10-15 venues from the research (Ludiversum, Kawadzieścia, Punkt Zwycięstwa, etc.) with `ST_MakePoint(lng, lat)` coordinates
6. Set up `supabase.server.ts` with Supabase client
7. Build `GameMap.tsx` with Leaflet + OSM
8. Write a loader in `_index.tsx` that queries venues via Supabase → render pins on map
9. Build venue popup (click pin → see name, type, address)
10. Deploy to Vercel/Netlify
11. Post screenshot in a board game Facebook group
12. See if anyone cares

That's Milestone 1. If it gets zero reaction — you've lost one Saturday. If people start saying "add my city!" or "can I add events?" — you know what to build next.
