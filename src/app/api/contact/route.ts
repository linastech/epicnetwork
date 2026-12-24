import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  const f = await request.formData();
  await sql(
    "insert into reports (user_id, section, post_id, reason, details) values ($1,'contact',0,$2,$3)",
    [me?.id ?? null, String(f.get("subject") || "contact"), String(f.get("message") || "")],
  );
  return NextResponse.redirect(new URL("/contact?sent=1", request.url), 303);
}
