import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { relativeTime } from "@/lib/time";

export default async function ConversationPage({ params }: { params: Promise<{ user: string }> }) {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  const { user } = await params;
  const other = await sql<{ id: number; username: string; page_link: string; profile_picture: string }>(
    "select id, username, page_link, profile_picture from users where username = $1 or page_link = $1",
    [user],
  );
  if (!other[0]) notFound();
  await sql(
    "update messages set status = 'read' where from_user = $1 and to_user = $2 and status = 'unread'",
    [other[0].id, me.id],
  );
  const msgs = await sql<{
    id: number;
    from_user: number;
    message: string;
    created_at: string;
  }>(
    `select id, from_user, message, created_at::text from messages
     where ((from_user = $1 and to_user = $2) or (from_user = $2 and to_user = $1))
       and not ($1 = any(deleted_by))
     order by created_at`,
    [me.id, other[0].id],
  );
  return (
    <div style={{ maxWidth: 640 }}>
      <h3>
        Conversation with <Link href={`/u/${other[0].page_link}`}>{other[0].username}</Link>
      </h3>
      {msgs.map((m) => (
        <div key={m.id} className={`bubble ${m.from_user === me.id ? "me" : ""}`}>
          {m.message}
          <div className="hint">{relativeTime(m.created_at)}</div>
        </div>
      ))}
      <form className="form" action="/api/messages" method="post">
        <input type="hidden" name="to" value={other[0].username} />
        <textarea name="message" placeholder="Type your message here" required />
        <button className="btn" type="submit">
          Send
        </button>
      </form>
    </div>
  );
}
