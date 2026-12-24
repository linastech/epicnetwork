import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { canSee } from "@/lib/site";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  const f = await request.formData();
  const listId = Number(f.get("list_id"));
  const section = String(f.get("section") || "tracks");
  const postId = Number(f.get("post_id"));
  if (section === "memes") {
    const own = await sql("select id from galleries where id = $1 and user_id = $2", [listId, me.id]);
    const meme = await sql<{ privacy: string; user_id: number }>(
      "select privacy, user_id from memes where id = $1",
      [postId],
    );
    if (own.length && meme[0] && (await canSee(meme[0].privacy, meme[0].user_id, me))) {
      const pos = await sql<{ n: string }>("select count(*)::text as n from gallery_memes where gallery_id = $1", [listId]);
      await sql(
        "insert into gallery_memes (gallery_id, meme_id, position) values ($1,$2,$3) on conflict do nothing",
        [listId, postId, Number(pos[0].n)],
      );
    }
    return NextResponse.redirect(new URL(`/gallery/${listId}`, request.url), 303);
  }
  const own = await sql("select id from playlists where id = $1 and user_id = $2", [listId, me.id]);
  const track = await sql<{ privacy: string; user_id: number }>(
    "select privacy, user_id from tracks where id = $1",
    [postId],
  );
  if (own.length && track[0] && (await canSee(track[0].privacy, track[0].user_id, me))) {
    const pos = await sql<{ n: string }>("select count(*)::text as n from playlist_tracks where playlist_id = $1", [
      listId,
    ]);
    await sql(
      "insert into playlist_tracks (playlist_id, track_id, position) values ($1,$2,$3) on conflict do nothing",
      [listId, postId, Number(pos[0].n)],
    );
  }
  return NextResponse.redirect(new URL(`/playlist/${listId}`, request.url), 303);
}
