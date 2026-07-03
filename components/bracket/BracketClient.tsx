"use client";

import { useMemo, useState } from "react";
import { BracketGrid } from "./BracketGrid";
import { MatchupPanel } from "../MatchupPanel";
import { SimulationControls } from "../SimulationControls";
import { useSimulation } from "@/hooks/useSimulation";
import { applyPicks, remainingMatches } from "@/lib/bracket";
import type { Tournament } from "@/lib/types";

interface BracketClientProps {
  tournament: Tournament;
}

export function BracketClient({ tournament }: BracketClientProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { picks, status, count, run, reset } = useSimulation();

  const knockout = useMemo(() => applyPicks(tournament, picks), [tournament, picks]);
  const remainingCount = useMemo(() => remainingMatches(tournament.knockout, new Map()).length, [tournament]);

  const selectedMatch = useMemo(() => {
    if (selectedId == null) return null;
    for (const round of Object.keys(knockout) as (keyof typeof knockout)[]) {
      const found = knockout[round].find((m) => m.id === selectedId);
      if (found) return found;
    }
    return null;
  }, [knockout, selectedId]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <SimulationControls
          status={status}
          count={count}
          remainingCount={remainingCount}
          onRun={run}
          onReset={reset}
        />
        <BracketGrid knockout={knockout} picks={picks} selectedId={selectedId} onSelect={setSelectedId} />
      </div>
      <div className="lg:sticky lg:top-4 lg:self-start">
        <MatchupPanel match={selectedMatch} pick={selectedId != null ? picks.get(selectedId) : undefined} tournament={tournament} />
      </div>
    </div>
  );
}
