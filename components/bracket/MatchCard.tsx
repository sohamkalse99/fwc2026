import { TeamRow } from "./TeamRow";
import type { Match, SimPick } from "@/lib/types";

interface MatchCardProps {
  match: Match;
  pick?: SimPick;
  selected?: boolean;
  onSelect: (matchId: number) => void;
}

export function MatchCard({ match, pick, selected, onSelect }: MatchCardProps) {
  const winnerId = match.score?.winnerId ?? pick?.winnerId;
  const isDecided = winnerId != null;

  return (
    <button
      type="button"
      onClick={() => onSelect(match.id)}
      disabled={!match.home || !match.away}
      className={`w-full rounded-md border text-left transition-colors ${
        selected ? "border-emerald-500" : "border-black/10 dark:border-white/10"
      } ${match.home && match.away ? "hover:border-black/30 dark:hover:border-white/30" : "opacity-60"}`}
    >
      <TeamRow
        team={match.home}
        score={match.score?.home}
        isWinner={isDecided ? match.home?.id === winnerId : undefined}
        isPick={!match.score && !!pick}
      />
      <div className="border-t border-black/10 dark:border-white/10" />
      <TeamRow
        team={match.away}
        score={match.score?.away}
        isWinner={isDecided ? match.away?.id === winnerId : undefined}
        isPick={!match.score && !!pick}
      />
    </button>
  );
}
