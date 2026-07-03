import { flagUrl } from "@/lib/flags";
import type { Team } from "@/lib/types";

interface TeamRowProps {
  team: Team | null;
  score?: number;
  isWinner?: boolean;
  isPick?: boolean;
}

export function TeamRow({ team, score, isWinner, isPick }: TeamRowProps) {
  if (!team) {
    return (
      <div className="flex items-center gap-2 px-2 py-1.5 text-xs text-black/40 dark:text-white/40">
        TBD
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-2 px-2 py-1.5 text-sm ${
        isWinner === false ? "opacity-40" : ""
      } ${isPick && isWinner ? "bg-emerald-500/10" : ""}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={flagUrl(team.tla, team.crest)} alt="" className="h-3.5 w-5 shrink-0 object-cover" />
      <span className="truncate">{team.name}</span>
      {score != null && <span className="ml-auto font-mono text-xs">{score}</span>}
      {isPick && isWinner && <span className="ml-auto rounded bg-emerald-500/20 px-1 text-[10px] font-medium">AI</span>}
    </div>
  );
}
