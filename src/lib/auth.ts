import { cookies } from "next/headers";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { sql } from "./db";
import { viewerIsOwner } from "./owner";
import { ensureSeed } from "./seed";

export type SessionUser = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  username: string;
  page_link: string;
  profile_picture: string;
  gender: string;
  location: string;
  description: string;
  is_staff: boolean;
  birthday: string | null;
};

const COOKIE = "en_session";

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 32).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const next = scryptSync(password, parts[1], 32);
  const prev = Buffer.from(parts[2], "hex");
  if (next.length !== prev.length) return false;
  return timingSafeEqual(next, prev);
}

export function passwordIssues(password: string) {
  const letters = (password.match(/[A-Za-z]/g) || []).length;
  const numbers = (password.match(/[0-9]/g) || []).length;
  if (/\s/.test(password) || /[^A-Za-z0-9]/.test(password)) {
    return "No spaces or symbols in your password";
  }
  if (letters < 6) return "Too short";
  if (numbers < 1) return "You need to include at least 1 number";
  return "";
}

export function passwordStrength(password: string) {
  if (password.length >= 12 && /[0-9]/.test(password) && /[A-Z]/.test(password)) return "Strong";
  if (password.length >= 8 && /[0-9]/.test(password)) return "Normal";
  return "Weak";
}

export async function getSessionUser(): Promise<SessionUser | null> {
  await ensureSeed();
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const rows = await sql<SessionUser & { expires_at: string }>(
    `select u.id, u.email, u.first_name, u.last_name, u.username, u.page_link, u.profile_picture,
            u.gender, u.location, u.description, u.is_staff, u.birthday::text as birthday, t.expires_at
     from user_tokens t join users u on u.id = t.user_id
     where t.token = $1 and t.expires_at > now() and u.hidden = false`,
    [shaToken(token)],
  );
  const user = rows[0] ?? null;
  if (user) {
    await sql("update users set last_activity = now() where id = $1", [user.id]);
    user.is_staff = await viewerIsOwner();
  }
  return user;
}

export async function createSession(userId: number) {
  const token = randomBytes(24).toString("hex");
  await sql(
    "insert into user_tokens (user_id, token, expires_at) values ($1,$2, now() + interval '30 days')",
    [userId, shaToken(token)],
  );
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await sql("delete from user_tokens where token = $1", [shaToken(token)]);
  jar.set(COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export function csrfOk(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (!site) {
    const origin = request.headers.get("origin");
    return Boolean(origin);
  }
  return false;
}

export function shaToken(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
