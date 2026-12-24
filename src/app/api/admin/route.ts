import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { safeHref } from "@/lib/urls";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me?.is_staff) return NextResponse.json({ error: "staff" }, { status: 403 });
  const f = await request.formData();
  const action = String(f.get("action") || "");

  if (action === "hide-user") {
    await sql("update users set hidden = not hidden where id = $1", [Number(f.get("id"))]);
  }
  if (action === "staff") {
    await sql("update users set is_staff = not is_staff where id = $1", [Number(f.get("id"))]);
  }
  if (action === "feature-track") {
    await sql("update tracks set featured = not featured where id = $1", [Number(f.get("id"))]);
  }
  if (action === "feature-meme") {
    await sql("update memes set featured = not featured where id = $1", [Number(f.get("id"))]);
  }
  if (action === "banner-add") {
    await sql("insert into banners (title, image, link, position) values ($1,$2,$3,$4)", [
      String(f.get("title") || ""),
      String(f.get("image") || ""),
      safeHref(String(f.get("link") || "")),
      Number(f.get("position") || 1),
    ]);
  }
  if (action === "banner-del") {
    await sql("delete from banners where id = $1", [Number(f.get("id"))]);
  }
  if (action === "notice") {
    await sql(
      "insert into site_notices (slug, body) values ($1,$2) on conflict (slug) do update set body = excluded.body",
      [String(f.get("slug") || "upload"), String(f.get("body") || "")],
    );
  }
  return NextResponse.redirect(request.headers.get("referer") || new URL("/control-panel", request.url), 303);
}
