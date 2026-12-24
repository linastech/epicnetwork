import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  const f = await request.formData();
  const id = Number(f.get("id"));
  await sql(
    "update messages set deleted_by = array_append(deleted_by, $1) where id = $2 and (from_user = $1 or to_user = $1) and not ($1 = any(deleted_by))",
    [me.id, id],
  );
  return NextResponse.redirect(request.headers.get("referer") || new URL("/messages", request.url), 303);
}
