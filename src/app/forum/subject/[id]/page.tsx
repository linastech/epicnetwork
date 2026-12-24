import Link from "next/link";
import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { n } from "@/lib/format";
import { relativeTime } from "@/lib/time";
import { Pager } from "@/components/Pager";
import { getSessionUser } from "@/lib/auth";

export default async function SubjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const { page: p } = await searchParams;
  const page = Math.max(1, Number(p || 1));
  const per = 10;
  const sub = await sql<{ id: number; title: string; description: string }>(
    "select id, title, description from forum_subjects where id = $1",
    [id],
  );
  if (!sub[0]) notFound();
  const count = await sql<{ c: string }>("select count(*)::text as c from forum_threads where subject_id = $1", [id]);
  const pages = Math.max(1, Math.ceil(Number(count[0].c) / per));
  const threads = await sql<{
    id: number;
    title: string;
    description: string;
    views: number;
    likes: number;
    comments: number;
    created_at: string;
    username: string;
    page_link: string;
  }>(
    `select t.id, t.title, t.description, t.views, t.likes, t.comments, t.created_at::text, u.username, u.page_link
     from forum_threads t join users u on u.id = t.user_id
     where t.subject_id = $1 order by t.created_at desc limit $2 offset $3`,
    [id, per, (page - 1) * per],
  );
  const me = await getSessionUser();
  return (
    <div>
      <div className="forum-head">
        <div>
          <h3>{sub[0].title}</h3>
          <p className="hint">{sub[0].description}</p>
        </div>
        {me && (
          <Link className="btn" href={`/forum/new?subject=${id}`}>
            New thread
          </Link>
        )}
      </div>
      {threads.map((t) => (
        <div className="thread" key={t.id}>
          <div>
            <Link href={`/forum/thread/${t.id}`}>
              <b>{t.title}</b>
            </Link>
            <div className="hint">{t.description}</div>
          </div>
          <div>
            {relativeTime(t.created_at)}
            <div>
              by <Link href={`/u/${t.page_link}`}>{t.username}</Link>
            </div>
          </div>
          <div className="hint">
            Comments {n(t.comments)} · Likes {n(t.likes)} · Views {n(t.views)}
          </div>
        </div>
      ))}
      <Pager page={page} pages={pages} href={(n) => `/forum/subject/${id}?page=${n}`} />
    </div>
  );
}
