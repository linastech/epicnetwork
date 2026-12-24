import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { n } from "@/lib/format";
import { ActionBar } from "@/components/ActionBar";
import { Mosaic } from "@/components/Mosaic";
import { PlayButton } from "@/components/PlayButton";
import { Pager } from "@/components/Pager";

export default async function PlaylistPage({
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
  const pl = await sql<{
    id: number;
    user_id: number;
    title: string;
    description: string;
    likes: number;
    dislikes: number;
    favorites: number;
    plays: number;
    username: string;
    page_link: string;
  }>(
    `select p.*, u.username, u.page_link from playlists p join users u on u.id = p.user_id where p.id = $1`,
    [id],
  );
  if (!pl[0]) notFound();
  const list = pl[0];
  const tracks = await sql<{
    id: number;
    title: string;
    image: string;
    file_path: string;
    username: string;
  }>(
    `select t.id, t.title, t.image, t.file_path, u.username
     from playlist_tracks pt join tracks t on t.id = pt.track_id join users u on u.id = t.user_id
     where pt.playlist_id = $1 order by pt.position`,
    [id],
  );
  const per = 5;
  const slice = tracks.slice((page - 1) * per, page * per);
  const pages = Math.max(1, Math.ceil(tracks.length / per));
  const mine = me?.id === list.user_id;
  const title = list.title.length > 30 ? list.title.slice(0, 30) + "..." : list.title;
  return (
    <div>
      <Mosaic
        items={tracks.slice(0, 10).map((t) => ({ href: `/track/${t.id}`, image: t.image, title: t.title }))}
      />
      <h3 title={list.title}>{title}</h3>
      <p>
        {n(tracks.length)} tracks featured on <b>{title}</b> · by{" "}
        <Link href={`/u/${list.page_link}`}>{list.username}</Link>
      </p>
      <p>{list.description}</p>
      <p className="hint">
        {n(list.plays)} plays · {n(list.likes)} likes · {n(list.dislikes)} dislikes · {n(list.favorites)} favourites
      </p>
      <ActionBar
        me={!!me}
        section="playlists"
        postId={list.id}
        ownerId={list.user_id}
        likes={list.likes}
        dislikes={list.dislikes}
        favorites={list.favorites}
      />
      {mine && (
        <p>
          <Link href={`/playlist/${id}?edit=1`}>Edit</Link>
        </p>
      )}
      {mine && edit && (
        <form className="form" action="/api/playlists/edit" method="post" style={{ maxWidth: 480 }}>
          <input type="hidden" name="kind" value="playlist" />
          <input type="hidden" name="id" value={id} />
          <input name="title" defaultValue={list.title} />
          <textarea name="description" defaultValue={list.description} />
          <input name="paste_link" placeholder="Paste track link /track/1" />
          <div className="row2">
            <button className="btn" type="submit">
              Save
            </button>
            <button className="btn grey" type="submit" name="action" value="delete">
              Delete Playlist
            </button>
          </div>
        </form>
      )}
      {slice.map((t) => (
        <div className="feed-item" key={t.id}>
          <img src={t.image} alt="" />
          <div>
            <Link href={`/track/${t.id}`}>{t.title}</Link>
            <div className="hint">{t.username}</div>
          </div>
          <PlayButton id={t.id} title={t.title} src={t.file_path} cover={t.image} artist={t.username} />
          {mine && edit && (
            <form action="/api/playlists/edit" method="post">
              <input type="hidden" name="kind" value="playlist" />
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="action" value="remove" />
              <input type="hidden" name="item_id" value={t.id} />
              <button className="btn grey" type="submit">
                Remove
              </button>
            </form>
          )}
        </div>
      ))}
      <Pager page={page} pages={pages} href={(n) => `/playlist/${id}?page=${n}`} />
    </div>
  );
}
