import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  const f = await request.formData();
  const action = String(f.get("action") || "create");
  if (action === "join") {
    const id = Number(f.get("id"));
    await sql("insert into group_members (group_id, user_id) values ($1,$2) on conflict do nothing", [id, me.id]);
    await sql("update groups set members = (select count(*) from group_members where group_id = $1) where id = $1", [id]);
    return NextResponse.redirect(new URL(`/groups/${id}`, request.url), 303);
  }
  if (action === "leave") {
    const id = Number(f.get("id"));
    await sql("delete from group_members where group_id = $1 and user_id = $2", [id, me.id]);
    await sql("update groups set members = (select count(*) from group_members where group_id = $1) where id = $1", [id]);
    return NextResponse.redirect(new URL(`/groups/${id}`, request.url), 303);
  }
  const title = String(f.get("title") || "").trim();
  const description = String(f.get("description") || "");
  if (!title) return NextResponse.redirect(new URL("/groups?e=1", request.url), 303);
  const row = await sql<{ id: number }>(
    "insert into groups (user_id, title, description, members) values ($1,$2,$3,1) returning id",
    [me.id, title, description],
  );
  await sql("insert into group_members (group_id, user_id) values ($1,$2)", [row[0].id, me.id]);
  return NextResponse.redirect(new URL(`/groups/${row[0].id}`, request.url), 303);
}
