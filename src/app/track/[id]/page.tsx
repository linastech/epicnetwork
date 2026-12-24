import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { n } from "@/lib/format";
import { relativeTime } from "@/lib/time";
import { canSee, recordView } from "@/lib/site";
import { ActionBar } from "@/components/ActionBar";
import { Comments, type CommentRow } from "@/components/Comments";
import { PlayButton } from "@/components/PlayButton";

export default async function TrackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await sql<{
    id: number;
    user_id: number;
    title: string;
    full_title: string;
    artist_name: string;
    description: string;
    image: string;
    file_path: string;
    category: string;
    bpm: number | null;
    key: string;
    views: number;
    likes: number;
    dislikes: number;
    comments: number;
    favorites: number;
    plays: number;
    privacy: string;
    downloadable: boolean;
    buy_link: string;
    buy_title: string;
    created_at: string;
    username: string;
    page_link: string;
    profile_picture: string;
  }>(
    `select t.*, t.created_at::text, u.username, u.page_link, u.profile_picture
     from tracks t join users u on u.id = t.user_id where t.id = $1`,
    [id],
  );
  if (!rows[0]) notFound();
  const t = rows[0];
  const me = await getSessionUser();
  if (!(await canSee(t.privacy, t.user_id, me))) notFound();
  await recordView("tracks", t.id);
  const mineReact = me
    ? await sql<{ kind: string }>(
        "select kind from reactions where user_id = $1 and section = 'tracks' and post_id = $2",
        [me.id, t.id],
      )
    : [];
  const comments = await sql<CommentRow>(
    `select c.id, c.user_id, c.parent_id, c.message, c.likes, c.dislikes, c.created_at::text, u.username, u.page_link, u.profile_picture
     from comments c join users u on u.id = c.user_id where c.section = 'tracks' and c.post_id = $1 order by c.id`,
    [t.id],
  );
  const related = await sql<{ id: number; title: string; image: string }>(
    "select id, title, image from tracks where privacy = 'public' and id <> $1 order by plays desc limit 8",
    [t.id],
  );
  const title = t.full_title || t.title;
  const display = title.length > 50 ? title.slice(0, 50) + "..." : title;
  return (
    <div className="two-col">
      <div>
        <div className="track-hero">
          <img src={t.image} alt="" style={{ width: 160, height: 160, objectFit: "cover" }} />
          <div>
            <h3 title={title}>{display}</h3>
            <p>
              Uploaded by <Link href={`/u/${t.page_link}`}>{t.username}</Link> on {relativeTime(t.created_at)}
            </p>
            <p className="hint">
              {t.category} | BPM {t.bpm || 150} | Key {t.key}
            </p>
            <PlayButton id={t.id} title={t.title} src={t.file_path} cover={t.image} artist={t.artist_name || t.username} />
            <p>{t.description}</p>
            <h3>{n(t.views)}</h3>
            <ActionBar
              me={!!me}
              section="tracks"
              postId={t.id}
              ownerId={t.user_id}
              liked={mineReact.some((r) => r.kind === "like")}
              disliked={mineReact.some((r) => r.kind === "dislike")}
              favorited={mineReact.some((r) => r.kind === "favorite")}
              likes={t.likes}
              dislikes={t.dislikes}
              favorites={t.favorites}
              downloadHref={t.downloadable ? t.file_path : undefined}
              canDownload={t.downloadable}
              buyHref={t.buy_link || undefined}
              buyTitle={t.buy_title || undefined}
            />
            <p className="hint">{n(t.plays)} plays · {comments.length} comments</p>
          </div>
        </div>
        <Comments me={!!me} section="tracks" postId={t.id} comments={comments} />
      </div>
      <aside>
        <div className="hint">Advertisement</div>
        <h4>Related</h4>
        {related.map((r) => (
          <Link key={r.id} href={`/track/${r.id}`} className="feed-item">
            <img src={r.image} alt="" />
            {r.title}
          </Link>
        ))}
      </aside>
    </div>
  );
}
