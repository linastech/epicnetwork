import Link from "next/link";
import { sql } from "@/lib/db";
import { n } from "@/lib/format";

const types = ["everything", "people", "music", "images", "threads", "groups", "blog"] as const;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const { q = "", type = "everything" } = await searchParams;
  const like = `%${q.trim()}%`;
  const show = (t: string) => type === "everything" || type === t;
  const people = q && show("people")
    ? await sql<{ username: string; page_link: string; profile_picture: string; description: string }>(
        "select username, page_link, profile_picture, description from users where hidden = false and (username ilike $1 or first_name ilike $1 or last_name ilike $1) limit 20",
        [like],
      )
    : [];
  const tracks = q && show("music")
    ? await sql<{ id: number; title: string; username: string; plays: number; image: string }>(
        `select t.id, t.title, u.username, t.plays, t.image from tracks t join users u on u.id = t.user_id
         where t.privacy = 'public' and (t.title ilike $1 or t.tags ilike $1 or t.category ilike $1) limit 20`,
        [like],
      )
    : [];
  const memes = q && show("images")
    ? await sql<{ id: number; title: string; username: string; views: number; image: string }>(
        `select m.id, m.title, u.username, m.views, m.image from memes m join users u on u.id = m.user_id
         where m.privacy = 'public' and (m.title ilike $1 or m.tags ilike $1) limit 20`,
        [like],
      )
    : [];
  const threads = q && show("threads")
    ? await sql<{ id: number; title: string }>(
        "select id, title from forum_threads where title ilike $1 or body ilike $1 limit 20",
        [like],
      )
    : [];
  const groups = q && show("groups")
    ? await sql<{ id: number; title: string }>("select id, title from groups where title ilike $1 limit 20", [like])
    : [];
  const blog = q && show("blog")
    ? await sql<{ id: number; title: string }>(
        "select id, title from posts where kind = 'blog' and (title ilike $1 or message ilike $1) limit 20",
        [like],
      )
    : [];

  return (
    <div>
      <h3>Search</h3>
      <form action="/search" method="get" className="form" style={{ maxWidth: 480, marginBottom: 16 }}>
        <input name="q" defaultValue={q} placeholder="Search for content, people, places and stuff" />
        <select name="type" defaultValue={type}>
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <button className="btn" type="submit">
          Search
        </button>
      </form>
      {!q && <p className="hint">Type in the header or here. Suggestions appear after two letters.</p>}
      {q && people.length === 0 && tracks.length === 0 && memes.length === 0 && threads.length === 0 && groups.length === 0 && blog.length === 0 && (
        <p>Not found</p>
      )}
      {people.length > 0 && (
        <section>
          <h4>People</h4>
          {people.map((p) => (
            <div className="person" key={p.username} style={{ marginBottom: 8 }}>
              <img src={p.profile_picture} alt="" />
              <div>
                <Link href={`/u/${p.page_link}`}>{p.username}</Link>
                <div className="hint">{p.description}</div>
              </div>
            </div>
          ))}
        </section>
      )}
      {tracks.length > 0 && (
        <section>
          <h4>Music</h4>
          <div className="cards">
            {tracks.map((t) => (
              <Link className="card" href={`/track/${t.id}`} key={t.id}>
                <span className="art">
                  <img src={t.image} alt="" />
                </span>
                <div className="meta">
                  <b>{t.title}</b>
                  {t.username} · {n(t.plays)}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {memes.length > 0 && (
        <section>
          <h4>Images</h4>
          <div className="cards">
            {memes.map((m) => (
              <Link className="card" href={`/meme/${m.id}`} key={m.id}>
                <span className="art">
                  <img src={m.image} alt="" />
                </span>
                <div className="meta">
                  <b>{m.title}</b>
                  {m.username} · {n(m.views)}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {threads.map((t) => (
        <p key={t.id}>
          Thread: <Link href={`/forum/thread/${t.id}`}>{t.title}</Link>
        </p>
      ))}
      {groups.map((t) => (
        <p key={t.id}>
          Group: <Link href={`/groups/${t.id}`}>{t.title}</Link>
        </p>
      ))}
      {blog.map((t) => (
        <p key={t.id}>
          Blog: <Link href={`/blog/${t.id}`}>{t.title}</Link>
        </p>
      ))}
    </div>
  );
}
