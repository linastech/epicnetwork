import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { activity, notify } from "@/lib/site";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  const f = await request.formData();
  const section = String(f.get("section") || "");
  const postId = Number(f.get("post_id"));
  const parentId = Number(f.get("parent_id") || 0);
  const message = String(f.get("message") || "").trim().slice(0, 450);
  if (!section || !postId || !message) {
    return NextResponse.redirect(request.headers.get("referer") || new URL("/", request.url), 303);
  }
  await sql(
    "insert into comments (user_id, section, post_id, parent_id, message) values ($1,$2,$3,$4,$5)",
    [me.id, section, postId, parentId, message],
  );
  if (section === "tracks") await sql("update tracks set comments = comments + 1 where id = $1", [postId]);
  if (section === "memes") await sql("update memes set comments = comments + 1 where id = $1", [postId]);
  if (section === "videos") await sql("update videos set comments = comments + 1 where id = $1", [postId]);
  if (section === "posts") await sql("update posts set comments = comments + 1 where id = $1", [postId]);
  if (section === "forum") {
    await sql("update forum_threads set comments = comments + 1 where id = $1", [postId]);
    await sql(
      "insert into forum_replies (thread_id, user_id, parent_id, body) values ($1,$2,$3,$4)",
      [postId, me.id, parentId, message],
    );
  }
  const ownerQ: Record<string, string> = {
    tracks: "select user_id as id from tracks where id = $1",
    memes: "select user_id as id from memes where id = $1",
    videos: "select user_id as id from videos where id = $1",
    posts: "select user_id as id from posts where id = $1",
    forum: "select user_id as id from forum_threads where id = $1",
  };
  if (ownerQ[section]) {
    const owner = await sql<{ id: number }>(ownerQ[section], [postId]);
    if (owner[0]) {
      await notify(owner[0].id, me.id, "commented", section, postId, "commented");
      await activity(owner[0].id, me.id, "commented", section, postId, "commented");
    }
  }
  return NextResponse.redirect(request.headers.get("referer") || new URL("/", request.url), 303);
}
