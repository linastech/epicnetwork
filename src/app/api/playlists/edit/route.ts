import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { canSee } from "@/lib/site";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  const f = await request.formData();
  const kind = String(f.get("kind") || "playlist");
  const id = Number(f.get("id"));
  const action = String(f.get("action") || "save");
  if (kind === "gallery") {
    const own = await sql("select id from galleries where id = $1 and user_id = $2", [id, me.id]);
    if (!own.length) return NextResponse.redirect(new URL("/", request.url), 303);
    if (action === "delete") {
      await sql("delete from galleries where id = $1", [id]);
      return NextResponse.redirect(new URL("/me/mixes", request.url), 303);
    }
    if (action === "remove") {
      await sql("delete from gallery_memes where gallery_id = $1 and meme_id = $2", [id, Number(f.get("item_id"))]);
    } else {
      await sql("update galleries set title = $1, description = $2 where id = $3", [
        String(f.get("title") || ""),
        String(f.get("description") || ""),
        id,
      ]);
      const link = String(f.get("paste_link") || "");
      const m = link.match(/\/meme\/(\d+)/);
      if (m) {
        const meme = await sql<{ privacy: string; user_id: number }>(
          "select privacy, user_id from memes where id = $1",
          [Number(m[1])],
        );
        if (meme[0] && (await canSee(meme[0].privacy, meme[0].user_id, me))) {
          const pos = await sql<{ n: string }>("select count(*)::text as n from gallery_memes where gallery_id = $1", [id]);
          await sql(
            "insert into gallery_memes (gallery_id, meme_id, position) values ($1,$2,$3) on conflict do nothing",
            [id, Number(m[1]), Number(pos[0].n)],
          );
        }
      }
    }
    return NextResponse.redirect(new URL(`/gallery/${id}`, request.url), 303);
  }
  const own = await sql("select id from playlists where id = $1 and user_id = $2", [id, me.id]);
  if (!own.length) return NextResponse.redirect(new URL("/", request.url), 303);
  if (action === "delete") {
    await sql("delete from playlists where id = $1", [id]);
    return NextResponse.redirect(new URL("/me/mixes", request.url), 303);
  }
  if (action === "remove") {
    await sql("delete from playlist_tracks where playlist_id = $1 and track_id = $2", [id, Number(f.get("item_id"))]);
  } else {
    await sql("update playlists set title = $1, description = $2 where id = $3", [
      String(f.get("title") || ""),
      String(f.get("description") || ""),
      id,
    ]);
    const link = String(f.get("paste_link") || "");
    const m = link.match(/\/track\/(\d+)/);
    if (m) {
      const track = await sql<{ privacy: string; user_id: number }>(
        "select privacy, user_id from tracks where id = $1",
        [Number(m[1])],
      );
      if (track[0] && (await canSee(track[0].privacy, track[0].user_id, me))) {
        const pos = await sql<{ n: string }>("select count(*)::text as n from playlist_tracks where playlist_id = $1", [id]);
        await sql(
          "insert into playlist_tracks (playlist_id, track_id, position) values ($1,$2,$3) on conflict do nothing",
          [id, Number(m[1]), Number(pos[0].n)],
        );
      }
    }
  }
  return NextResponse.redirect(new URL(`/playlist/${id}`, request.url), 303);
}
