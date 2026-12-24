import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSession, csrfOk, hashPassword, passwordIssues } from "@/lib/auth";
import { takeCaptcha } from "@/lib/captcha";
import { sql } from "@/lib/db";
import { ensureSeed } from "@/lib/seed";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  await ensureSeed();
  const f = await request.formData();
  const first = String(f.get("first_name") || "").trim();
  const last = String(f.get("last_name") || "").trim();
  const username = String(f.get("nickname") || "").trim();
  const page = String(f.get("page_link") || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^(www\.)?epicnetwork\.com\/?/, "")
    .replace(/[^a-z0-9-]/g, "");
  const email = String(f.get("email") || "").trim();
  const password = String(f.get("password") || "");
  const repeat = String(f.get("password_repeat") || "");
  const gender = String(f.get("gender") || "");
  const location = String(f.get("location") || "");
  const captcha = String(f.get("captcha") || "");
  const terms = String(f.get("terms") || "");
  const news = String(f.get("newsletter") || "") === "on";
  const day = String(f.get("date_day") || "1");
  const month = String(f.get("date_month") || "January");
  const year = String(f.get("date_year") || "1990");
  const months: Record<string, string> = {
    January: "01", February: "02", March: "03", April: "04", May: "05", June: "06",
    July: "07", August: "08", September: "09", October: "10", November: "11", December: "12",
  };

  if (!first || !last) return fail(request, "name");
  if (!username) return fail(request, "user");
  const takenU = await sql("select id from users where username = $1", [username]);
  if (takenU.length) return fail(request, "user_taken");
  if (!page) return fail(request, "link");
  const takenL = await sql("select id from users where page_link = $1", [page]);
  if (takenL.length) return fail(request, "link_taken");
  if (!email.includes("@") || email.includes(" ")) return fail(request, "email");
  const takenE = await sql("select id from users where email = $1", [email]);
  if (takenE.length) return fail(request, "email_taken");
  const p = passwordIssues(password);
  if (p) return fail(request, "pass");
  if (password !== repeat) return fail(request, "match");
  if (!gender) return fail(request, "gender");
  if (!terms) return fail(request, "terms");
  const jar = await cookies();
  const captchaId = jar.get("en_captcha")?.value;
  if (!(await takeCaptcha(captchaId, captcha))) return fail(request, "captcha");
  jar.set("en_captcha", "", { httpOnly: true, path: "/", maxAge: 0 });

  const birthday = `${year}-${months[month] || "01"}-${day.padStart(2, "0")}`;
  const hue = (username.charCodeAt(0) * 37) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="hsl(${hue} 62% 48%)"/><circle cx="60" cy="46" r="22" fill="#fff" opacity=".9"/><ellipse cx="60" cy="98" rx="36" ry="28" fill="#fff" opacity=".9"/><text x="60" y="54" text-anchor="middle" font-size="22" fill="hsl(${hue} 62% 48%)" font-family="Arial">${username.slice(0, 1).toUpperCase()}</text></svg>`;
  const pic = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  const staffed = await sql<{ c: string }>("select count(*)::text as c from users where is_staff = true");
  const isStaff = Number(staffed[0]?.c ?? 0) === 0;
  const row = await sql<{ id: number }>(
    `insert into users (email, first_name, last_name, username, page_link, password, gender, location, birthday, newsletter, page_name, profile_picture, email_confirmed, is_staff)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,true,$13) returning id`,
    [email, first, last, username, page, hashPassword(password), gender, location, birthday, news, username, pic, isStaff],
  );
  await sql("insert into user_settings (user_id) values ($1)", [row[0].id]);
  await createSession(row[0].id);
  return NextResponse.redirect(new URL("/register/success", request.url), 303);
}

function fail(request: Request, code: string) {
  return NextResponse.redirect(new URL(`/register?e=${code}`, request.url), 303);
}
