import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  const f = await request.formData();
  const id = Number(f.get("user_id"));
  const action = String(f.get("action") || "block");
  if (action === "unblock") {
    await sql("delete from blocks where user_id = $1 and blocked_id = $2", [me.id, id]);
  } else {
    await sql("insert into blocks (user_id, blocked_id) values ($1,$2) on conflict do nothing", [me.id, id]);
    await sql(
      "delete from relations where (user_id = $1 and related_to = $2) or (user_id = $2 and related_to = $1)",
      [me.id, id],
    );
  }
  return NextResponse.redirect(request.headers.get("referer") || new URL("/people", request.url), 303);
}
