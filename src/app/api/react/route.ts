import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { activity, notify, wantJson } from "@/lib/site";

const TABLES: Record<string, string> = {
  tracks: "tracks",
  memes: "memes",
  videos: "videos",
  playlists: "playlists",
  galleries: "galleries",
  forum: "forum_threads",
  posts: "posts",
  comments: "comments",
  replies: "forum_replies",
};

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "auth" }, { status: 401 });
  const body = request.headers.get("content-type")?.includes("json")
    ? await request.json()
    : Object.fromEntries(await request.formData());
  const section = String(body.section || "");
  const postId = Number(body.post_id);
  const kind = String(body.kind || "");
  if (!TABLES[section] || !postId || !["like", "dislike", "favorite"].includes(kind)) {
    return NextResponse.json({ error: "bad" }, { status: 400 });
  }
  const existing = await sql<{ id: number; kind: string }>(
    "select id, kind from reactions where user_id = $1 and section = $2 and post_id = $3 and kind = $4",
    [me.id, section, postId, kind],
  );
  const table = TABLES[section];
  const col = kind === "favorite" ? "favorites" : kind === "dislike" ? "dislikes" : "likes";
  if (existing.length) {
    await sql("delete from reactions where id = $1", [existing[0].id]);
    await sql(`update ${table} set ${col} = greatest(${col} - 1, 0) where id = $1`, [postId]);
  } else {
    if (kind === "like" || kind === "dislike") {
      const other = kind === "like" ? "dislike" : "like";
      const opp = await sql<{ id: number }>(
        "select id from reactions where user_id = $1 and section = $2 and post_id = $3 and kind = $4",
        [me.id, section, postId, other],
      );
      if (opp.length) {
        await sql("delete from reactions where id = $1", [opp[0].id]);
        const otherCol = other === "dislike" ? "dislikes" : "likes";
        await sql(`update ${table} set ${otherCol} = greatest(${otherCol} - 1, 0) where id = $1`, [postId]);
      }
    }
    await sql("insert into reactions (user_id, section, post_id, kind) values ($1,$2,$3,$4)", [
      me.id,
      section,
      postId,
      kind,
    ]);
    await sql(`update ${table} set ${col} = ${col} + 1 where id = $1`, [postId]);
    const owner = await ownerId(section, postId);
    if (owner) {
      await notify(owner, me.id, kind, section, postId, `${kind}d your ${section.replace(/s$/, "")}`);
      await activity(owner, me.id, kind, section, postId, `${kind}d a ${section.replace(/s$/, "")}`);
    }
  }
  if (wantJson(request) || request.headers.get("content-type")?.includes("json")) {
    return NextResponse.json({ ok: true });
  }
  return NextResponse.redirect(request.headers.get("referer") || new URL("/", request.url), 303);
}

async function ownerId(section: string, id: number) {
  const map: Record<string, string> = {
    tracks: "select user_id as id from tracks where id = $1",
    memes: "select user_id as id from memes where id = $1",
    videos: "select user_id as id from videos where id = $1",
    playlists: "select user_id as id from playlists where id = $1",
    galleries: "select user_id as id from galleries where id = $1",
    forum: "select user_id as id from forum_threads where id = $1",
    posts: "select user_id as id from posts where id = $1",
    comments: "select user_id as id from comments where id = $1",
    replies: "select user_id as id from forum_replies where id = $1",
  };
  const q = map[section];
  if (!q) return 0;
  const rows = await sql<{ id: number }>(q, [id]);
  return rows[0]?.id ?? 0;
}
