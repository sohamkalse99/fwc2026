import { ROUND_ORDER } from "./types";
import type { Knockout, Match, Round, SimPick, StandingRow, Team, Tournament } from "./types";

export function findStandingRow(tournament: Tournament, teamId: number): StandingRow | undefined {
  for (const group of tournament.groups) {
    const row = group.rows.find((r) => r.team.id === teamId);
    if (row) return row;
  }
  return undefined;
}

const NEXT_ROUND: Partial<Record<Round, Round>> = {
  R32: "R16",
  R16: "QF",
  QF: "SF",
  SF: "FINAL",
};

export function nextSlot(round: Round, slot: number): { round: Round; slot: number; isHome: boolean } | null {
  const next = NEXT_ROUND[round];
  if (!next) return null;
  return { round: next, slot: Math.floor(slot / 2), isHome: slot % 2 === 0 };
}

function winnerOf(match: Match, picks: Map<number, SimPick>): Team | null {
  if (match.score) {
    return match.home?.id === match.score.winnerId ? match.home : match.away;
  }
  const pick = picks.get(match.id);
  if (!pick) return null;
  return pick.winnerId === match.home?.id ? match.home : match.away;
}

// Returns a new Knockout with `picks` overlaid: winners of picked/finished matches
// propagate into the empty slots of the following round. Server data (`tournament`)
// is never mutated.
export function applyPicks(tournament: Tournament, picks: Map<number, SimPick>): Knockout {
  const knockout: Knockout = {
    R32: tournament.knockout.R32.map((m) => ({ ...m })),
    R16: tournament.knockout.R16.map((m) => ({ ...m })),
    QF: tournament.knockout.QF.map((m) => ({ ...m })),
    SF: tournament.knockout.SF.map((m) => ({ ...m })),
    THIRD: tournament.knockout.THIRD.map((m) => ({ ...m })),
    FINAL: tournament.knockout.FINAL.map((m) => ({ ...m })),
  };

  for (const round of ROUND_ORDER) {
    for (const match of knockout[round]) {
      const winner = winnerOf(match, picks);
      if (!winner) continue;
      if (round === "SF") {
        const loser = winner.id === match.home?.id ? match.away : match.home;
        const third = knockout.THIRD[0];
        if (third && loser) {
          if (match.slot === 0 && !third.home) third.home = loser;
          if (match.slot === 1 && !third.away) third.away = loser;
        }
      }
      const dest = nextSlot(round, match.slot);
      if (!dest) continue;
      const nextMatch = knockout[dest.round][dest.slot];
      if (!nextMatch) continue;
      if (dest.isHome && !nextMatch.home) nextMatch.home = winner;
      if (!dest.isHome && !nextMatch.away) nextMatch.away = winner;
    }
  }

  return knockout;
}

// Matches with both slots filled but no result and no pick yet, in round order.
export function remainingMatches(knockout: Knockout, picks: Map<number, SimPick>): Match[] {
  const out: Match[] = [];
  for (const round of ROUND_ORDER) {
    for (const match of knockout[round]) {
      if (match.score || picks.has(match.id)) continue;
      if (match.home && match.away) out.push(match);
    }
  }
  return out;
}
