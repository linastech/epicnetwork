import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function GET() {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ lists: [] });
  const lists = await sql<{ id: number; title: string }>(
    "select id, title from playlists where user_id = $1 order by id desc",
    [me.id],
  );
  const gals = await sql<{ id: number; title: string }>(
    "select id, title from galleries where user_id = $1 order by id desc",
    [me.id],
  );
  return NextResponse.json({ lists: [...lists, ...gals] });
}
