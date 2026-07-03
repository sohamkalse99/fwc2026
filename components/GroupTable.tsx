import { flagUrl } from "@/lib/flags";
import type { Group } from "@/lib/types";

function zoneClass(position: number): string {
  if (position <= 2) return "bg-emerald-500/10";
  if (position === 3) return "bg-amber-500/10";
  return "";
}

export function GroupTable({ group }: { group: Group }) {
  return (
    <div className="rounded-md border border-black/10 dark:border-white/10">
      <div className="border-b border-black/10 px-3 py-2 text-sm font-semibold dark:border-white/10">
        Group {group.name}
      </div>
      <table className="w-full text-xs">
        <thead className="text-black/40 dark:text-white/40">
          <tr>
            <th className="px-3 py-1.5 text-left font-normal">Team</th>
            <th className="px-1 py-1.5 text-right font-normal">P</th>
            <th className="px-1 py-1.5 text-right font-normal">W</th>
            <th className="px-1 py-1.5 text-right font-normal">D</th>
            <th className="px-1 py-1.5 text-right font-normal">L</th>
            <th className="px-1 py-1.5 text-right font-normal">GD</th>
            <th className="px-3 py-1.5 text-right font-normal">Pts</th>
          </tr>
        </thead>
        <tbody>
          {group.rows.map((row) => (
            <tr key={row.team.id} className={zoneClass(row.position)}>
              <td className="flex items-center gap-2 px-3 py-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={flagUrl(row.team.tla, row.team.crest)} alt="" className="h-3.5 w-5 object-cover" />
                {row.team.name}
              </td>
              <td className="px-1 py-1.5 text-right">{row.played}</td>
              <td className="px-1 py-1.5 text-right">{row.won}</td>
              <td className="px-1 py-1.5 text-right">{row.draw}</td>
              <td className="px-1 py-1.5 text-right">{row.lost}</td>
              <td className="px-1 py-1.5 text-right">{row.gd}</td>
              <td className="px-3 py-1.5 text-right font-medium">{row.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
