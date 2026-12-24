import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { n } from "@/lib/format";
import { recordView } from "@/lib/site";
import { ActionBar } from "@/components/ActionBar";
import { Comments, type CommentRow } from "@/components/Comments";

export default async function VideoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await sql<{
    id: number;
    user_id: number;
    title: string;
    description: string;
    image: string;
    views: number;
    likes: number;
    dislikes: number;
    comments: number;
    favorites: number;
    username: string;
    page_link: string;
  }>(
    `select v.*, u.username, u.page_link from videos v join users u on u.id = v.user_id where v.id = $1`,
    [id],
  );
  if (!rows[0]) notFound();
  const v = rows[0];
  await recordView("videos", v.id);
  const me = await getSessionUser();
  const comments = await sql<CommentRow>(
    `select c.id, c.user_id, c.parent_id, c.message, c.likes, c.dislikes, c.created_at::text, u.username, u.page_link, u.profile_picture
     from comments c join users u on u.id = c.user_id where c.section = 'videos' and c.post_id = $1 order by c.id`,
    [v.id],
  );
  return (
    <div>
      <h3>{v.title}</h3>
      <div style={{ background: "#111", height: 280, display: "grid", placeItems: "center", color: "#fff" }}>
        Sample clip — original video binaries were not recovered
      </div>
      <p>
        Uploaded by <Link href={`/u/${v.page_link}`}>{v.username}</Link>
      </p>
      <p>{v.description}</p>
      <h3>{n(v.views)}</h3>
      <ActionBar
        me={!!me}
        section="videos"
        postId={v.id}
        ownerId={v.user_id}
        likes={v.likes}
        dislikes={v.dislikes}
        favorites={v.favorites}
      />
      <Comments me={!!me} section="videos" postId={v.id} comments={comments} />
    </div>
  );
}
