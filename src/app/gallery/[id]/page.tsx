import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { n } from "@/lib/format";
import { recordView } from "@/lib/site";
import { ActionBar } from "@/components/ActionBar";
import { Mosaic } from "@/components/Mosaic";
import { Pager } from "@/components/Pager";

export default async function GalleryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string; edit?: string }>;
}) {
  const { id } = await params;
  const { page: p, edit } = await searchParams;
  const page = Math.max(1, Number(p || 1));
  const me = await getSessionUser();
  const g = await sql<{
    id: number;
    user_id: number;
    title: string;
    description: string;
    likes: number;
    dislikes: number;
    favorites: number;
    views: number;
    username: string;
    page_link: string;
  }>(`select g.*, u.username, u.page_link from galleries g join users u on u.id = g.user_id where g.id = $1`, [id]);
  if (!g[0]) notFound();
  await recordView("galleries", g[0].id);
  const memes = await sql<{ id: number; title: string; image: string }>(
    `select m.id, m.title, m.image from gallery_memes gm join memes m on m.id = gm.meme_id
     where gm.gallery_id = $1 order by gm.position`,
    [id],
  );
  const per = 6;
  const slice = memes.slice((page - 1) * per, page * per);
  const pages = Math.max(1, Math.ceil(memes.length / per));
  const mine = me?.id === g[0].user_id;
  const title = g[0].title.length > 30 ? g[0].title.slice(0, 30) + "..." : g[0].title;
  return (
    <div>
      <Mosaic items={memes.slice(0, 10).map((m) => ({ href: `/meme/${m.id}`, image: m.image, title: m.title }))} />
      <h3 title={g[0].title}>{title}</h3>
      <p>
        {n(memes.length)} memes featured on <b>{title}</b> · by{" "}
        <Link href={`/u/${g[0].page_link}`}>{g[0].username}</Link>
      </p>
      <p>{g[0].description}</p>
      <ActionBar
        me={!!me}
        section="galleries"
        postId={g[0].id}
        ownerId={g[0].user_id}
        likes={g[0].likes}
        dislikes={g[0].dislikes}
        favorites={g[0].favorites}
      />
      {mine && <Link href={`/gallery/${id}?edit=1`}>Edit</Link>}
      {mine && edit && (
        <form className="form" action="/api/playlists/edit" method="post" style={{ maxWidth: 480 }}>
          <input type="hidden" name="kind" value="gallery" />
          <input type="hidden" name="id" value={id} />
          <input name="title" defaultValue={g[0].title} />
          <textarea name="description" defaultValue={g[0].description} />
          <input name="paste_link" placeholder="Paste meme link /meme/1" />
          <div className="row2">
            <button className="btn" type="submit">
              Save
            </button>
            <button className="btn grey" type="submit" name="action" value="delete">
              Delete Gallery
            </button>
          </div>
        </form>
      )}
      <div className="cards" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        {slice.map((m) => (
          <Link className="card" href={`/meme/${m.id}`} key={m.id}>
            <span className="art">
              <img src={m.image} alt="" />
            </span>
            <div className="meta">
              <b>{m.title}</b>
            </div>
          </Link>
        ))}
      </div>
      <Pager page={page} pages={pages} href={(n) => `/gallery/${id}?page=${n}`} />
    </div>
  );
}
