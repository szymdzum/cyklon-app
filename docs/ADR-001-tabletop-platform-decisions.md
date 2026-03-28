# ADR-001: Tabletop Game Player Matching Platform — Foundational Decisions

**Status:** Proposed
**Date:** 2026-03-28
**Author:** Szymon Dzumak
**Context:** Research phase complete. Five Polish predecessors documented (HoRAK, Boardly, GramyWTo, MyEventeo, unnamed). All failed. This ADR captures strategic and technical decisions for a new attempt.

---

## Decision 1: Web-first, not app-first

### Context
All five predecessors built mobile apps (or mobile-first). Boardly was Android-only. MyEventeo was a TWA. User review of Boardly: "projekt studenta na zaliczenie." App stores create friction (download, install, create account) that kills casual discovery.

### Decision
Build as a progressive web app. No native mobile app. No app store dependency.

### Rationale
- Zero-friction discovery: a URL is shareable in FB groups, forums, Discord, WhatsApp
- SEO-discoverable: "gry planszowe Katowice" can land on a map page
- No app store gatekeeping (Google Play now requires 12 testers for 14 days before production access)
- Aligns with web standards preference and Astro/Remix experience
- Maps work beautifully on mobile web without native wrappers
- Can always add native later if traction justifies it

### Consequences
- No push notifications without service worker setup (acceptable for MVP)
- No app store visibility (acceptable — none of the predecessors got meaningful installs anyway)
- Need responsive design from day one

---

## Decision 2: Map as the core UI, not a list

### Context
HoRAK had a map with pins across Poland — the only predecessor that achieved visible nationwide coverage. Boardly user review: "nie ma mapy." MyEventeo shows a flat list of events. Groupfinder.eu has a map but only for TTRPG recruitment.

### Decision
The landing page IS the map. Everything else is secondary.

### Rationale
- 20 pins on a map looks like activity. 20 items in a list looks empty. This is the cold-start visual hack.
- Maps are language-independent, shareable as screenshots, and immediately communicate "this is local"
- Venue pins are always visible even without user-generated events, providing permanent anchors
- Board game cafes, FLGS, libraries with game nights can be pre-populated from public data (gramywgry.pl directory, Google Maps, venue websites)
- Distance is the primary filter for in-person gaming — a map makes this intuitive

### Consequences
- Requires map library (MapLibre GL JS via react-map-gl, WebGL vector tiles, free, no API key with OpenFreeMap tiles)
- Need to pre-populate venue data before launch to avoid empty map
- Must handle clustering for dense areas (Warsaw, Kraków)

---

## Decision 3: Game-specific, never generic

### Context
MyEventeo broadened from board games to generic events ("sport, kulturalne, charytatywne"). Result: a bee mascot platform with 3 events. Boardly stayed game-specific but died from under-investment. The community repeatedly says Facebook is "good enough" for generic event coordination.

### Decision
Tabletop gaming only. Board games, card games, RPGs, wargaming, chess. Never yoga, never charity walks, never "wydarzenia w okolicy."

### Rationale
- The only way to beat Facebook Groups is to offer something they can't: game-specific data, BGG integration, player count matching, weight filtering, collection merging
- A generic event platform is Meetup. You can't out-Meetup Meetup.
- Niche focus signals to gamers: "this is built by us, for us"
- Every game-specific feature (BGG sync, group game picker, session types) becomes impossible if you also need to serve runners and book clubs

### Consequences
- Smaller total addressable market (but deeper engagement)
- Must integrate with BGG API from day one — this is the signal that separates "for gamers" from "generic with a dice logo"
- Platform identity and language must speak gamer: weight, mechanics, player count, meeples — not "wydarzenia" and "kategoria"

---

## Decision 4: BGG integration as the trojan horse

### Context
BGG XML API2 is public, free, and well-documented. BG Stats, Board Games Companion, Clepsydris, and Board Game Caddie all integrate with it. But none connect multiple players' collections for group game selection. Board Game Caddie does single-user "what should I play" filtering. The multiplayer version doesn't exist.

### Decision
Build the group game picker as the first useful feature. Two or more players link BGG accounts → platform merges collections → suggests games that work for the group (correct player count, weight range, owned by at least one attendee).

### Rationale
- Useful from day one with zero network effects. Two friends = already valuable.
- Natural sharing mechanism: "link your BGG account so we can pick a game for Saturday"
- Builds user base organically through game groups — each person who links their account creates an incentive for their gaming friends to join
- BGG has 60k Polish users — these are the exact target demographic
- No predecessor built this. It's genuinely new.

