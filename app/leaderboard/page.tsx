import { LeaderboardTable } from "@/components/LeaderboardTable";
import { getTournament } from "@/lib/football-data";
import { monteCarloOdds } from "@/lib/simulate-odds";

export const revalidate = 300;

export default async function LeaderboardPage() {
  const tournament = await getTournament();
  const rows = monteCarloOdds(tournament);
  return (
    <div>
      <h1 className="mb-1 text-lg font-semibold">Tournament Leaderboard</h1>
      <p className="mb-4 text-sm text-black/50 dark:text-white/50">
        Odds from 10,000 Elo-based Monte-Carlo simulations of the remaining bracket.
      </p>
      <LeaderboardTable rows={rows} />
    </div>
  );
}
