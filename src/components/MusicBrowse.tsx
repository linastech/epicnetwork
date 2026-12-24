import Link from "next/link";
import { sql } from "@/lib/db";
import { n } from "@/lib/format";
import { GENRES } from "@/lib/site";
import { Mosaic } from "./Mosaic";
import { PlayButton } from "./PlayButton";
import { Pager } from "./Pager";

const ranges: Record<string, string> = {
  "24h": "interval '24 hours'",
  "3d": "interval '3 days'",
  "1w": "interval '7 days'",
  "1m": "interval '30 days'",
  "1y": "interval '365 days'",
  all: "",
};

export async function MusicBrowse({
  kind,
  tab,
  searchParams,
}: {
  kind: "tracks" | "memes";
  tab: "overview" | "recommended" | "top" | "featured";
  searchParams: Record<string, string | undefined>;
}) {
  const view = searchParams.view || (kind === "tracks" ? "tracks" : "memes");
  const headerMode = searchParams.header || "top";
  const genre = searchParams.genre || "";
  const range = searchParams.range || "all";
  const q = searchParams.q || "";
  const page = Math.max(1, Number(searchParams.page || 1));
  const isMusic = kind === "tracks";
  const base = isMusic ? "/music" : "/memes";
  const interval = ranges[range] ?? "";

  const genreClause = genre ? `and category = '${genre.replace(/'/g, "''")}'` : "";
  const searchClause = q ? `and (title ilike '%${q.replace(/'/g, "''")}%' or tags ilike '%${q.replace(/'/g, "''")}%')` : "";
  const timeClause = interval ? `and created_at > now() - ${interval}` : "";

  // Parameterized versions
  const params: unknown[] = [];
  let extra = "and privacy = 'public'";
  if (genre) {
    params.push(genre);
    extra += ` and category = $${params.length}`;
  }
  if (q) {
    params.push(`%${q}%`);
    extra += ` and (title ilike $${params.length} or tags ilike $${params.length})`;
  }

  const table = isMusic ? "tracks" : "memes";
  const order =
    tab === "top" || headerMode === "top"
      ? isMusic
        ? "plays desc"
        : "views desc"
      : tab === "recommended"
        ? "random()"
        : "featured desc, id desc";

  const per = tab === "top" ? 100 : tab === "recommended" ? 30 : 20;
  const offset = (page - 1) * (tab === "overview" ? 20 : per);

  const items = await sql<{
    id: number;
    title: string;
    image: string;
    username: string;
    plays?: number;
    views?: number;
    category: string;
    file_path?: string;
  }>(
    `select t.id, t.title, t.image, t.category, u.username
            ${isMusic ? ", t.plays, t.file_path" : ", t.views"}
     from ${table} t join users u on u.id = t.user_id
     where t.privacy = 'public' ${genre ? "and t.category = $1" : ""} ${q ? `and (t.title ilike $${genre ? 2 : 1} or t.tags ilike $${genre ? 2 : 1})` : ""}
     ${interval ? `and t.created_at > now() - ${interval}` : ""}
     ${tab === "featured" ? "and t.featured = true" : ""}
     order by ${tab === "recommended" || headerMode === "random" ? "random()" : isMusic ? "t.plays desc" : "t.views desc"}
     limit ${tab === "overview" ? 20 : per} offset ${tab === "overview" ? offset : 0}`,
    params,
  );

  const popular = await sql<{ id: number; title: string; username: string; n: number }>(
    isMusic
      ? `select t.id, t.title, u.username, t.plays as n from tracks t join users u on u.id = t.user_id where t.privacy='public' order by t.plays desc limit 5`
      : `select m.id, m.title, u.username, m.views as n from memes m join users u on u.id = m.user_id where m.privacy='public' order by m.views desc limit 5`,
  );

  const headerItems =
    view === "artists"
      ? (
          await sql<{ href: string; image: string; title: string }>(
            "select '/u/' || page_link as href, profile_picture as image, username as title from users where hidden = false order by followers desc limit 10",
          )
        )
      : view === "playlists" && isMusic
        ? (
            await sql<{ href: string; image: string; title: string }>(
              `select '/playlist/' || p.id as href, coalesce(t.image,'') as image, p.title
               from playlists p
               left join playlist_tracks pt on pt.playlist_id = p.id and pt.position = 0
               left join tracks t on t.id = pt.track_id
               order by p.likes desc limit 10`,
            )
          )
        : view === "galleries" && !isMusic
          ? (
              await sql<{ href: string; image: string; title: string }>(
                `select '/gallery/' || g.id as href, coalesce(m.image,'') as image, g.title
                 from galleries g
                 left join gallery_memes gm on gm.gallery_id = g.id and gm.position = 0
                 left join memes m on m.id = gm.meme_id
                 order by g.likes desc limit 10`,
              )
            )
          : items.slice(0, 10).map((it) => ({
              href: isMusic ? `/track/${it.id}` : `/meme/${it.id}`,
              image: it.image,
              title: it.title,
            }));

  const tabs = isMusic
    ? [
        ["overview", `${base}`, "Overview"],
        ["recommended", `${base}/recommended`, "Recommended"],
        ["top", `${base}/top`, "Top 100"],
      ]
    : [
        ["overview", `${base}`, "Overview"],
        ["recommended", `${base}/recommended`, "Recommended"],
        ["top", `${base}/top100`, "Top 100"],
      ];

  void extra;
  void searchClause;
  void genreClause;
  void timeClause;
  void order;

  return (
    <div>
      {tab !== "recommended" && tab !== "top" && <Mosaic items={headerItems} />}
      <div className="forum-head">
        <h3>{isMusic ? "Music" : "Memes"}</h3>
        <div className="tabs">
          {tabs.map(([k, href, label]) => (
            <Link key={k} className={tab === k ? "active" : ""} href={href}>
              {label}
            </Link>
          ))}
        </div>
        <div className="tabs">
          {(isMusic ? ["artists", "tracks", "playlists"] : ["artists", "memes", "galleries"]).map((v) => (
            <Link key={v} className={view === v ? "active" : ""} href={`${base}?view=${v}`}>
              {v[0].toUpperCase() + v.slice(1)}
            </Link>
          ))}
        </div>
      </div>
      <div className="range-tabs">
        {tab !== "recommended" && (
          <>
            <Link className={headerMode === "top" ? "active" : ""} href={`${base}?header=top&view=${view}`}>
              Top
            </Link>
            <Link className={headerMode === "recommended" ? "active" : ""} href={`${base}?header=recommended&view=${view}`}>
              Recommended
            </Link>
            <Link className={headerMode === "random" ? "active" : ""} href={`${base}?header=random&view=${view}`}>
              Random
            </Link>
          </>
        )}
      </div>
      <form action={base} method="get" className="form" style={{ maxWidth: 360, margin: "8px 0" }}>
        <input type="hidden" name="view" value={view} />
        <input name="q" defaultValue={q} placeholder={isMusic ? "Search for tracks, playlists, groups, people & more" : "Search"} />
        <select name="genre" defaultValue={genre}>
          <option value="">All genres</option>
          {GENRES.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        {tab === "top" && (
          <select name="range" defaultValue={range}>
            <option value="24h">24 Hours</option>
            <option value="3d">3 Days</option>
            <option value="1w">1 Week</option>
            <option value="1m">1 Month</option>
            <option value="1y">Past Year</option>
            <option value="all">All time</option>
          </select>
        )}
        <button className="btn" type="submit">
          Go
        </button>
      </form>
      {tab === "overview" && (
        <>
          <h4>
            <Link href={isMusic ? "/music/top" : "/memes/top100"}>Most popular</Link>
          </h4>
          {popular.map((p, i) => (
            <div className="feed-item" key={p.id}>
              {i + 1}. <Link href={isMusic ? `/track/${p.id}` : `/meme/${p.id}`}>{p.title}</Link>
              <span className="hint">
                {p.username} · {n(p.n)}
              </span>
            </div>
          ))}
          <h4>
            <Link href={isMusic ? "/music/featured" : "/memes"}>Featured</Link>
          </h4>
        </>
      )}
      <div className="cards">
        {items.map((it) => (
          <Link className="card" href={isMusic ? `/track/${it.id}` : `/meme/${it.id}`} key={it.id}>
            <span className="art">
              <img src={it.image} alt="" />
              {isMusic && it.file_path && (
                <span className="play-over">
                  <PlayButton
                    id={it.id}
                    title={it.title}
                    src={it.file_path}
                    cover={it.image}
                    artist={it.username}
                  />
                </span>
              )}
            </span>
            <div className="meta">
              <b title={it.title}>{it.title.length > 50 ? it.title.slice(0, 50) + "..." : it.title}</b>
              {it.username}
              <div>
                {n(it.plays ?? it.views ?? 0)} | {it.category}
              </div>
            </div>
          </Link>
        ))}
      </div>
      {tab === "overview" && <Pager page={page} pages={5} href={(n) => `${base}?page=${n}&view=${view}&genre=${encodeURIComponent(genre)}`} />}
    </div>
  );
}
