import { NextResponse } from "next/server";
import { csrfOk, hashPassword, passwordIssues } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const f = await request.formData();
  const token = String(f.get("token") || "");
  const password = String(f.get("password") || "");
  if (passwordIssues(password)) {
    return NextResponse.redirect(new URL(`/reset-password?t=${token}&e=pass`, request.url), 303);
  }
  const rows = await sql<{ user_id: number }>(
    "select user_id from password_resets where token = $1 and expires_at > now()",
    [token],
  );
  if (!rows[0]) return NextResponse.redirect(new URL("/forgot-password?e=expired", request.url), 303);
  await sql("update users set password = $1 where id = $2", [hashPassword(password), rows[0].user_id]);
  await sql("delete from password_resets where user_id = $1", [rows[0].user_id]);
  return NextResponse.redirect(new URL("/login?reset=1", request.url), 303);
}
