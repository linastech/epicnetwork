import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { relativeTime } from "@/lib/time";
import { Comments, type CommentRow } from "@/components/Comments";

export default async function BlogPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await getSessionUser();
  const rows = await sql<{
    id: number;
    title: string;
    message: string;
    created_at: string;
    username: string;
    page_link: string;
  }>(
    `select p.id, p.title, p.message, p.created_at::text, u.username, u.page_link
     from posts p join users u on u.id = p.user_id where p.id = $1`,
    [id],
  );
  if (!rows[0]) notFound();
  const p = rows[0];
  const comments = await sql<CommentRow>(
    `select c.id, c.user_id, c.parent_id, c.message, c.likes, c.dislikes, c.created_at::text, u.username, u.page_link, u.profile_picture
     from comments c join users u on u.id = c.user_id where c.section = 'posts' and c.post_id = $1 order by c.id`,
    [p.id],
  );
  return (
    <div className="legal">
      <h3>{p.title}</h3>
      <p className="hint">
        <Link href={`/u/${p.page_link}`}>{p.username}</Link> · {relativeTime(p.created_at)}
      </p>
      <p>{p.message}</p>
      <Comments me={!!me} section="posts" postId={p.id} comments={comments} />
    </div>
  );
}
