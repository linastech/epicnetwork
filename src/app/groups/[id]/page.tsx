import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export default async function GroupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await getSessionUser();
  const g = await sql<{ id: number; title: string; description: string; members: number; user_id: number }>(
    "select id, title, description, members, user_id from groups where id = $1",
    [id],
  );
  if (!g[0]) notFound();
  const members = await sql<{ username: string; page_link: string; profile_picture: string }>(
    `select u.username, u.page_link, u.profile_picture from group_members gm join users u on u.id = gm.user_id where gm.group_id = $1`,
    [id],
  );
  const joined = me ? members.some((m) => m.username === me.username) : false;
  return (
    <div>
      <h3>{g[0].title}</h3>
      <p>{g[0].description}</p>
      {me && (
        <form action="/api/groups" method="post">
          <input type="hidden" name="id" value={g[0].id} />
          <input type="hidden" name="action" value={joined ? "leave" : "join"} />
          <button className="btn" type="submit">
            {joined ? "Leave" : "Join"}
          </button>
        </form>
      )}
      <h4>Members ({g[0].members})</h4>
      <div className="people-grid">
        {members.map((m) => (
          <div className="person" key={m.username}>
            <img src={m.profile_picture} alt="" />
            <Link href={`/u/${m.page_link}`}>{m.username}</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
