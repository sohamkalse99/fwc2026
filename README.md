# World Cup Arena

FIFA World Cup 2026 bracket, live group standings, and simulated odds — modeled on
[marcharena.com](https://www.marcharena.com/).

## Setup

```bash
npm install
cp .env.local.example .env.local
```

Fill in `.env.local`:

- `FOOTBALL_DATA_TOKEN` — free API key from [football-data.org](https://www.football-data.org/client/register).
- `GEMINI_API_KEY` — API key from [Google AI Studio](https://aistudio.google.com/apikey).

```bash
npm run dev
```

Note: `/`, `/groups`, and `/leaderboard` fetch live data and are prerendered with ISR
(`revalidate`), so `npm run build` needs both env vars set — on Vercel, set them as
project environment variables before the first deploy.

## How it works

- **Bracket** (`/`) — real results from football-data.org, plus a "Simulate remaining
  games" button that has Gemini pick each undecided match with a one-line reason,
  streamed live onto the bracket.
- **Groups** (`/groups`) — the 12 group tables.
- **Leaderboard** (`/leaderboard`) — championship/final/semifinal/quarterfinal odds
  from 10,000 Elo-based Monte-Carlo simulations (no LLM calls).
- **About** (`/about`) — methodology and data source credit.

See `PLAN.md` for the full implementation plan.

## Deploy

```bash
vercel
```

Set `FOOTBALL_DATA_TOKEN` and `GEMINI_API_KEY` in the Vercel project's environment
variables.
