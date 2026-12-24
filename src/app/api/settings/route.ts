import { NextResponse } from "next/server";
import { csrfOk, getSessionUser, hashPassword, passwordIssues, verifyPassword } from "@/lib/auth";
import { sql } from "@/lib/db";
import { storeUpload } from "@/lib/media";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  const me = await getSessionUser();
  if (!me) return NextResponse.redirect(new URL("/login", request.url), 303);
  const f = await request.formData();
  const tab = String(f.get("tab") || "overview");

  if (tab === "overview") {
    const first = String(f.get("first_name") || "").trim();
    const last = String(f.get("last_name") || "").trim();
    const pageName = String(f.get("page_name") || "").trim();
    const email = String(f.get("email") || "").trim();
    const gender = String(f.get("gender") || "");
    const description = String(f.get("description") || "");
    const phone = String(f.get("phone") || "");
    const location = String(f.get("location") || "");
    const pageLink = String(f.get("page_link") || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "");
    const interests = String(f.get("interests") || "");
    const work = String(f.get("work_education") || "");
    const day = String(f.get("date_day") || "1").padStart(2, "0");
    const month = String(f.get("date_month") || "January");
    const year = String(f.get("date_year") || "1990");
    const months: Record<string, string> = {
      January: "01", February: "02", March: "03", April: "04", May: "05", June: "06",
      July: "07", August: "08", September: "09", October: "10", November: "11", December: "12",
    };
    const birthday = `${year}-${months[month] || "01"}-${day}`;
    const password = String(f.get("password") || "");
    if (pageLink) {
      const taken = await sql("select id from users where page_link = $1 and id <> $2", [pageLink, me.id]);
      if (taken.length) return NextResponse.redirect(new URL("/settings/overview?e=link", request.url), 303);
    }
    if (email && email !== me.email) {
      const taken = await sql("select id from users where email = $1 and id <> $2", [email, me.id]);
      if (taken.length) return NextResponse.redirect(new URL("/settings/overview?e=email", request.url), 303);
    }
    await sql(
      `update users set first_name=$1, last_name=$2, page_name=$3, email=$4, gender=$5, description=$6,
       phone=$7, location=$8, page_link=$9, birthday=$10, work_education=$11 where id=$12`,
      [first, last, pageName, email || me.email, gender, description, phone, location, pageLink || me.page_link, birthday, work, me.id],
    );
    await sql("update user_settings set interests = $1 where user_id = $2", [interests, me.id]);
    if (password && password !== "Change") {
      if (passwordIssues(password)) {
        return NextResponse.redirect(new URL("/settings/overview?e=pass", request.url), 303);
      }
      await sql("update users set password = $1 where id = $2", [hashPassword(password), me.id]);
    }
    const pic = f.get("profile_picture") as File | null;
    if (pic && pic.size > 0) {
      const saved = await storeUpload(pic, "image");
      if (!saved.ok) {
        return NextResponse.redirect(new URL(`/settings/overview?e=${saved.error}`, request.url), 303);
      }
      await sql("update users set profile_picture = $1 where id = $2", [saved.url, me.id]);
    }
    return NextResponse.redirect(new URL("/settings/overview?ok=1", request.url), 303);
  }

  if (tab === "hide") {
    await sql("update users set hidden = true where id = $1", [me.id]);
    return NextResponse.redirect(new URL("/settings/overview?ok=hidden", request.url), 303);
  }
  if (tab === "close") {
    await sql("update users set hidden = true, email = $1, username = $2, page_link = $3 where id = $4", [
      `closed.${me.id}@epicnetwork.local`,
      `closed${me.id}`,
      `closed${me.id}`,
      me.id,
    ]);
    return NextResponse.redirect(new URL("/api/auth/logout", request.url), 303);
  }

  if (tab === "notifications" || tab === "board" || tab === "email" || tab === "privacy" || tab === "pages") {
    const data: Record<string, string> = {};
    for (const [k, v] of f.entries()) {
      if (k === "tab") continue;
      data[k] = String(v);
    }
    const col = tab === "pages" ? "sharing" : tab;
    await sql(`update user_settings set ${col} = $1::jsonb where user_id = $2`, [JSON.stringify(data), me.id]);
    return NextResponse.redirect(new URL(`/settings/${tab}?ok=1`, request.url), 303);
  }

  if (tab === "password") {
    const current = String(f.get("current") || "");
    const next = String(f.get("next") || "");
    const row = await sql<{ password: string }>("select password from users where id = $1", [me.id]);
    if (!row[0] || !verifyPassword(current, row[0].password)) {
      return NextResponse.redirect(new URL("/settings/overview?e=current", request.url), 303);
    }
    if (passwordIssues(next)) return NextResponse.redirect(new URL("/settings/overview?e=pass", request.url), 303);
    await sql("update users set password = $1 where id = $2", [hashPassword(next), me.id]);
    return NextResponse.redirect(new URL("/settings/overview?ok=1", request.url), 303);
  }

  return NextResponse.redirect(new URL("/settings", request.url), 303);
}
