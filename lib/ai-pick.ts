import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateObject } from "ai";
import { z } from "zod";
import { findStandingRow } from "./bracket";
import type { Round, Team, Tournament } from "./types";
import { ROUND_LABEL } from "./types";

const google = createGoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });

const PickSchema = z.object({
  winner: z.string().describe("Exact name of the winning team"),
  reasoning: z.string().describe("One punchy sentence explaining the pick"),
});

function groupLine(tournament: Tournament, teamId: number): string {
  const row = findStandingRow(tournament, teamId);
  if (!row) return "no group-stage record available";
  return `${row.won}-${row.draw}-${row.lost}, GF ${row.gf} GA ${row.ga}`;
}

function fallback(home: Team, away: Team): { winnerId: number; winnerName: string; reasoning: string } {
  const favorite = home.elo >= away.elo ? home : away;
  return { winnerId: favorite.id, winnerName: favorite.name, reasoning: "(Elo fallback)" };
}

export async function aiPick(
  home: Team,
  away: Team,
  round: Round,
  tournament: Tournament
): Promise<{ winnerId: number; winnerName: string; reasoning: string }> {
  const prompt = `${ROUND_LABEL[round]} of the FIFA World Cup 2026.
${home.name} (Elo ${home.elo}, group stage ${groupLine(tournament, home.id)}) vs
${away.name} (Elo ${away.elo}, group stage ${groupLine(tournament, away.id)}).
Pick the winner of this knockout match (no draws — it goes to penalties if needed).
Upsets happen in football — don't just pick the higher-rated team every time.
Give one punchy sentence of reasoning.`;

  try {
    const { object } = await generateObject({
      model: google("gemini-2.5-flash"),
      schema: PickSchema,
      prompt,
    });
    const winnerName = object.winner.trim().toLowerCase();
    if (winnerName.includes(home.name.toLowerCase()) || home.name.toLowerCase().includes(winnerName)) {
      return { winnerId: home.id, winnerName: home.name, reasoning: object.reasoning };
    }
    if (winnerName.includes(away.name.toLowerCase()) || away.name.toLowerCase().includes(winnerName)) {
      return { winnerId: away.id, winnerName: away.name, reasoning: object.reasoning };
    }
    return fallback(home, away);
  } catch {
    return fallback(home, away);
  }
}
