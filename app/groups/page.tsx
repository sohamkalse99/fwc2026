import { GroupTable } from "@/components/GroupTable";
import { getTournament } from "@/lib/football-data";

export const revalidate = 300;

export default async function GroupsPage() {
  const tournament = await getTournament();
  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold">Group Standings</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {tournament.groups.map((group) => (
          <GroupTable key={group.name} group={group} />
        ))}
      </div>
    </div>
  );
}
