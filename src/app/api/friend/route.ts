import { NextResponse } from "next/server";
import { csrfOk, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { activity, notify } from "@/lib/site";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  const f = await request.formData();
  const userId = Number(f.get("user_id"));
  const action = String(f.get("action") || "request");
  if (!userId || userId === me.id) return NextResponse.json({ error: "bad" }, { status: 400 });

  if (action === "accept") {
    const pending = await sql<{ id: number }>(
      "select id from relations where type = 'friend' and status = 0 and related_to = $1 and user_id = $2",
      [me.id, userId],
    );
    if (!pending.length) {
      return NextResponse.redirect(request.headers.get("referer") || new URL("/people", request.url), 303);
    }
    await sql("update relations set status = 1 where id = $1", [pending[0].id]);
    const mine = await sql<{ id: number }>(
      "select id from relations where type = 'friend' and user_id = $1 and related_to = $2",
      [me.id, userId],
    );
    if (mine.length) {
      await sql("update relations set status = 1 where id = $1", [mine[0].id]);
    } else {
      await sql("insert into relations (related_to, user_id, type, status) values ($1,$2,'friend',1)", [
        userId,
        me.id,
      ]);
    }
    await sql("update users set friends = friends + 1 where id in ($1,$2)", [me.id, userId]);
    await notify(userId, me.id, "friend", "people", me.id, "accepted your friend request");
  } else if (action === "cancel" || action === "remove") {
    await sql(
      "delete from relations where type = 'friend' and ((user_id = $1 and related_to = $2) or (user_id = $2 and related_to = $1))",
      [me.id, userId],
    );
    if (action === "remove") {
      await sql("update users set friends = greatest(friends - 1, 0) where id in ($1,$2)", [me.id, userId]);
    }
  } else {
    const exists = await sql(
      "select id from relations where type = 'friend' and user_id = $1 and related_to = $2",
      [me.id, userId],
    );
    if (!exists.length) {
      await sql("insert into relations (related_to, user_id, type, status) values ($1,$2,'friend',0)", [
        userId,
        me.id,
      ]);
      await notify(userId, me.id, "friend", "people", me.id, "wants to be your friend");
      await activity(userId, me.id, "friend", "people", me.id, "wants to be your friend");
    }
  }
  return NextResponse.redirect(request.headers.get("referer") || new URL("/people", request.url), 303);
}
