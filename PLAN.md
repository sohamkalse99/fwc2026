# World Cup Arena — FIFA World Cup 2026 bracket & simulation site

## Context

Modeled on marcharena.com (leerob/march-arena) but for FIFA World Cup 2026, mid-tournament as of 2026-07-03 (group stage done, R32 finishing, R16 starts July 4). Shows real results so far, simulates the rest.

Project directory: `/Users/skalse/Desktop/fwc2026`.

## Confirmed decisions

- Stack: Next.js (App Router) + Tailwind + TypeScript, deployed to Vercel.
- Pages: Bracket (home, matchup side panel), Leaderboard, Group standings, About.
- Data: football-data.org free tier (competition `WC`, `X-Auth-Token`, 10 req/min). Env `FOOTBALL_DATA_TOKEN`.
- AI: Hybrid — interactive bracket sim uses **Gemini API** (per-game pick + reasoning, streamed); leaderboard odds from **Elo Monte-Carlo** (10k sims, no LLM). Env `GEMINI_API_KEY` via `@ai-sdk/google`.
- No database — leaderboard computed on demand + cached via Next revalidation.
- Flags: flagcdn.com with FIFA-trigram→ISO map; football-data.org crest URLs as fallback.
- Team strength: static Elo snapshot checked in as TS data.

## Implementation plan

Target ~24 source files. Runtime deps beyond Next scaffold: `ai`, `@ai-sdk/google`, `zod`.

### 1. Data layer

**`lib/types.ts`**:
- `Team { id, name, tla, crest, elo }`
- `Group { name, rows: StandingRow[] }`, `StandingRow { team, played, won, draw, lost, gf, ga, gd, points, position }`
- `Round = 'R32' | 'R16' | 'QF' | 'SF' | 'THIRD' | 'FINAL'`
- `Match { id, round, slot, home: Team|null, away: Team|null, status: 'FINISHED'|'LIVE'|'SCHEDULED', score: {home, away, winnerId}|null, kickoff }`
- `Tournament { groups: Group[], knockout: Record<Round, Match[]>, fetchedAt }`
- `SimPick { matchId, winnerId, winnerName, reasoning }`

Bracket is slot-addressed: winner of `round[r][slot]` feeds `home` (even slot) or `away` (odd slot) of `nextRound[floor(slot/2)]`.

**`lib/football-data.ts`** (server-only) — `getTournament()`: 2 parallel fetches (`X-Auth-Token`, `next:{revalidate:120}`) — standings + knockout matches (`stage=LAST_32,LAST_16,QUARTER_FINALS,SEMI_FINALS,THIRD_PLACE,FINAL`). Map stage→Round; slot = index sorted by match id; null homeTeam.id → home:null; winnerId from score.winner/penalties; join Elo by TLA (default 1500). `fillFromResults()` guard.

**`lib/elo.ts`** — static 48-team Elo snapshot + `winProb()`.

**`lib/flags.ts`** — FIFA-trigram→ISO map + `flagUrl()`.

### 2. Bracket UI

- `components/bracket/BracketGrid.tsx` — 7-column converging grid, h-scroll, no SVG rails (v1 simplicity cut).
- `components/bracket/MatchCard.tsx`, `TeamRow.tsx`.
- `components/bracket/BracketClient.tsx` — picks overlay via `lib/bracket.ts` (`applyPicks`, `nextSlot`, `remainingMatches`).
- `components/MatchupPanel.tsx` — Elo win-prob bar, group records, AI reasoning.
- `app/groups/page.tsx` + `GroupTable.tsx`.

### 3. Elo Monte-Carlo leaderboard

`lib/simulate-odds.ts` — `monteCarloOdds(t, n=10000)`, penalty damping `p' = 0.5+(p-0.5)*0.9`. `app/leaderboard/page.tsx` server component, `revalidate=300`.

### 4. Gemini streaming simulation

`lib/ai-pick.ts` — `generateObject` + `@ai-sdk/google` (`gemini-2.5-flash`), zod schema, Elo-favorite fallback on error/mismatch. `app/api/simulate/route.ts` — NDJSON stream, chunks of 4, `maxDuration=60`. `hooks/useSimulation.ts` + `components/SimulationControls.tsx`.

### 5. Build order

1. Scaffold + deps.
2. Pure data/logic: types, elo, flags, football-data, bracket, simulate-odds.
3. AI path: ai-pick, api/simulate route.
4. UI bottom-up: layout, Nav, TeamRow, MatchCard, BracketGrid, MatchupPanel, useSimulation, SimulationControls, BracketClient.
5. Pages: page.tsx, groups, leaderboard, about.
6. .env.local.example, README.

## Verification

- V1: curl football-data.org standings + matches?stage=LAST_32 with token — confirm 12 groups, exact R32 stage string.
- V2: sanity-check winProb/Monte-Carlo logic.
- V3: confirm slot ordering matches real bracket pairings.
- V4: aiPick structured output + fallback on bad key.
- V5: curl streaming route, NDJSON arrives incrementally.
- V6: browser check all pages + mobile h-scroll.
- V7: cache dedupes rapid reloads.
- V8: Vercel deploy with env vars.
