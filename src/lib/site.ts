import { cookies, headers } from "next/headers";
import { createHash } from "node:crypto";
import { redirect } from "next/navigation";
import { getSessionUser, type SessionUser } from "./auth";
import { sql } from "./db";
import { viewerIsOwner } from "./owner";
export { GENRES, KEYS, COUNTRIES, MEME_CATS, REPORT_REASONS, ALPHA } from "./constants";

export async function requireUser(): Promise<SessionUser> {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  return me;
}

export async function requireStaff(): Promise<SessionUser> {
  const me = await requireUser();
  if (!(await viewerIsOwner())) redirect("/");
  return me;
}

export async function viewerKey() {
  const jar = await cookies();
  const session = jar.get("en_session")?.value;
  if (session) return `s:${session.slice(0, 24)}`;
  const h = await headers();
  const raw = `${h.get("user-agent") || ""}|${h.get("x-forwarded-for") || ""}|${h.get("accept-language") || ""}`;
  return `h:${createHash("sha256").update(raw).digest("hex").slice(0, 32)}`;
}

export async function recordView(section: string, postId: number) {
  const key = await viewerKey();
  const exists = await sql(
    "select id from view_log where section = $1 and post_id = $2 and viewer_key = $3",
    [section, postId, key],
  );
  if (exists.length) return false;
  await sql("insert into view_log (section, post_id, viewer_key) values ($1,$2,$3)", [section, postId, key]);
  if (section === "tracks") await sql("update tracks set views = views + 1 where id = $1", [postId]);
  if (section === "memes") await sql("update memes set views = views + 1 where id = $1", [postId]);
  if (section === "videos") await sql("update videos set views = views + 1 where id = $1", [postId]);
  if (section === "forum") await sql("update forum_threads set views = views + 1 where id = $1", [postId]);
  if (section === "users") await sql("update users set views = views + 1 where id = $1", [postId]);
  if (section === "galleries") await sql("update galleries set views = views + 1 where id = $1", [postId]);
  return true;
}

export async function notify(
  userId: number,
  actorId: number,
  action: string,
  section: string,
  sourceId: number,
  body: string,
) {
  if (userId === actorId) return;
  await sql(
    "insert into notifications (type, action, user_id, actor_id, source_id, section, body) values (2,$1,$2,$3,$4,$5,$6)",
    [action, userId, actorId, sourceId, section, body],
  );
}

export async function activity(
  userId: number,
  actorId: number,
  action: string,
  section: string,
  sourceId: number,
  body: string,
) {
  await sql(
    "insert into activities (user_id, actor_id, action, section, source_id, body) values ($1,$2,$3,$4,$5,$6)",
    [userId, actorId, action, section, sourceId, body],
  );
}

export async function relationStatus(meId: number, otherId: number) {
  const rows = await sql<{ type: string; status: number; related_to: number; user_id: number }>(
    `select type, status, related_to, user_id from relations
     where (user_id = $1 and related_to = $2) or (user_id = $2 and related_to = $1)`,
    [meId, otherId],
  );
  const friend = rows.some((r) => r.type === "friend" && r.status === 1);
  const iFollow = rows.some((r) => r.type === "follow" && r.user_id === meId && r.related_to === otherId && r.status === 1);
  const followsMe = rows.some((r) => r.type === "follow" && r.user_id === otherId && r.related_to === meId && r.status === 1);
  const pendingIn = rows.some((r) => r.type === "friend" && r.status === 0 && r.related_to === meId);
  const pendingOut = rows.some((r) => r.type === "friend" && r.status === 0 && r.user_id === meId);
  let label = "";
  if (friend) label = "Friends";
  else if (iFollow) label = "Following";
  else if (followsMe) label = "Follower";
  return { friend, iFollow, followsMe, pendingIn, pendingOut, label };
}

export function canList(privacy: string) {
  return privacy === "public";
}

export async function canSee(
  privacy: string,
  ownerId: number,
  me: SessionUser | null,
): Promise<boolean> {
  if (privacy === "public" || privacy === "with-link") return true;
  if (!me) return false;
  if (me.id === ownerId || me.is_staff) return true;
  const rel = await relationStatus(me.id, ownerId);
  if (privacy === "only-me") return false;
  if (privacy === "friends") return rel.friend;
  if (privacy === "followers") return rel.iFollow || rel.friend;
  return true;
}

export async function blocked(meId: number, otherId: number) {
  const rows = await sql(
    "select 1 from blocks where (user_id = $1 and blocked_id = $2) or (user_id = $2 and blocked_id = $1)",
    [meId, otherId],
  );
  return rows.length > 0;
}

export function form(request: Request) {
  return request.formData();
}

export function back(request: Request, fallback = "/") {
  const referer = request.headers.get("referer");
  try {
    if (referer) return new URL(referer);
  } catch {
    /* ignore */
  }
  return new URL(fallback, request.url);
}

export function wantJson(request: Request) {
  const accept = request.headers.get("accept") || "";
  const xhr = request.headers.get("x-requested-with") === "fetch";
  return accept.includes("application/json") || xhr;
}

