import { applyPicks, remainingMatches } from "@/lib/bracket";
import { getTournament } from "@/lib/football-data";
import { aiPick } from "@/lib/ai-pick";
import { ROUND_ORDER } from "@/lib/types";
import type { SimPick } from "@/lib/types";

export const maxDuration = 60;

const CONCURRENCY = 4;

export async function POST() {
  const tournament = await getTournament();

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (line: unknown) => controller.enqueue(encoder.encode(JSON.stringify(line) + "\n"));

      const picks = new Map<number, SimPick>();

      for (const round of ROUND_ORDER) {
        // Slots for this round only fill in once every prior round is resolved,
        // so recompute right before picking it.
        const knockout = applyPicks(tournament, picks);
        const pending = remainingMatches(knockout, picks).filter((m) => m.round === round);

        for (let i = 0; i < pending.length; i += CONCURRENCY) {
          const chunk = pending.slice(i, i + CONCURRENCY);
          const results = await Promise.all(
            chunk.map((match) => aiPick(match.home!, match.away!, match.round, tournament).then((result) => ({ match, result })))
          );
          for (const { match, result } of results) {
            const pick: SimPick = {
              matchId: match.id,
              winnerId: result.winnerId,
              winnerName: result.winnerName,
              reasoning: result.reasoning,
            };
            picks.set(match.id, pick);
            send({ matchId: pick.matchId, round: match.round, winnerId: pick.winnerId, winnerName: pick.winnerName, reasoning: pick.reasoning });
          }
        }
      }

      send({ done: true });
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-store",
    },
  });
}
