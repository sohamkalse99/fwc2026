"use client";

interface SimulationControlsProps {
  status: "idle" | "running" | "done" | "error";
  count: number;
  remainingCount: number;
  onRun: () => void;
  onReset: () => void;
}

export function SimulationControls({ status, count, remainingCount, onRun, onReset }: SimulationControlsProps) {
  if (remainingCount === 0) {
    return <p className="text-sm text-black/50 dark:text-white/50">Bracket is fully decided.</p>;
  }

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onRun}
        disabled={status === "running"}
        className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
      >
        {status === "running" ? `Simulating… ${count}/${remainingCount}` : "Simulate remaining games"}
      </button>
      {status === "done" && (
        <button type="button" onClick={onReset} className="text-sm text-black/50 hover:text-black dark:text-white/50 dark:hover:text-white">
          Reset
        </button>
      )}
      {status === "error" && <span className="text-sm text-red-500">Simulation failed — try again.</span>}
    </div>
  );
}
