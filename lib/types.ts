export interface Team {
  id: number;
  name: string;
  tla: string;
  crest: string;
  elo: number;
}

export interface StandingRow {
  team: Team;
  played: number;
  won: number;
  draw: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  position: number;
}

export interface Group {
  name: string;
  rows: StandingRow[];
}

export type Round = "R32" | "R16" | "QF" | "SF" | "THIRD" | "FINAL";

export const ROUND_ORDER: Round[] = ["R32", "R16", "QF", "SF", "THIRD", "FINAL"];

export const ROUND_LABEL: Record<Round, string> = {
  R32: "Round of 32",
  R16: "Round of 16",
  QF: "Quarterfinals",
  SF: "Semifinals",
  THIRD: "3rd Place",
  FINAL: "Final",
};

export interface MatchScore {
  home: number;
  away: number;
  winnerId: number;
}

export interface Match {
  id: number;
  round: Round;
  slot: number;
  home: Team | null;
  away: Team | null;
  status: "FINISHED" | "LIVE" | "SCHEDULED";
  score: MatchScore | null;
  kickoff: string;
}

export type Knockout = Record<Round, Match[]>;

export interface Tournament {
  groups: Group[];
  knockout: Knockout;
  fetchedAt: string;
}

export interface SimPick {
  matchId: number;
  winnerId: number;
  winnerName: string;
  reasoning: string;
}
