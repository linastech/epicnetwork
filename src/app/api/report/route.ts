import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  const f = await request.formData();
  await sql(
    "insert into reports (user_id, section, post_id, reason, details) values ($1,$2,$3,$4,$5)",
    [me?.id ?? null, String(f.get("section") || ""), Number(f.get("post_id")), String(f.get("reason") || ""), String(f.get("details") || "")],
  );
  return NextResponse.redirect(new URL("/copyright?sent=1", request.url), 303);
}
