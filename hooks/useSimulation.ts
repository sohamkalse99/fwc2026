"use client";

import { useCallback, useState } from "react";
import type { SimPick } from "@/lib/types";

type Status = "idle" | "running" | "done" | "error";

interface SimLine {
  matchId: number;
  winnerId: number;
  winnerName: string;
  reasoning: string;
  done?: boolean;
}

export function useSimulation() {
  const [picks, setPicks] = useState<Map<number, SimPick>>(new Map());
  const [status, setStatus] = useState<Status>("idle");
  const [count, setCount] = useState(0);

  const run = useCallback(async () => {
    setStatus("running");
    setCount(0);
    setPicks(new Map());

    try {
      const res = await fetch("/api/simulate", { method: "POST" });
      if (!res.ok || !res.body) throw new Error("simulate request failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const parsed = JSON.parse(line) as SimLine;
          if (parsed.done) continue;
          setPicks((prev) => {
            const next = new Map(prev);
            next.set(parsed.matchId, {
              matchId: parsed.matchId,
              winnerId: parsed.winnerId,
              winnerName: parsed.winnerName,
              reasoning: parsed.reasoning,
            });
            return next;
          });
          setCount((c) => c + 1);
        }
      }

      setStatus("done");
    } catch {
      setStatus("error");
    }
  }, []);

  const reset = useCallback(() => {
    setPicks(new Map());
    setStatus("idle");
    setCount(0);
  }, []);

  return { picks, status, count, run, reset };
}
