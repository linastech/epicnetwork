import { NextResponse } from "next/server";
import { createSession, csrfOk, verifyPassword } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ensureSeed } from "@/lib/seed";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  await ensureSeed();
  const form = await request.formData();
  const username = String(form.get("username") || "").trim();
  const password = String(form.get("password") || "");
  const rows = await sql<{ id: number; password: string }>(
    "select id, password from users where username = $1 or email = $1",
    [username],
  );
  if (!rows[0] || !verifyPassword(password, rows[0].password)) {
    return NextResponse.redirect(new URL("/login?e=1", request.url), 303);
  }
  await createSession(rows[0].id);
  await sql("update users set logins = logins + 1, last_login = now() where id = $1", [rows[0].id]);
  return NextResponse.redirect(new URL("/", request.url), 303);
}
