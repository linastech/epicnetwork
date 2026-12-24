import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { activity, blocked, notify } from "@/lib/site";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  const f = await request.formData();
  const toName = String(f.get("to") || "").trim();
  const message = String(f.get("message") || "").trim();
  if (!toName || !message) {
    return NextResponse.redirect(new URL("/messages/new?e=1", request.url), 303);
  }
  const to = await sql<{ id: number; username: string }>(
    "select id, username from users where username = $1 or page_link = $1",
    [toName],
  );
  if (!to[0]) return NextResponse.redirect(new URL("/messages/new?e=missing", request.url), 303);
  if (await blocked(me.id, to[0].id)) {
    return NextResponse.redirect(new URL("/messages/new?e=blocked", request.url), 303);
  }
  await sql("insert into messages (from_user, to_user, message, status) values ($1,$2,$3,'unread')", [
    me.id,
    to[0].id,
    message,
  ]);
  await notify(to[0].id, me.id, "messaged", "messages", me.id, "messaged you");
  await activity(to[0].id, me.id, "messaged", "messages", me.id, "messaged you");
  return NextResponse.redirect(new URL(`/messages/with/${to[0].username}`, request.url), 303);
}
