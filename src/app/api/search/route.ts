import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { ensureSeed } from "@/lib/seed";

export async function GET(request: Request) {
  await ensureSeed();
  const { searchParams } = new URL(request.url);
  const q = String(searchParams.get("q") || "").trim();
  if (!q) return NextResponse.json({ suggest: [], results: [] });
  const like = `%${q}%`;
  const tracks = await sql<{ id: number; title: string }>(
    "select id, title from tracks where title ilike $1 limit 5",
    [like],
  );
  const people = await sql<{ id: number; username: string; page_link: string }>(
    "select id, username, page_link from users where username ilike $1 or first_name ilike $1 limit 5",
    [like],
  );
  const threads = await sql<{ id: number; title: string }>(
    "select id, title from forum_threads where title ilike $1 limit 5",
    [like],
  );
  const memes = await sql<{ id: number; title: string }>(
    "select id, title from memes where title ilike $1 limit 5",
    [like],
  );
  const groups = await sql<{ id: number; title: string }>(
    "select id, title from groups where title ilike $1 limit 5",
    [like],
  );
  const suggest = [
    ...tracks.map((t) => ({ type: "Music", title: t.title, href: `/track/${t.id}` })),
    ...memes.map((t) => ({ type: "Images", title: t.title, href: `/meme/${t.id}` })),
    ...people.map((t) => ({ type: "People", title: t.username, href: `/u/${t.page_link}` })),
    ...threads.map((t) => ({ type: "Threads", title: t.title, href: `/forum/thread/${t.id}` })),
    ...groups.map((t) => ({ type: "Groups", title: t.title, href: `/groups/${t.id}` })),
  ];
  return NextResponse.json({ suggest });
}
