import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { n } from "@/lib/format";

export default async function ForumPage() {
  const me = await getSessionUser();
  const cats = await sql<{ id: number; title: string }>(
    "select id, title from forum_categories order by row_order, id",
  );
  const subjects = await sql<{
    id: number;
    category_id: number;
    title: string;
    description: string;
    threads: number;
    comments: number;
  }>("select id, category_id, title, description, threads, comments from forum_subjects order by id");

  return (
    <div>
      <div className="forum-head">
        <h3>Forum</h3>
        {me && (
          <Link className="btn" href="/forum/new">
            New thread
          </Link>
        )}
      </div>
      {cats.map((c) => (
        <div key={c.id}>
          <div className="cat-title">{c.title}</div>
          {subjects
            .filter((s) => s.category_id === c.id)
            .map((s) => (
              <div className="subject" key={s.id}>
                <div>
                  <Link href={`/forum/subject/${s.id}`}>
                    <b>{s.title}</b>
                  </Link>
                  <div className="hint">{s.description}</div>
                </div>
                <div className="hint">
                  Comments {n(s.comments)} · Threads {n(s.threads)}
                </div>
              </div>
            ))}
        </div>
      ))}
    </div>
  );
}
