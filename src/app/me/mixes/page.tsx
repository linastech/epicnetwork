import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export default async function MixesPage() {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  const lists = await sql<{ id: number; title: string }>("select id, title from playlists where user_id = $1", [me.id]);
  const gals = await sql<{ id: number; title: string }>("select id, title from galleries where user_id = $1", [me.id]);
  return (
    <div>
      <h3>Mixes</h3>
      <div className="row2" style={{ maxWidth: 640 }}>
        <form className="form" action="/api/playlists" method="post">
          <h4>New Playlist</h4>
          <input type="hidden" name="kind" value="playlist" />
          <input name="title" placeholder="Playlist title" required />
          <textarea name="description" placeholder="Description" />
          <button className="btn" type="submit">
            Save
          </button>
        </form>
        <form className="form" action="/api/playlists" method="post">
          <h4>New Gallery</h4>
          <input type="hidden" name="kind" value="gallery" />
          <input name="title" placeholder="Gallery title" required />
          <textarea name="description" placeholder="Description" />
          <button className="btn" type="submit">
            Save
          </button>
        </form>
      </div>
      <h4>Playlists</h4>
      {lists.map((l) => (
        <p key={l.id}>
          <Link href={`/playlist/${l.id}`}>{l.title}</Link>
        </p>
      ))}
      <h4>Galleries</h4>
      {gals.map((l) => (
        <p key={l.id}>
          <Link href={`/gallery/${l.id}`}>{l.title}</Link>
        </p>
      ))}
    </div>
  );
}
