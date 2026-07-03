import { applyPicks, nextSlot } from "./bracket";
import { winProb } from "./elo";
import { ROUND_ORDER } from "./types";
import type { Round, SimPick, Team, Tournament } from "./types";

export interface OddsRow {
  team: Team;
  qf: number;
  sf: number;
  final: number;
  champion: number;
}

// Knockout draws go to a penalty shootout, close to a coin flip regardless of Elo
// gap. Damp the win probability toward 0.5 to reflect that.
function matchProb(a: Team, b: Team): number {
  const p = winProb(a.elo, b.elo);
  return 0.5 + (p - 0.5) * 0.9;
}

export function monteCarloOdds(tournament: Tournament, n = 10_000): OddsRow[] {
  const teams = new Map<number, Team>();
  for (const group of tournament.groups) {
    for (const row of group.rows) teams.set(row.team.id, row.team);
  }
  for (const round of ROUND_ORDER) {
    for (const match of tournament.knockout[round]) {
      if (match.home) teams.set(match.home.id, match.home);
      if (match.away) teams.set(match.away.id, match.away);
    }
  }

  const reached: Record<"qf" | "sf" | "final" | "champion", Map<number, number>> = {
    qf: new Map(),
    sf: new Map(),
    final: new Map(),
    champion: new Map(),
  };
  for (let i = 0; i < n; i++) {
    const picks = new Map<number, SimPick>();
    const knockout = applyPicks(tournament, picks);

    for (const round of ROUND_ORDER) {
      for (const match of knockout[round]) {
        if (match.score || !match.home || !match.away) continue;
        const p = matchProb(match.home, match.away);
        const winner = Math.random() < p ? match.home : match.away;
        picks.set(match.id, {
          matchId: match.id,
          winnerId: winner.id,
          winnerName: winner.name,
          reasoning: "",
        });
        const dest = nextSlot(round, match.slot);
        if (dest) {
          const nextMatch = knockout[dest.round][dest.slot];
          if (dest.isHome) nextMatch.home = winner;
          else nextMatch.away = winner;
        }
        markReached(round, winner.id, reached);
      }
    }
  }

  const rows: OddsRow[] = Array.from(teams.values()).map((team) => ({
    team,
    qf: (reached.qf.get(team.id) ?? 0) / n,
    sf: (reached.sf.get(team.id) ?? 0) / n,
    final: (reached.final.get(team.id) ?? 0) / n,
    champion: (reached.champion.get(team.id) ?? 0) / n,
  }));

  return rows.sort((a, b) => b.champion - a.champion);
}

function markReached(
  round: Round,
  teamId: number,
  reached: Record<"qf" | "sf" | "final" | "champion", Map<number, number>>
) {
  if (round === "R16") bump(reached.qf, teamId);
  if (round === "QF") bump(reached.sf, teamId);
  if (round === "SF") bump(reached.final, teamId);
  if (round === "FINAL") bump(reached.champion, teamId);
}

function bump(bucket: Map<number, number>, teamId: number) {
  bucket.set(teamId, (bucket.get(teamId) ?? 0) + 1);
}
