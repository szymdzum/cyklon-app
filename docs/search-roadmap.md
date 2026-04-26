# Search Roadmap

**Status:** Ideas / planning
**Date:** 2026-04-26
**Context:** PR2 shipped a glass-nav SearchBar that searches cities, districts, and venues. The product direction is for search to be the primary navigation tool — the way users find events, venues, and people. This doc captures candidate enhancements, ranked roughly by user value × implementation cost.

---

## 1. Expand the index

What's missing from the result set today.

### 1a. Events

Search by event title and by game name. Currently you can find a venue but not an event by name.

- Title match: `Brass` → events with "Brass" in the title.
- Game match: `Catan` → events whose `games[]` JSONB array contains a game with that name.
- Result row: title · host · date/time · venue.
- Picking an event: `flyTo` + open the event side panel (mirror the venue search pattern).

**SQL:** add `events_title_trgm_idx` (GIN trigram on `title`); for game name search, expand `games` JSONB and either index `games[].name` directly (GIN on `(games -> 'name')`) or denormalize into an `event_games` join table.

**Cost:** medium. New RPC, new `api/search-events` route, expanded `SearchResult` union, panel wiring.
**Value:** high. The biggest "I can't find what I'm looking for" gap.

### 1b. Hosts

`@username` lookup → events that user is hosting.

- Trigger on a leading `@` in the query, OR include hosts as a fourth group when the query matches a profile username.
- Result row: avatar · username · "N upcoming events".
- Picking a host: route to a `/u/:username` page (doesn't exist yet) **or** filter the map to that host's events via URL state.

**Cost:** low (data side) but depends on whether profile pages exist.
**Value:** medium. Pairs well with the social/community direction.

---

## 2. Forgiving matching (Polish-specific)

### 2a. Diacritic-insensitive search

`mokotow` should match "Mokotów". `katowice` should match "Katowice". Polish users on non-PL keyboards routinely skip diacritics.

**Implementation:** Postgres `unaccent` extension. Either:
- Generated column `name_unaccented TEXT GENERATED ALWAYS AS (unaccent(name)) STORED`, indexed with trigrams, OR
- Functional GIN index: `CREATE INDEX … ON venues USING gin (unaccent(name) gin_trgm_ops)` — and rewrite the query to `unaccent(name) ILIKE unaccent($1)`.

For Photon (cities/districts), this happens server-side at Photon — they handle diacritics natively. So this is mostly a venue/event concern.

**Cost:** small migration + RPC update.
**Value:** high. Polish-specific UX win that "just works" once shipped.

### 2b. Highlight matched substring

In each result row, bold the matching characters of `result.label`. Diacritic-insensitive: still highlight "Mokotów" when the query was `mokotow`.

**Cost:** small client-only change.
**Value:** medium. Cheap polish that makes results feel responsive.

---

## 3. Make the dropdown useful before typing

Empty input + focused = currently nothing. Turn this into a discovery surface.

### 3a. Recent picks

Last 5 picked results in `localStorage`, shown when input is empty + focused. Mirrors browser autocomplete.

**Cost:** trivial.
**Value:** medium-high. Fastest way to revisit a search.

### 3b. Suggestions

Curated rows when empty:
- "Wydarzenia dziś w pobliżu" (today's events near saved city)
- "Ten weekend"
- "Najbliższe lokale"

Each is a pre-baked filter that fills the input with a slash-command (see §4) when picked, then runs.

**Cost:** medium — needs the saved-city + a couple of RPC variants. Can reuse `get_nearby_events`.
**Value:** high. Converts a blank input from "do nothing" into "show me what's happening".

---

## 4. Slash-command filters

Power-user model. Filters live inside the input, parsed out before the query is sent.

```
Brass /weekend /4p              → events with "Brass" + this weekend + 4 players
/cafe Warszawa                  → cafe venues in Warszawa
@kumak /today                   → events by kumak today
/near                           → use current GPS as center
```

Filter vocabulary:
- Venue type: `/cafe`, `/store`, `/pub`, `/library`, `/club`
- Date: `/today`, `/tomorrow`, `/weekend`, `/04-30`
- Players: `/4p`, `/2-6` (range)
- Location: `/near`, `near:warszawa`
- Status: `/open` (has free slots), `/full`

**UX detail:** show the parsed filters as removable chips above the input; the rest of the text is the free-text query.

**Cost:** medium. Parser is small; the work is wiring each filter to the right query (date range filter on events, etc.).
**Value:** very high — this is what makes search feel like a *tool* rather than a lookup. Multiplies the value of every other entry in this doc.

**Sequencing:** hold until §1 (events index) is in. Filters compose with the index; without the index they have nothing to filter.

---

## 5. Shareable state via URL

Picking a result writes `?q=mokot&center=52.214,21.034&zoom=12` to the URL. On mount, parse and seed the map.

PR2 marked this nice-to-have. With search now central, it's the difference between "I'll send you a link" and "I'll send you a screenshot of what I'm looking at" — the former is a real product superpower in FB-group / Discord workflows.

**Cost:** small. One useEffect on mount, one writer in `pick()`.
**Value:** high once events are indexed. A URL like `/?q=Brass&filter=weekend` is *the* artifact you paste in a Discord channel.

---

## 6. Geo awareness

### 6a. Bias by saved city

If the user has a saved city, weight results within ~50km higher. Photon supports `lat`/`lon` for proximity bias; venue/event ilike can `ORDER BY ST_Distance(location, saved_point)`.

**Cost:** small (extend RPCs).
**Value:** medium-high. The first time a Warsaw user types "K" and gets Kraków instead of "Klub Planszówek na Mokotowie", they'll feel it.

### 6b. "Near me" command

`/near` filter that uses `navigator.geolocation` (already wired via `useGeolocation`).

Covered under §4 but worth flagging as a low-cost win on its own.

---

## Recommended next PR

**Search v2: events + diacritic-insensitive + recent picks.**

- Largest UX gap closed in one PR (§1a + §2a).
- Recent picks (§3a) is a free addition while we're touching the empty state.
- Migration and RPC shape sets up §3b and §4 cleanly.

Hold §4 (slash filters) and §5 (URL sync) for the PR after — they compose with the events index, and shipping them on top of an incomplete index is wasted leverage.

---

## Out of scope (intentional)

- **BoardGameGeek search.** Game lookup against BGG's API is on the product roadmap (`about.planned.bgg`), but that's about importing user collections, not in-line search results. Different surface.
- **Full-text Postgres `tsvector`.** Trigram covers the substring use case; Polish stemming/lemmatization is a heavy migration with marginal value over `ilike + unaccent` at this dataset size.
- **AI-style natural language ("show me cafes open after 6pm in Warsaw").** Cool, expensive, low ROI vs. slash-commands until we have ten thousand venues.
