import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export default async function GroupsPage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string }>;
}) {
  const me = await getSessionUser();
  const { e } = await searchParams;
  const groups = await sql<{ id: number; title: string; description: string; members: number; username: string }>(
    `select g.id, g.title, g.description, g.members, u.username from groups g join users u on u.id = g.user_id order by g.members desc`,
  );
  return (
    <div>
      <h3>Groups</h3>
      {e && <p className="hint bad">Title is required</p>}
      {me && (
        <form className="form" action="/api/groups" method="post" style={{ maxWidth: 400, marginBottom: 24 }}>
          <input type="hidden" name="action" value="create" />
          <input name="title" placeholder="Group title" required />
          <textarea name="description" placeholder="Description" />
          <button className="btn" type="submit">
            Create group
          </button>
        </form>
      )}
      {groups.map((g) => (
        <div className="subject" key={g.id}>
          <div>
            <Link href={`/groups/${g.id}`}>
              <b>{g.title}</b>
            </Link>
            <div className="hint">{g.description} · by {g.username}</div>
          </div>
          <div className="hint">{g.members} members</div>
        </div>
      ))}
    </div>
  );
}
