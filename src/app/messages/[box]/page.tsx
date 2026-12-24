import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { relativeTime } from "@/lib/time";
import { Pager } from "@/components/Pager";

const boxes = ["inbox", "sent", "deleted"] as const;

export default async function MessagesBox({
  params,
  searchParams,
}: {
  params: Promise<{ box: string }>;
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  const { box } = await params;
  if (!boxes.includes(box as (typeof boxes)[number])) redirect("/messages/inbox");
  const { page: p, q } = await searchParams;
  const page = Math.max(1, Number(p || 1));
  const per = 10;
  const like = q ? `%${q}%` : "%";
  let where = "";
  const args: unknown[] = [me.id, like];
  if (box === "inbox") {
    where = "to_user = $1 and not ($1 = any(deleted_by)) and message ilike $2";
  } else if (box === "sent") {
    where = "from_user = $1 and not ($1 = any(deleted_by)) and message ilike $2";
  } else {
    where = "(from_user = $1 or to_user = $1) and ($1 = any(deleted_by)) and message ilike $2";
  }
  const count = await sql<{ c: string }>(`select count(*)::text as c from messages where ${where}`, args);
  const pages = Math.max(1, Math.ceil(Number(count[0].c) / per));
  const rows = await sql<{
    id: number;
    message: string;
    status: string;
    created_at: string;
    username: string;
    page_link: string;
    profile_picture: string;
    from_user: number;
  }>(
    `select m.id, m.message, m.status, m.created_at::text, m.from_user, u.username, u.page_link, u.profile_picture
     from messages m
     join users u on u.id = case when m.from_user = $1 then m.to_user else m.from_user end
     where ${where}
     order by m.created_at desc limit $3 offset $4`,
    [...args, per, (page - 1) * per],
  );
  const unread = await sql<{ c: string }>(
    "select count(*)::text as c from messages where to_user = $1 and status = 'unread' and not ($1 = any(deleted_by))",
    [me.id],
  );

  return (
    <div>
      <div className="forum-head">
        <h3>Messaging</h3>
        <div className="tabs">
          <Link className={box === "inbox" ? "active" : ""} href="/messages/inbox">
            Inbox ({unread[0].c})
          </Link>
          <Link className={box === "sent" ? "active" : ""} href="/messages/sent">
            Sent
          </Link>
          <Link className={box === "deleted" ? "active" : ""} href="/messages/deleted">
            Deleted
          </Link>
          <Link href="/messages/new">New message</Link>
        </div>
        <form action={`/messages/${box}`} method="get">
          <input name="q" defaultValue={q} placeholder="Search" />
        </form>
      </div>
      {rows.map((r) => (
        <div className={`msg-row ${r.status === "unread" && r.from_user !== me.id ? "unread" : ""}`} key={r.id}>
          <Link href={`/messages/with/${r.username}`}>
            <img src={r.profile_picture} alt="" />
          </Link>
          <Link href={`/messages/with/${r.username}`}>
            <b>{r.username}</b>
            <div>{r.message}</div>
            <div className="hint">{relativeTime(r.created_at)}</div>
          </Link>
          {box !== "deleted" && (
            <form action="/api/messages/delete" method="post">
              <input type="hidden" name="id" value={r.id} />
              <button className="btn grey" type="submit">
                Delete
              </button>
            </form>
          )}
        </div>
      ))}
      {rows.length === 0 && <p className="hint">No messages.</p>}
      <Pager page={page} pages={pages} href={(n) => `/messages/${box}?page=${n}&q=${encodeURIComponent(q || "")}`} />
    </div>
  );
}
