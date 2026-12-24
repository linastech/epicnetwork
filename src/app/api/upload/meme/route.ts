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
  const title = String(f.get("title") || "").trim();
  if (!title) return NextResponse.redirect(new URL("/upload?e=required", request.url), 303);
  const file = f.get("file") as File | null;
  let image = "";
  if (file && file.size > 0) {
    const mime = file.type || "image/jpeg";
    if (mime.startsWith("image/")) {
      const ext = path.extname(file.name || ".jpg") || ".jpg";
      const name = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
      await mkdir("public/uploads", { recursive: true });
      await writeFile(path.join("public/uploads", name), Buffer.from(await file.arrayBuffer()));
      image = `/uploads/${name}`;
    }
  }
  const row = await sql<{ id: number }>(
    `insert into memes (user_id, image, title, description, tags, category, privacy, downloadable)
     values ($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
    [
      me.id,
      image,
      title,
      String(f.get("description") || ""),
      String(f.get("tags") || ""),
      String(f.get("category") || "Funny"),
      String(f.get("privacy") || "public"),
      String(f.get("downloadable") || "false") === "true",
    ],
  );
  await sql("update users set images_count = images_count + 1 where id = $1", [me.id]);
  await activity(me.id, me.id, "uploaded", "memes", row[0].id, "uploaded a new meme");
  return NextResponse.redirect(new URL(`/meme/${row[0].id}`, request.url), 303);
}
