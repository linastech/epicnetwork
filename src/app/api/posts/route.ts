import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { activity } from "@/lib/site";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  const f = await request.formData();
  const message = String(f.get("message") || "").trim();
  const kind = String(f.get("kind") || "board");
  const title = String(f.get("title") || "");
  if (!message) return NextResponse.redirect(request.headers.get("referer") || new URL("/", request.url), 303);
  const row = await sql<{ id: number }>(
    "insert into posts (user_id, kind, title, message) values ($1,$2,$3,$4) returning id",
    [me.id, kind, title, message],
  );
  await activity(me.id, me.id, "posted", kind, row[0].id, kind === "blog" ? "wrote a blog post" : "posted on the board");
  const dest = kind === "blog" ? `/blog/${row[0].id}` : `/u/${me.page_link}`;
  return NextResponse.redirect(new URL(dest, request.url), 303);
}
