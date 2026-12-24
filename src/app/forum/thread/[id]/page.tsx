import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { n } from "@/lib/format";
import { relativeTime } from "@/lib/time";
import { recordView } from "@/lib/site";
import { ActionBar } from "@/components/ActionBar";
import { Comments, type CommentRow } from "@/components/Comments";

export default async function ThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await sql<{
    id: number;
    title: string;
    body: string;
    views: number;
    likes: number;
    comments: number;
    created_at: string;
    user_id: number;
    username: string;
    page_link: string;
    profile_picture: string;
    subject_id: number;
  }>(
    `select t.id, t.title, t.body, t.views, t.likes, t.comments, t.created_at::text, t.user_id, t.subject_id,
            u.username, u.page_link, u.profile_picture
     from forum_threads t join users u on u.id = t.user_id where t.id = $1`,
    [id],
  );
  if (!rows[0]) notFound();
  const t = rows[0];
  await recordView("forum", t.id);
  const me = await getSessionUser();
  let replies = await sql<CommentRow>(
    `select c.id, c.user_id, c.parent_id, c.message, c.likes, c.dislikes, c.created_at::text, u.username, u.page_link, u.profile_picture
     from comments c join users u on u.id = c.user_id where c.section = 'forum' and c.post_id = $1 order by c.id`,
    [t.id],
  );
  if (!replies.length) {
    replies = await sql<CommentRow>(
      `select r.id, r.user_id, r.parent_id, r.body as message, r.likes, r.dislikes, r.created_at::text, u.username, u.page_link, u.profile_picture
       from forum_replies r join users u on u.id = r.user_id where r.thread_id = $1 order by r.id`,
      [t.id],
    );
  }
  return (
    <div className="two-col">
      <div>
        <p className="hint">
          <Link href="/forum">Forum</Link> · <Link href={`/forum/subject/${t.subject_id}`}>Subject</Link>
        </p>
        <h3 title={t.title}>{t.title.length > 50 ? t.title.slice(0, 50) + "..." : t.title}</h3>
        <div className="feed-item">
          <img src={t.profile_picture} alt="" />
          <div>
            <Link href={`/u/${t.page_link}`}>{t.username}</Link> · {relativeTime(t.created_at)}
            <p>{t.body}</p>
          </div>
        </div>
        <p className="hint">{n(t.views)} views</p>
        <ActionBar
          me={!!me}
          section="forum"
          postId={t.id}
          ownerId={t.user_id}
          likes={t.likes}
          dislikes={0}
          favorites={0}
        />
        <Comments me={!!me} section="forum" postId={t.id} comments={replies} />
      </div>
      <aside>
        <div className="hint">Advertisement</div>
      </aside>
    </div>
  );
}
