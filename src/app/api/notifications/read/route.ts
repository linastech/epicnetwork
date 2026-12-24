import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  await sql("update notifications set is_read = true where user_id = $1", [me.id]);
  await sql("update messages set status = 'read' where to_user = $1 and status = 'unread'", [me.id]);
  return NextResponse.redirect(new URL("/notifications", request.url), 303);
}