### Consequences
- Dependency on BGG API availability and rate limits
- Need graceful degradation if BGG is down
- Users without BGG accounts need a manual game-add option
- Must cache collection data — don't hit BGG API on every page load

---

## Decision 5: Start with two session types, not five

### Context
Five session types identified in research (open table, scheduled, campaign, tournament, teaching). Building all five for MVP is over-engineering. MyEventeo had one generic type. The right answer is in between.

### Decision
MVP ships with two session types: Open Table and Scheduled Session.

### Rationale
- Open Table ("I'm at Kawadzieścia tonight, come play") is the lowest-friction entry point — mirrors the casual FB post
- Scheduled Session ("Need 2 for Brass: Birmingham, Wednesday 7pm") is the core matchmaking use case
- These two cover the majority of the "szukam graczy" forum posts
- Campaign, Tournament, and Teaching are Phase 2 — they require more complex data models and UX
- Shipping fewer types well is better than shipping five types poorly

### Consequences
- RPG campaign groups and tournament organizers are not served in MVP
- Must design the data model to accommodate future session types without breaking changes
- Session type should be an enum field, not a boolean

---

## Decision 6: No login required to browse

### Context
Every predecessor required account creation before showing any value. Boardly required install + login. MyEventeo shows events publicly but requires login to see details. This creates friction that kills casual visitors.

### Decision
The map, all events, venue profiles, and game details are publicly visible without any login. Login is required only to: create a session, join a session, link a BGG account.

### Rationale
- A visitor from a Facebook group post should land on the map and immediately see activity
- SEO requires public content — Google can't index login-gated pages
- Reduces the "is this worth creating an account for?" barrier
- Mirrors how BGG works — browse freely, login to contribute

### Consequences
- Public event data must not include private addresses (use approximate location or venue name only)
- Session creator's exact identity can be partially hidden until login (show first name + reputation score)
- Need rate limiting on public endpoints to prevent scraping

---

## Decision 7: Pre-seed the map with public venue data

### Context
Cold start killed every predecessor. An empty map is worse than no map. gramywgry.pl has a directory of hundreds of venues across Poland. Board game cafes post their regular events publicly on Facebook pages and websites.

### Decision
Before launch, manually populate the map with 50-100 venues across major Polish cities using publicly available data. Regular game nights at known venues appear as recurring events.

### Rationale
- The map looks alive on day one without a single user sign-up
- Venues benefit from free visibility — no objection expected
- Data is publicly available (gramywgry.pl directory, Google Maps, venue Facebook pages)
- Creates the "oh, there's a game night near me on Thursday" discovery moment immediately
- Transforms the cold-start problem from "nobody's here" to "places are here, people are joining"

### Consequences
- Manual data entry effort before launch (budget 2-3 evenings)
- Data may go stale if venues change schedules — need a "suggest edit" mechanism
- Must clearly label pre-seeded events vs user-created events
- Some venues may not want to be listed — need a removal request process

---

## Decision 8: Tech stack

### Context
Author is a Senior Frontend Engineer specialising in TypeScript, with preferences for web standards, semantic HTML, vanilla CSS, Astro, and Remix. Values minimal abstraction and Unix philosophy.

### Decision
- **Framework:** React Router v7 (the Remix merger — web standard Request/Response, loaders, actions, progressive enhancement)
- **Backend:** Supabase (open-source — PostgreSQL with PostGIS, auth, real-time subscriptions, edge functions, storage)
- **Map:** MapLibre GL JS via react-map-gl + OpenFreeMap tiles (WebGL vector tiles, free, no API key)
- **Geospatial:** PostGIS extension on Supabase PostgreSQL — native geographic queries for proximity search
- **BGG integration:** Supabase Edge Function (Deno) fetching BGG XML API2, cached in PostgreSQL
- **Package manager:** Bun (fastest installs, already available, zero-cost switch to npm/pnpm if needed)
- **Hosting:** Supabase cloud free tier for backend. Vercel/Cloudflare/Netlify for frontend (free tier sufficient for MVP). Self-host Supabase via Docker if needed later.
- **Auth:** Supabase Auth (magic link email). No custom auth system.
- **Styling:** Tailwind v4 + shadcn/ui (Radix primitives, copy-paste components, no runtime overhead).

