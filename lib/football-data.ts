import { ELO } from "./elo";
import type {
  Group,
  Knockout,
  Match,
  MatchScore,
  Round,
  StandingRow,
  Team,
  Tournament,
} from "./types";

const BASE = "https://api.football-data.org/v4";

async function fd<T>(path: string): Promise<T> {
  const token = process.env.FOOTBALL_DATA_TOKEN;
  if (!token) throw new Error("FOOTBALL_DATA_TOKEN is not set");
  const res = await fetch(`${BASE}${path}`, {
    headers: { "X-Auth-Token": token },
    next: { revalidate: 120 },
  });
  if (!res.ok) {
    throw new Error(`football-data ${path} -> ${res.status}`);
  }
  return res.json();
}

function toTeam(t: { id: number; name: string; tla: string; crest: string }): Team {
  return {
    id: t.id,
    name: t.name,
    tla: t.tla,
    crest: t.crest,
    elo: ELO[t.tla] ?? 1500,
  };
}

// football-data's stage enum for a 48-team World Cup isn't fixed yet at time of
// writing; match loosely so an unexpected exact string still buckets correctly.
function mapStage(stage: string): Round | null {
  const s = stage.toUpperCase();
  if (s.includes("32")) return "R32";
  if (s.includes("16")) return "R16";
  if (s.includes("QUARTER")) return "QF";
  if (s.includes("SEMI")) return "SF";
  if (s.includes("THIRD")) return "THIRD";
  if (s.includes("FINAL")) return "FINAL";
  return null;
}

interface FdTeamRef {
  id: number | null;
  name: string | null;
  tla: string | null;
  crest: string | null;
}

interface FdMatch {
  id: number;
  stage: string;
  status: string;
  utcDate: string;
  homeTeam: FdTeamRef;
  awayTeam: FdTeamRef;
  score: {
    winner: "HOME_TEAM" | "AWAY_TEAM" | "DRAW" | null;
    fullTime: { home: number | null; away: number | null };
    penalties?: { home: number | null; away: number | null };
  };
}

function toTeamOrNull(t: FdTeamRef): Team | null {
  if (t.id == null || !t.name || !t.tla || !t.crest) return null;
  return toTeam({ id: t.id, name: t.name, tla: t.tla, crest: t.crest });
}

function toStatus(status: string): Match["status"] {
  if (status === "FINISHED") return "FINISHED";
  if (status === "IN_PLAY" || status === "PAUSED") return "LIVE";
  return "SCHEDULED";
}

function toScore(m: FdMatch): MatchScore | null {
  if (m.status !== "FINISHED") return null;
  const home = m.score.fullTime.home ?? 0;
  const away = m.score.fullTime.away ?? 0;
  let winnerId: number | undefined;
  if (m.score.winner === "HOME_TEAM") winnerId = m.homeTeam.id ?? undefined;
  else if (m.score.winner === "AWAY_TEAM") winnerId = m.awayTeam.id ?? undefined;
  else if (m.score.winner === "DRAW" && m.score.penalties) {
    const hp = m.score.penalties.home ?? 0;
    const ap = m.score.penalties.away ?? 0;
    winnerId = hp > ap ? m.homeTeam.id ?? undefined : m.awayTeam.id ?? undefined;
  }
  if (winnerId == null) return null;
  return { home, away, winnerId };
}

function emptyKnockout(): Knockout {
  return { R32: [], R16: [], QF: [], SF: [], THIRD: [], FINAL: [] };
}

function buildKnockout(matches: FdMatch[]): Knockout {
  const knockout = emptyKnockout();
  const byRound = new Map<Round, FdMatch[]>();
  for (const m of matches) {
    const round = mapStage(m.stage);
    if (!round) continue;
    if (!byRound.has(round)) byRound.set(round, []);
    byRound.get(round)!.push(m);
  }
  for (const [round, list] of byRound) {
    list.sort((a, b) => a.id - b.id);
    knockout[round] = list.map((m, slot) => ({
      id: m.id,
      round,
      slot,
      home: toTeamOrNull(m.homeTeam),
      away: toTeamOrNull(m.awayTeam),
      status: toStatus(m.status),
      score: toScore(m),
      kickoff: m.utcDate,
    }));
  }
  return knockout;
}

