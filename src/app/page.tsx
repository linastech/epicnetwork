import Link from "next/link";
import { sql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { n } from "@/lib/format";
import { relativeTime } from "@/lib/time";
import { HomeClient } from "@/components/HomeClient";
import { PlayButton } from "@/components/PlayButton";

export default async function HomePage() {
  const me = await getSessionUser();
  const banners = await sql<{ id: number; title: string; image: string; link: string }>(
    "select id, title, image, link from banners order by position, id",
  );
  const tracks = await sql<{
    id: number;
    title: string;
    category: string;
    plays: number;
    image: string;
    file_path: string;
    username: string;
  }>(
    `select t.id, t.title, t.category, t.plays, t.image, t.file_path, u.username
     from tracks t join users u on u.id = t.user_id
     where t.privacy = 'public' order by t.featured desc, t.plays desc limit 8`,
  );
  const memes = await sql<{
    id: number;
    title: string;
    category: string;
    views: number;
    image: string;
    username: string;
  }>(
    `select m.id, m.title, m.category, m.views, m.image, u.username
     from memes m join users u on u.id = m.user_id
     where m.privacy = 'public' order by m.featured desc, m.views desc limit 9`,
  );
  const popular = await sql<{ id: number; title: string; category: string; plays: number; username: string }>(
    `select t.id, t.title, t.category, t.plays, u.username from tracks t join users u on u.id = t.user_id
     order by t.plays desc limit 10`,
  );
  let feed = me
    ? await sql<{
        id: number;
        body: string;
        action: string;
        created_at: string;
        username: string;
        profile_picture: string;
      }>(
        `select a.id, a.body, a.action, a.created_at::text, u.username, u.profile_picture
         from activities a join users u on u.id = a.actor_id
         where a.user_id = $1 order by a.created_at desc limit 24`,
        [me.id],
      )
    : [];
  if (!me || feed.length === 0) {
    feed = await sql(
      `select a.id, a.body, a.action, a.created_at::text, u.username, u.profile_picture
       from activities a join users u on u.id = a.actor_id
       order by a.created_at desc limit 12`,
    );
  }

  return (
    <div>
      <HomeClient banners={banners} />
      <p className="sample">Sample data — reconstructed Epic Network v1 from 2012–2015 specs and original PHP.</p>
      <div className="grid-home">
        <section className="whatsup">
          <h4>What&apos;s up?</h4>
          {feed.map((f) => (
            <div className="feed-item" key={f.id}>
              <img src={f.profile_picture} alt="" />
              <div>
                <b>{f.username}</b> · {relativeTime(f.created_at)}
                <div>{f.body}</div>
              </div>
            </div>
          ))}
          <Link href="/notifications">Show more</Link>
        </section>
        <section>
          <div className="featured">
            <div className="pager">
              <h4>
                <Link href="/music">Featured</Link>
              </h4>
              <span>1 out of 10</span>
            </div>
            <div className="cards">
              {tracks.map((t) => (
                <Link className="card" href={`/track/${t.id}`} key={t.id}>
                  <span className="art">
                    <img src={t.image} alt="" />
                    <span className="play-over">
                      <PlayButton
                        id={t.id}
                        title={t.title}
                        src={t.file_path}
                        cover={t.image}
                        artist={t.username}
                      />
                    </span>
                  </span>
                  <div className="meta">
                    <b>{t.title}</b>
                    {t.username}
                    <div>
                      {n(t.plays)} | {t.category}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          <div className="featured" style={{ marginTop: 24 }}>
            <div className="pager">
              <h4>
                <Link href="/memes">Featured</Link>
              </h4>
              <span>1 out of 10</span>
            </div>
            <div className="cards" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
              {memes.map((m) => (
                <Link className="card" href={`/meme/${m.id}`} key={m.id}>
                  <span className="art">
                    <img src={m.image} alt="" />
                  </span>
                  <div className="meta">
                    <b>{m.title}</b>
                    {m.username}
                    <div>
                      {n(m.views)} | {m.category}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <section className="popular">
          <div className="pager">
            <h4>
              <Link href="/music/top">Most popular</Link>
            </h4>
            <span>Tracks</span>
          </div>
          {popular.map((t, i) => (
            <div className="feed-item" key={t.id}>
              <div>
                {i + 1}. <Link href={`/track/${t.id}`}>{t.title}</Link>
                <div>
                  {t.username} · {n(t.plays)} · {t.category}
                </div>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
