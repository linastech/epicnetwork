import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { relativeTime } from "@/lib/time";

export default async function BlogPage() {
  const me = await getSessionUser();
  const posts = await sql<{
    id: number;
    title: string;
    message: string;
    created_at: string;
    username: string;
    page_link: string;
  }>(
    `select p.id, p.title, p.message, p.created_at::text, u.username, u.page_link
     from posts p join users u on u.id = p.user_id where p.kind = 'blog' order by p.created_at desc`,
  );
  return (
    <div>
      <h3>Blog</h3>
      {me && (
        <form className="form" action="/api/posts" method="post" style={{ maxWidth: 520, marginBottom: 24 }}>
          <input type="hidden" name="kind" value="blog" />
          <input name="title" placeholder="Title" required />
          <textarea name="message" placeholder="Write…" required />
          <button className="btn" type="submit">
            Publish
          </button>
        </form>
      )}
      {posts.map((p) => (
        <div className="feed-item" key={p.id}>
          <div>
            <Link href={`/blog/${p.id}`}>
              <b>{p.title}</b>
            </Link>
            <div>
              <Link href={`/u/${p.page_link}`}>{p.username}</Link> · {relativeTime(p.created_at)}
            </div>
            <p>{p.message.slice(0, 240)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