// Slots are assigned by match-id order, but the API's fixture ids don't always sort
// into bracket geometry (winner of slot s -> next round slot floor(s/2)). Where the
// next round already names a team, anchor that team's feeder match to the matching
// slot; matches with no anchor keep their id order in the remaining slots.
function alignSlots(knockout: Knockout): void {
  const pairs: [Round, Round][] = [["R32", "R16"], ["R16", "QF"], ["QF", "SF"], ["SF", "FINAL"]];
  for (const [round, nextRound] of pairs) {
    const matches = knockout[round];
    const nextMatches = knockout[nextRound];
    if (!matches.length || !nextMatches.length) continue;

    const seatOf = new Map<number, number>();
    for (const nm of nextMatches) {
      if (nm.home) seatOf.set(nm.home.id, nm.slot * 2);
      if (nm.away) seatOf.set(nm.away.id, nm.slot * 2 + 1);
    }

    const assigned: (Match | undefined)[] = new Array(matches.length);
    const unplaced: Match[] = [];
    for (const m of matches) {
      const seat = (m.home && seatOf.get(m.home.id)) ?? (m.away && seatOf.get(m.away.id));
      if (typeof seat === "number" && seat < assigned.length && !assigned[seat]) assigned[seat] = m;
      else unplaced.push(m);
    }
    let next = 0;
    for (const m of unplaced) {
      while (assigned[next]) next++;
      assigned[next] = m;
    }
    knockout[round] = assigned.map((m, slot) => ({ ...m!, slot }));
  }
}

// If a round is fully decided but the next round's slots weren't filled in by the
// API yet, propagate winners forward ourselves.
function fillFromResults(knockout: Knockout): void {
  const order: Round[] = ["R32", "R16", "QF", "SF"];
  const next: Partial<Record<Round, Round>> = { R32: "R16", R16: "QF", QF: "SF", SF: "FINAL" };
  for (const round of order) {
    const nextRound = next[round];
    if (!nextRound) continue;
    const matches = knockout[round];
    const nextMatches = knockout[nextRound];
    if (!nextMatches.length) continue;
    for (const m of matches) {
      if (!m.score) continue;
      const winner = m.home?.id === m.score.winnerId ? m.home : m.away;
      if (!winner) continue;
      if (round === "SF") {
        const loser = winner.id === m.home?.id ? m.away : m.home;
        const third = knockout.THIRD[0];
        if (third && loser) {
          if (m.slot === 0 && !third.home) third.home = loser;
          if (m.slot === 1 && !third.away) third.away = loser;
        }
      }
      const nextMatch = nextMatches[Math.floor(m.slot / 2)];
      if (!nextMatch) continue;
      const isHome = m.slot % 2 === 0;
      if (isHome && !nextMatch.home) nextMatch.home = winner;
      if (!isHome && !nextMatch.away) nextMatch.away = winner;
    }
  }
}

interface FdStandingsResponse {
  standings: {
    group: string;
    table: {
      position: number;
      team: { id: number; name: string; tla: string; crest: string };
      playedGames: number;
      won: number;
      draw: number;
      lost: number;
      goalsFor: number;
      goalsAgainst: number;
      goalDifference: number;
      points: number;
    }[];
  }[];
}

function toGroups(res: FdStandingsResponse): Group[] {
  return res.standings
    .filter((s) => /^GROUP[_ ]/i.test(s.group ?? ""))
    .map((s) => {
      const name = s.group.replace(/^GROUP[_ ]/i, "");
      const rows: StandingRow[] = s.table.map((row) => ({
        team: toTeam(row.team),
        played: row.playedGames,
        won: row.won,
        draw: row.draw,
        lost: row.lost,
        gf: row.goalsFor,
        ga: row.goalsAgainst,
        gd: row.goalDifference,
        points: row.points,
        position: row.position,
      }));
      return { name, rows };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

interface FdMatchesResponse {
  matches: FdMatch[];
}

export async function getTournament(): Promise<Tournament> {
  const [standingsRes, matchesRes] = await Promise.all([
    fd<FdStandingsResponse>("/competitions/WC/standings"),
    fd<FdMatchesResponse>(
      "/competitions/WC/matches?stage=LAST_32,LAST_16,QUARTER_FINALS,SEMI_FINALS,THIRD_PLACE,FINAL"
    ),
  ]);

  const groups = toGroups(standingsRes);
  const knockout = buildKnockout(matchesRes.matches);
  alignSlots(knockout);
  fillFromResults(knockout);

  return { groups, knockout, fetchedAt: new Date().toISOString() };
}