### Rationale
- React Router v7 is the daily driver at work (MyAccount MFE) — zero learning curve, maximum productivity
- React Router v7 uses web standard APIs (Request, Response, FormData) — aligns with web standards preference
- Supabase is "just Postgres" — the SQL you write works anywhere, no proprietary query language, no vendor lock-in
- PostGIS is the killer feature: the core query is "find sessions within X km of this point" — this is a native PostgreSQL operation, not an application-level filter
- Supabase Auth handles magic link, session management, and Row Level Security out of the box
- Supabase real-time subscriptions via websockets — map updates when sessions are created/joined
- Supabase Edge Functions (Deno/TypeScript) handle BGG API calls server-side
- Free tier is generous and sufficient for MVP validation
- Open source and self-hostable — same escape hatch as Convex but with standard PostgreSQL underneath
- PostgreSQL knowledge is career-portable — useful regardless of what happens to this project

### Consequences
- Real-time setup is more manual than Convex (subscribe to table changes explicitly) — acceptable trade-off for PostGIS
- Edge Functions use Deno, not Node — minor syntax differences but still TypeScript
- Need to enable PostGIS extension in Supabase dashboard before using geospatial queries
- Supabase client library (@supabase/supabase-js) is well-maintained and TypeScript-first
- Row Level Security (RLS) policies replace application-level auth checks — more secure but requires thinking about access patterns upfront

---

## Decision 9: Monetisation is deferred

### Context
No predecessor found a working business model. BCP (wargaming) uses free-TO + paid-player-subscription. BG Stats uses paid app + expansion IAPs. MyEventeo had EU funding and no revenue. The data licensing angle (selling play insights to publishers) requires scale that doesn't exist yet.

### Decision
MVP is free. No premium tier, no ads, no data licensing. Monetisation decisions are deferred until there's evidence of product-market fit (defined as: 500+ active users, 50+ events per month, organic growth without paid marketing).

### Rationale
- Charging before PMF kills growth in a market where Facebook Groups are free
- Premature monetisation distorts product decisions
- The priority is proving that game-specific features overcome the cold-start problem that killed five predecessors
- If PMF is achieved, multiple monetisation paths exist (venue SaaS, premium player features, anonymised data insights, tournament hosting fees)

