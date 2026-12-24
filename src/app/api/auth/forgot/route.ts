import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { csrfOk } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ensureSeed } from "@/lib/seed";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  await ensureSeed();
  const f = await request.formData();
  const email = String(f.get("email") || "").trim();
  const rows = await sql<{ id: number }>("select id from users where email = $1 or username = $1", [email]);
  if (!rows[0]) return NextResponse.redirect(new URL("/forgot-password?sent=1", request.url), 303);
  const token = randomBytes(16).toString("hex");
  await sql("delete from password_resets where user_id = $1", [rows[0].id]);
  await sql("insert into password_resets (user_id, token, expires_at) values ($1,$2, now() + interval '2 hours')", [
    rows[0].id,
    token,
  ]);
  return NextResponse.redirect(new URL(`/forgot-password/sent?t=${token}`, request.url), 303);
}
