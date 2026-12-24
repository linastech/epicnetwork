import { NextResponse } from "next/server";
import { csrfOk } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  await ensureSeed();
  return NextResponse.redirect(new URL("/forgot-password/sent", request.url), 303);
}
