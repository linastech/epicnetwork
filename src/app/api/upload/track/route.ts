import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { activity } from "@/lib/site";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  const f = await request.formData();
  const fullTitle = String(f.get("full_title") || "").trim();
  const artist = String(f.get("artist_name") || "").trim();
  const title = String(f.get("title") || "").trim() || fullTitle;
  if (!fullTitle || !artist || !title) {
    return NextResponse.redirect(new URL("/upload?e=required", request.url), 303);
  }
  const file = f.get("file") as File | null;
  const art = f.get("artwork") as File | null;
  let filePath = "/sample/track1.wav";
  if (file && file.size > 0) {
    const ext = path.extname(file.name || ".wav") || ".wav";
    const name = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
    await mkdir("public/uploads", { recursive: true });
    await writeFile(path.join("public/uploads", name), Buffer.from(await file.arrayBuffer()));
    filePath = `/uploads/${name}`;
  }
  let image = "";
  if (art && art.size > 0) {
    const buf = Buffer.from(await art.arrayBuffer());
    image = `data:${art.type || "image/jpeg"};base64,${buf.toString("base64")}`;
  }
  const privacy = String(f.get("privacy") || "public");
  const downloadable = String(f.get("downloadable") || "false") === "true" || String(f.get("downloadable")) === "Yes";
  const row = await sql<{ id: number }>(
    `insert into tracks (user_id, image, file_path, title, full_title, artist_name, description, tags, category, privacy, downloadable, bpm, key, buy_link, buy_title, label, label_link, length)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,'0:00') returning id`,
    [
      me.id,
      image,
      filePath,
      title,
      fullTitle,
      artist,
      String(f.get("description") || ""),
      String(f.get("tags") || ""),
      String(f.get("category") || "Electronic"),
      privacy,
      downloadable,
      Number(f.get("bpm") || 0) || null,
      String(f.get("key") || "A"),
      String(f.get("buy_link") || ""),
      String(f.get("buy_title") || ""),
      String(f.get("label") || ""),
      String(f.get("label_link") || ""),
    ],
  );
  await sql("update users set tracks_count = tracks_count + 1 where id = $1", [me.id]);
  await activity(me.id, me.id, "uploaded", "tracks", row[0].id, "uploaded a new track");
  return NextResponse.redirect(new URL(`/track/${row[0].id}`, request.url), 303);
}
