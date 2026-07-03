import { MatchCard } from "./MatchCard";
import { ROUND_LABEL } from "@/lib/types";
import type { Knockout, Match, SimPick } from "@/lib/types";

interface BracketGridProps {
  knockout: Knockout;
  picks: Map<number, SimPick>;
  selectedId: number | null;
  onSelect: (matchId: number) => void;
}

interface Column {
  label: string;
  matches: Match[];
}

function slice(matches: Match[], from: number, to: number): Match[] {
  return matches.slice(from, to);
}

export function BracketGrid({ knockout, picks, selectedId, onSelect }: BracketGridProps) {
  const columns: Column[] = [
    { label: ROUND_LABEL.R32, matches: slice(knockout.R32, 0, 8) },
    { label: ROUND_LABEL.R16, matches: slice(knockout.R16, 0, 4) },
    { label: ROUND_LABEL.QF, matches: slice(knockout.QF, 0, 2) },
    { label: "Final", matches: [...knockout.SF.slice(0, 1), ...knockout.FINAL, ...knockout.THIRD, ...knockout.SF.slice(1, 2)] },
    { label: ROUND_LABEL.QF, matches: slice(knockout.QF, 2, 4) },
    { label: ROUND_LABEL.R16, matches: slice(knockout.R16, 4, 8) },
    { label: ROUND_LABEL.R32, matches: slice(knockout.R32, 8, 16) },
  ];

  return (
    <div className="overflow-x-auto pb-4">
      <div className="grid min-w-[1100px] grid-cols-7 gap-3">
        {columns.map((col, i) => (
          <div key={i} className="flex flex-col gap-2">
            <div className="text-center text-[11px] font-medium uppercase tracking-wide text-black/40 dark:text-white/40">
              {col.label}
            </div>
            <div className="flex flex-1 flex-col justify-around gap-3">
              {col.matches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  pick={picks.get(match.id)}
                  selected={selectedId === match.id}
                  onSelect={onSelect}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
