import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { n } from "@/lib/format";
import { relativeTime } from "@/lib/time";
import { canSee, recordView } from "@/lib/site";
import { ActionBar } from "@/components/ActionBar";
import { Comments, type CommentRow } from "@/components/Comments";

export default async function MemePage({ params }: { params: Promise<{ id: string }> }) {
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
    privacy: string;
    downloadable: boolean;
    created_at: string;
    username: string;
    page_link: string;
    profile_picture: string;
  }>(
    `select m.*, m.created_at::text, u.username, u.page_link, u.profile_picture
     from memes m join users u on u.id = m.user_id where m.id = $1`,
    [id],
  );
  if (!rows[0]) notFound();
  const m = rows[0];
  const me = await getSessionUser();
  if (!(await canSee(m.privacy, m.user_id, me))) notFound();
  await recordView("memes", m.id);
  const mineReact = me
    ? await sql<{ kind: string }>(
        "select kind from reactions where user_id = $1 and section = 'memes' and post_id = $2",
        [me.id, m.id],
      )
    : [];
  const comments = await sql<CommentRow>(
    `select c.id, c.user_id, c.parent_id, c.message, c.likes, c.dislikes, c.created_at::text, u.username, u.page_link, u.profile_picture
     from comments c join users u on u.id = c.user_id where c.section = 'memes' and c.post_id = $1 order by c.id`,
    [m.id],
  );
  const related = await sql<{ id: number; title: string; image: string }>(
    "select id, title, image from memes where privacy = 'public' and id <> $1 order by views desc limit 6",
    [m.id],
  );
  const title = m.title.length > 30 ? m.title.slice(0, 30) + "..." : m.title;
  return (
    <div className="two-col">
      <div>
        <h3 title={m.title}>{title}</h3>
        <img src={m.image} alt="" style={{ width: "100%", maxHeight: 520, objectFit: "contain", background: "#111" }} />
        <p>
          Uploaded by <Link href={`/u/${m.page_link}`}>{m.username}</Link> on {relativeTime(m.created_at)}
        </p>
        <p>{m.description}</p>
        <h3>{n(m.views)}</h3>
        <ActionBar
          me={!!me}
          section="memes"
          postId={m.id}
          ownerId={m.user_id}
          liked={mineReact.some((r) => r.kind === "like")}
          disliked={mineReact.some((r) => r.kind === "dislike")}
          favorited={mineReact.some((r) => r.kind === "favorite")}
          likes={m.likes}
          dislikes={m.dislikes}
          favorites={m.favorites}
          downloadHref={m.downloadable ? m.image : undefined}
          canDownload={m.downloadable}
        />
        <p className="hint">{comments.length} comments</p>
        <Comments me={!!me} section="memes" postId={m.id} comments={comments} />
      </div>
      <aside>
        <div className="hint">Advertisement</div>
        {related.map((r) => (
          <Link key={r.id} href={`/meme/${r.id}`} className="feed-item">
            <img src={r.image} alt="" />
            {r.title}
          </Link>
        ))}
      </aside>
    </div>
  );
}
