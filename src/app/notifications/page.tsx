import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { notifyTime } from "@/lib/time";

export default async function NotificationsPage() {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  const rows = await sql<{
    id: number;
    body: string;
    action: string;
    section: string;
    source_id: number;
    is_read: boolean;
    created_at: string;
    username: string;
    profile_picture: string;
  }>(
    `select n.id, n.body, n.action, n.section, n.source_id, n.is_read, n.created_at::text, u.username, u.profile_picture
     from notifications n join users u on u.id = n.actor_id
     where n.user_id = $1 order by n.created_at desc limit 50`,
    [me.id],
  );
  return (
    <div>
      <div className="forum-head">
        <h3>Notifications</h3>
        <form action="/api/notifications/read" method="post">
          <button className="btn grey" type="submit">
            Mark all read
          </button>
        </form>
      </div>
      {rows.map((r) => (
        <div className={`msg-row ${r.is_read ? "" : "unread"}`} key={r.id}>
          <img src={r.profile_picture} alt="" />
          <div>
            <b>{r.username}</b> {r.body}
            <div className="hint">{notifyTime(r.created_at)}</div>
          </div>
          {r.section === "tracks" && <Link href={`/track/${r.source_id}`}>View</Link>}
          {r.section === "memes" && <Link href={`/meme/${r.source_id}`}>View</Link>}
          {r.section === "messages" && <Link href="/messages/inbox">View</Link>}
          {r.section === "people" && <Link href="/people">View</Link>}
          {r.section === "forum" && <Link href={`/forum/thread/${r.source_id}`}>View</Link>}
        </div>
      ))}
    </div>
  );
}
