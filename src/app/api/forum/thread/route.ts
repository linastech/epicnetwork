import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  const f = await request.formData();
  const subjectId = Number(f.get("subject_id"));
  const title = String(f.get("title") || "").trim().slice(0, 90);
  const body = String(f.get("body") || "").trim();
  if (!subjectId || !title || !body) {
    return NextResponse.redirect(new URL("/forum/new?e=1", request.url), 303);
  }
  const row = await sql<{ id: number }>(
    `insert into forum_threads (subject_id, user_id, title, description, body)
     values ($1,$2,$3,$4,$5) returning id`,
    [subjectId, me.id, title, body.slice(0, 180), body],
  );
  await sql("update forum_subjects set threads = threads + 1 where id = $1", [subjectId]);
  return NextResponse.redirect(new URL(`/forum/thread/${row[0].id}`, request.url), 303);
}
