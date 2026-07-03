import { findStandingRow } from "@/lib/bracket";
import { flagUrl } from "@/lib/flags";
import { winProb } from "@/lib/elo";
import { ROUND_LABEL } from "@/lib/types";
import type { Match, SimPick, Tournament } from "@/lib/types";

interface MatchupPanelProps {
  match: Match | null;
  pick: SimPick | undefined;
  tournament: Tournament;
}

function recordLine(tournament: Tournament, teamId: number): string {
  const row = findStandingRow(tournament, teamId);
  if (!row) return "No group-stage record";
  return `${row.won}W ${row.draw}D ${row.lost}L · GF ${row.gf} GA ${row.ga}`;
}

export function MatchupPanel({ match, pick, tournament }: MatchupPanelProps) {
  if (!match || !match.home || !match.away) {
    return (
      <div className="rounded-md border border-black/10 p-4 text-sm text-black/50 dark:border-white/10 dark:text-white/50">
        Select a match to see details.
      </div>
    );
  }

  const { home, away } = match;
  const p = winProb(home.elo, away.elo);
  const homePct = Math.round(p * 100);

  return (
    <div className="rounded-md border border-black/10 p-4 dark:border-white/10">
      <div className="mb-3 text-xs font-medium uppercase tracking-wide text-black/40 dark:text-white/40">
        {ROUND_LABEL[match.round]}
      </div>

      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={flagUrl(home.tla, home.crest)} alt="" className="h-3.5 w-5 object-cover" />
          {home.name}
        </span>
        <span className="font-mono text-xs text-black/50 dark:text-white/50">Elo {home.elo}</span>
      </div>
      <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
        <div className="h-full bg-emerald-500" style={{ width: `${homePct}%` }} />
      </div>
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={flagUrl(away.tla, away.crest)} alt="" className="h-3.5 w-5 object-cover" />
          {away.name}
        </span>
        <span className="font-mono text-xs text-black/50 dark:text-white/50">Elo {away.elo}</span>
      </div>

      <div className="mb-3 space-y-1 text-xs text-black/60 dark:text-white/60">
        <div>{home.name}: {recordLine(tournament, home.id)}</div>
        <div>{away.name}: {recordLine(tournament, away.id)}</div>
      </div>

      <div className="text-xs text-black/50 dark:text-white/50">
        Win probability: {home.name} {homePct}% · {away.name} {100 - homePct}%
      </div>

      {pick && (
        <div className="mt-3 rounded bg-emerald-500/10 p-2 text-xs">
          <span className="font-medium">AI pick: {pick.winnerName}.</span> {pick.reasoning}
        </div>
      )}

      {match.score && (
        <div className="mt-3 text-xs text-black/50 dark:text-white/50">
          Final: {match.score.home}–{match.score.away}
        </div>
      )}
    </div>
  );
}
