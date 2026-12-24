import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  const f = await request.formData();
  const kind = String(f.get("kind") || "playlist");
  const title = String(f.get("title") || "").trim();
  const description = String(f.get("description") || "");
  if (!title) return NextResponse.redirect(new URL("/me/mixes?e=1", request.url), 303);
  if (kind === "gallery") {
    const row = await sql<{ id: number }>(
      "insert into galleries (user_id, title, description) values ($1,$2,$3) returning id",
      [me.id, title, description],
    );
    return NextResponse.redirect(new URL(`/gallery/${row[0].id}`, request.url), 303);
  }
  const row = await sql<{ id: number }>(
    "insert into playlists (user_id, title, description) values ($1,$2,$3) returning id",
    [me.id, title, description],
  );
  return NextResponse.redirect(new URL(`/playlist/${row[0].id}`, request.url), 303);
}
