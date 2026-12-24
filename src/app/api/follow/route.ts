import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { activity, notify } from "@/lib/site";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  const body = request.headers.get("content-type")?.includes("json")
    ? await request.json()
    : Object.fromEntries(await request.formData());
  const userId = Number(body.user_id);
  if (!userId || userId === me.id) return NextResponse.json({ error: "bad" }, { status: 400 });
  const existing = await sql<{ id: number }>(
    "select id from relations where user_id = $1 and related_to = $2 and type = 'follow'",
    [me.id, userId],
  );
  if (existing.length) {
    await sql("delete from relations where id = $1", [existing[0].id]);
    await sql("update users set following = greatest(following - 1, 0) where id = $1", [me.id]);
    await sql("update users set followers = greatest(followers - 1, 0) where id = $1", [userId]);
  } else {
    await sql("insert into relations (related_to, user_id, type, status) values ($1,$2,'follow',1)", [
      userId,
      me.id,
    ]);
    await sql("update users set following = following + 1 where id = $1", [me.id]);
    await sql("update users set followers = followers + 1 where id = $1", [userId]);
    await notify(userId, me.id, "follow", "people", me.id, "started following you");
    await activity(userId, me.id, "follow", "people", me.id, "started following you");
  }
  if (request.headers.get("content-type")?.includes("json")) return NextResponse.json({ ok: true });
  return NextResponse.redirect(request.headers.get("referer") || new URL("/", request.url), 303);
}
