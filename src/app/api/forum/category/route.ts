import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { viewerIsOwner } from "@/lib/owner";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me || !(await viewerIsOwner(request))) return NextResponse.json({ error: "staff" }, { status: 403 });
  const f = await request.formData();
  const title = String(f.get("title") || "").trim().slice(0, 20);
  if (!title) return NextResponse.redirect(new URL("/control-panel/forum?e=1", request.url), 303);
  const last = await sql<{ n: number }>("select coalesce(max(row_order),0) as n from forum_categories");
  await sql("insert into forum_categories (title, row_order) values ($1,$2)", [title, last[0].n + 1]);
  return NextResponse.redirect(new URL("/control-panel/forum", request.url), 303);
}
