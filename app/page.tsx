import { BracketClient } from "@/components/bracket/BracketClient";
import { getTournament } from "@/lib/football-data";

export const revalidate = 120;

export default async function BracketPage() {
  const tournament = await getTournament();
  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold">World Cup 2026 Bracket</h1>
      <BracketClient tournament={tournament} />
    </div>
  );
}
