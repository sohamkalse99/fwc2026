import { flagUrl } from "@/lib/flags";
import type { OddsRow } from "@/lib/simulate-odds";

function pct(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

function Bar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
        <div className="h-full bg-emerald-500" style={{ width: `${Math.max(value * 100, 2)}%` }} />
      </div>
      <span className="w-12 text-right font-mono text-xs">{pct(value)}</span>
    </div>
  );
}

export function LeaderboardTable({ rows }: { rows: OddsRow[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-black/10 dark:border-white/10">
      <table className="w-full min-w-[700px] text-sm">
        <thead className="text-black/40 dark:text-white/40">
          <tr>
            <th className="px-3 py-2 text-left font-normal">#</th>
            <th className="px-3 py-2 text-left font-normal">Team</th>
            <th className="px-3 py-2 text-right font-normal">Elo</th>
            <th className="px-3 py-2 text-left font-normal">QF</th>
            <th className="px-3 py-2 text-left font-normal">SF</th>
            <th className="px-3 py-2 text-left font-normal">Final</th>
            <th className="px-3 py-2 text-left font-normal">Champion</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.team.id} className="border-t border-black/10 dark:border-white/10">
              <td className="px-3 py-2 text-black/40 dark:text-white/40">{i + 1}</td>
              <td className="px-3 py-2">
                <span className="flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={flagUrl(row.team.tla, row.team.crest)} alt="" className="h-3.5 w-5 object-cover" />
                  {row.team.name}
                </span>
              </td>
              <td className="px-3 py-2 text-right font-mono text-xs">{row.team.elo}</td>
              <td className="px-3 py-2"><Bar value={row.qf} /></td>
              <td className="px-3 py-2"><Bar value={row.sf} /></td>
              <td className="px-3 py-2"><Bar value={row.final} /></td>
              <td className="px-3 py-2"><Bar value={row.champion} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
