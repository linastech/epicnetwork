import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { viewerIsOwner } from "@/lib/owner";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me || !(await viewerIsOwner(request))) return NextResponse.json({ error: "staff" }, { status: 403 });
  const f = await request.formData();
  const categoryId = Number(f.get("category_id"));
  const title = String(f.get("title") || "").trim().slice(0, 40);
  const description = String(f.get("description") || "").trim().slice(0, 90);
  if (!categoryId || !title) {
    return NextResponse.redirect(new URL("/control-panel/forum?e=1", request.url), 303);
  }
  await sql("insert into forum_subjects (category_id, title, description) values ($1,$2,$3)", [
    categoryId,
    title,
    description,
  ]);
  return NextResponse.redirect(new URL("/control-panel/forum", request.url), 303);
}