### Consequences
- No revenue during MVP phase — this is a side project, not a job
- Hosting costs must stay near zero (Cloudflare free tier, no paid APIs)
- Must avoid features that only make sense with a paid tier (e.g., don't build premium analytics if nobody uses basic features)

---

## Decision 10: Polish-first, English-ready

### Context
All five predecessors were Polish-only. The problem is universal (documented across English forums, Reddit, BGG). But launching in Poland has advantages: known community, existing research, manageable market size for validation.

### Decision
Launch in Polish. Internationalise the data model and UI from day one so English (and other languages) can be added without refactoring.

### Rationale
- Polish community is deeply researched — we know the FB groups, forums, venues, and competitors
- Smaller market = faster validation (don't need 100k users to know if it works)
- Poland has strong board game culture with identifiable venues and communities
- i18n from day one is low effort if done upfront, expensive if retrofitted
- If it works in Poland, expanding to Czech Republic, Germany, or UK is a natural next step

### Consequences
- All UI strings must be externalized from day one (no hardcoded Polish text)
- BGG data is already in English — need to handle bilingual game names
- URL structure should support locale prefixes (/pl/map, /en/map)
- Date/time formatting must be locale-aware

---

## Decision 11: No in-app chat — public comments + external contact bridge

### Context
Boardly built in-app chat. MyEventeo has chat. Nobody used them. Every gaming group already has a preferred communication channel (WhatsApp, Discord, Messenger, Signal, Telegram). Building a worse version of tools people already use is the MyEventeo mistake — solving a solved problem while ignoring unsolved ones.

The actual communication need is narrower than it appears. There are two distinct moments: (1) pre-join questions ("Is this beginner-friendly?" / "Should I bring my own copy?"), and (2) post-join coordination ("Running 10 minutes late" / "I'll bring Concordia instead"). These need different solutions.

### Decision
Two lightweight mechanisms, no chat system:

**Public comments on each session** — visible to everyone, no login required to read (login to post). Handles pre-join questions. Works like a mini forum thread attached to the event. Host can answer publicly, which also helps other potential joiners who have the same question.

**Host's external contact method, revealed after joining** — when creating a session, the host optionally provides a link to their preferred channel (WhatsApp group invite, Discord server, Telegram handle, or email). This link becomes visible only after a player clicks "Join." Actual coordination happens in whatever tool the group already uses.

### Rationale
- Players don't want another messaging app — they want to find the game, then talk where they already talk
- Public comments create visible social proof ("4 comments on this event" signals activity)
- Gating contact info behind "Join" creates a lightweight commitment signal — the host knows someone is genuinely interested, not just browsing
- Building comments is trivial (list of text + user + timestamp). Building chat is a project in itself (real-time sync, read receipts, typing indicators, notifications, moderation, abuse handling)
- This approach means the platform does the *finding and matching*. The *talking* happens where people already talk.

### Consequences
- No real-time messaging means no notification when someone comments (acceptable for MVP — email digest or polling is sufficient)
- Host's contact method could be abused (spam, unsolicited messages) — but this is the same risk as posting in a Facebook group
- If a host doesn't provide a contact method, joiners can only communicate via public comments (which is still functional)
- No private messaging between users — if someone wants to contact another player directly, they do it through the external channel
- Must handle the case where a WhatsApp/Discord link expires — host should be able to update it

---

## Decision 12: Minimal user accounts — three fields to join, enrich later

### Context
Every predecessor required account creation before delivering value. Registration forms with multiple fields, personality quizzes (GameTree), or gamification profiles (MyEventeo) add friction before the user has any reason to care. The platform's value is the map and game picker — accounts exist to enable participation, not as a product in themselves.

### Decision
Account creation requires exactly three fields: **username**, **email**, **city** (selected from a list or map pin, not a typed address). Everything else is optional and added progressively.

### Account data model

**Required (at signup):**
- Username (display name, visible to other users)
- Email (for authentication via magic link, never displayed publicly)
- City/area (for map relevance and proximity matching, city-level only — no street address)

**Optional (profile enrichment, added anytime):**
- BGG username (triggers collection sync)
- Preferred contact method for hosting (WhatsApp/Discord/Telegram link or email — shown to session joiners only)
- Short bio / "about me"
- Preferred game weight range (1-5 BGG scale)
- Preferred player count
- Languages spoken (relevant for multilingual cities or international expansion)

**Derived (from platform usage, not user input):**
- Sessions created / joined count
- Show-up rate (confirmed vs attended — Phase 2)
- Games played (from session history)
- Reputation scores (Phase 2)

### Auth flow
Supabase Auth with magic link via email. User enters email → receives link → clicks → authenticated. No password to remember, no custom auth implementation. Supabase Auth handles session management, token refresh, and user identity. Row Level Security (RLS) policies on PostgreSQL tables enforce access control at the database level.

OAuth via Google can be added as a convenience option but is not required for MVP.

### Rationale
- Three fields = 30 seconds to join. Every additional field loses users.
- City-level location is sufficient for matchmaking and doesn't require GPS permissions or exact addresses
- BGG username is the most valuable optional field — it unlocks the group game picker, which is the core differentiator. Prompting for it after signup ("link your BGG account to unlock game matching") creates a natural progression.
- Magic link auth eliminates password management, password reset flows, and password security concerns. One less thing to build and maintain.
- Contact method is tied to hosting, not to the user globally — different sessions might use different channels

### Consequences
- No password storage or hashing needed — Supabase Auth handles all session management
- Email deliverability matters — magic links that land in spam kill the auth flow. Supabase supports custom SMTP providers for production (Resend, Postmark, or similar).
- Username uniqueness must be enforced
- City list needs to be comprehensive for Poland (all cities, not just major ones — remember, small-town players are the most underserved)
- No social login means no profile photo from Google/Facebook — users can add one manually or use a generated avatar
---

## Summary: MVP Scope

### Ships in MVP
1. Map with venue pins and session pins (Leaflet + OSM)
2. Pre-seeded venue data (~50-100 Polish venues from gramywgry.pl)
3. BGG account linking with collection sync
4. Group game picker (merge collections, filter by player count + weight)
5. Two session types: Open Table + Scheduled Session
6. Public browsing without login
7. Basic player profiles with BGG link
8. Game-specific event creation (BGG game search, player count, weight display)
9. Public comments on sessions (pre-join questions)
10. Host contact method revealed on join (WhatsApp/Discord/Telegram/email bridge)
11. Minimal account creation (username + email + city, magic link auth)

### Does NOT ship in MVP
- Native mobile app
- Push notifications
- Campaign/tournament/teaching session types
- Venue booking toolkit
- In-app chat, direct messaging, or real-time communication
- Password-based authentication
- Player reputation system
- ELO/league scoring
- Paid features or premium tier
- Data analytics dashboard

### Success Criteria for MVP
- 100+ BGG accounts linked within first month
- 20+ user-created sessions within first month
- Organic sharing (users posting map links in FB groups/forums without being asked)
- At least one venue owner reaching out to ask about the platform
- Group game picker used at least 50 times

---

## Related Documents
- [Market Research](./tabletop-matchmaking-market-research.md)
- [Game-Specific Features Research](./game-specific-features-research.md)

---

*"If we won't try doing our best we will never know." — S.D., 2026-03-28*
