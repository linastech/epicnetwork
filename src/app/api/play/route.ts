import { NextResponse } from "next/server";
import { csrfOk } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const id = Number(body.id);
  if (!id) return NextResponse.json({ error: "bad" }, { status: 400 });
  await sql("update tracks set plays = plays + 1 where id = $1", [id]);
  const owner = await sql<{ user_id: number }>("select user_id from tracks where id = $1", [id]);
  if (owner[0]) await sql("update users set plays = plays + 1 where id = $1", [owner[0].user_id]);
  return NextResponse.json({ ok: true });
}
