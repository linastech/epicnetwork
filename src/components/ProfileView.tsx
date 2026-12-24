import Link from "next/link";
import { sql } from "@/lib/db";
import { n } from "@/lib/format";
import { relativeTime } from "@/lib/time";
import { relationStatus } from "@/lib/site";
import { Mosaic } from "./Mosaic";
import { PlayButton } from "./PlayButton";

export async function ProfileView({
  slug,
  section,
  meId,
  isStaff,
}: {
  slug: string;
  section: string;
  meId: number | null;
  isStaff: boolean;
}) {
  const users = await sql<{
    id: number;
    username: string;
    page_link: string;
    profile_picture: string;
    description: string;
    followers: number;
    following: number;
    friends: number;
    views: number;
    plays: number;
    tracks_count: number;
    images_count: number;
    location: string;
  }>("select * from users where page_link = $1 and hidden = false", [slug]);
  if (!users[0]) return null;
  const u = users[0];
  const mine = meId === u.id;
  const rel = meId && !mine ? await relationStatus(meId, u.id) : null;
  await sql("update users set views = views + 1 where id = $1", [u.id]);

  const header = await sql<{ href: string; image: string; title: string }>(
    `select '/track/' || id as href, image, title from tracks where user_id = $1 and privacy = 'public' order by plays desc limit 10`,
    [u.id],
  );
  const memesH = await sql<{ href: string; image: string; title: string }>(
    `select '/meme/' || id as href, image, title from memes where user_id = $1 and privacy = 'public' order by views desc limit 10`,
    [u.id],
  );
  const tracks = await sql<{
    id: number;
    title: string;
    image: string;
    file_path: string;
    plays: number;
    category: string;
  }>("select id, title, image, file_path, plays, category from tracks where user_id = $1 and (privacy = 'public' or user_id = $2) order by created_at desc", [u.id, meId ?? 0]);
  const memes = await sql<{ id: number; title: string; image: string; views: number }>(
    "select id, title, image, views from memes where user_id = $1 and (privacy = 'public' or user_id = $2) order by created_at desc",
    [u.id, meId ?? 0],
  );
  const mixes = await sql<{ id: number; title: string }>("select id, title from playlists where user_id = $1", [u.id]);
  const blogs = await sql<{ id: number; title: string; message: string; created_at: string }>(
    "select id, title, message, created_at::text from posts where user_id = $1 and kind = 'blog' order by created_at desc",
    [u.id],
  );
  const threads = await sql<{ id: number; title: string }>(
    "select id, title from forum_threads where user_id = $1 order by created_at desc",
    [u.id],
  );
  const board = await sql<{ id: number; message: string; created_at: string }>(
    "select id, message, created_at::text from posts where user_id = $1 and kind = 'board' order by created_at desc limit 20",
    [u.id],
  );
  const favs = await sql<{ id: number; title: string; image: string }>(
    `select t.id, t.title, t.image from reactions r join tracks t on t.id = r.post_id
     where r.user_id = $1 and r.section = 'tracks' and r.kind = 'favorite'`,
    [u.id],
  );

  const tabs = [
    ["all", "All"],
    ["tracks", "Tracks"],
    ["memes", "Memes"],
    ["mixes", "Mixes"],
    ["blog-posts", "Blog Posts"],
    ["threads", "Threads"],
  ];

  return (
    <div>
      <Mosaic items={(header.length ? header : memesH).slice(0, 10)} />
      <div className="forum-head">
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <img src={u.profile_picture} alt="" style={{ width: 72, height: 72, objectFit: "cover" }} />
          <div>
            <h3>{u.username}</h3>
            <div className="tabs">
              {tabs.map(([s, l]) => (
                <Link key={s} className={section === s ? "active" : ""} href={s === "all" ? `/u/${u.page_link}` : `/u/${u.page_link}/${s}`}>
                  {l}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div className="stats">
          <p>{n(u.followers)} Followers</p>
          <p>{n(u.views)} Views</p>
          <p>{n(u.plays)} Plays</p>
        </div>
      </div>
      <p>{u.description}</p>
      <p className="hint">{u.location}</p>
      {mine ? (
        <p>
          <Link className="btn" href="/settings">
            Edit profile
          </Link>
        </p>
      ) : (
        meId && (
          <div className="action-row">
            <form action="/api/follow" method="post">
              <input type="hidden" name="user_id" value={u.id} />
              <button type="submit">{rel?.iFollow ? "Unfollow" : "Follow"}</button>
            </form>
            <form action="/api/friend" method="post">
              <input type="hidden" name="user_id" value={u.id} />
              <input type="hidden" name="action" value={rel?.friend ? "remove" : rel?.pendingOut ? "cancel" : rel?.pendingIn ? "accept" : "request"} />
              <button type="submit">
                {rel?.friend ? "Friends" : rel?.pendingOut ? "Cancel request" : rel?.pendingIn ? "Accept friend" : "Friend"}
              </button>
            </form>
            <Link href={`/messages/new?to=${u.username}`}>Message</Link>
            <form action="/api/block" method="post">
              <input type="hidden" name="user_id" value={u.id} />
              <button type="submit">Block</button>
            </form>
          </div>
        )
      )}
      {(section === "all" || section === "tracks") && (
        <>
          <h4>Tracks</h4>
          <div className="cards">
            {tracks.map((t) => (
              <Link className="card" href={`/track/${t.id}`} key={t.id}>
                <span className="art">
                  <img src={t.image} alt="" />
                  <span className="play-over">
                    <PlayButton id={t.id} title={t.title} src={t.file_path} cover={t.image} artist={u.username} />
                  </span>
                </span>
                <div className="meta">
                  <b>{t.title}</b>
                  {n(t.plays)} | {t.category}
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
      {(section === "all" || section === "memes") && (
        <>
          <h4>Memes</h4>
          <div className="cards">
            {memes.map((m) => (
              <Link className="card" href={`/meme/${m.id}`} key={m.id}>
                <span className="art">
                  <img src={m.image} alt="" />
                </span>
                <div className="meta">
                  <b>{m.title}</b>
                  {n(m.views)}
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
      {(section === "all" || section === "mixes") && (
        <>
          <h4>Mixes</h4>
          {mixes.map((m) => (
            <p key={m.id}>
              <Link href={`/playlist/${m.id}`}>{m.title}</Link>
            </p>
          ))}
        </>
      )}
      {(section === "all" || section === "blog-posts") && (
        <>
          <h4>Blog Posts</h4>
          {blogs.map((b) => (
            <p key={b.id}>
              <Link href={`/blog/${b.id}`}>{b.title || b.message.slice(0, 40)}</Link>
            </p>
          ))}
        </>
      )}
      {(section === "all" || section === "threads") && (
        <>
          <h4>Threads</h4>
          {threads.map((t) => (
            <p key={t.id}>
              <Link href={`/forum/thread/${t.id}`}>{t.title}</Link>
            </p>
          ))}
        </>
      )}
      {section === "all" && (
        <>
          <h4>Board</h4>
          {board.map((b) => (
            <div className="feed-item" key={b.id}>
              <div>
                {b.message}
                <div className="hint">{relativeTime(b.created_at)}</div>
              </div>
            </div>
          ))}
        </>
      )}
      {section === "favourites" && (
        <div className="cards">
          {favs.map((t) => (
            <Link className="card" href={`/track/${t.id}`} key={t.id}>
              <span className="art">
                <img src={t.image} alt="" />
              </span>
              <div className="meta">
                <b>{t.title}</b>
              </div>
            </Link>
          ))}
        </div>
      )}
      {isStaff && !mine && <p className="sample">Staff view</p>}
    </div>
  );
}
