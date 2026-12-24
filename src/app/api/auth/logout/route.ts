import { NextResponse } from "next/server";
import { csrfOk, destroySession } from "@/lib/auth";

export async function POST(request: Request) {
  if (!csrfOk(request)) return NextResponse.json({ error: "csrf" }, { status: 403 });
  await destroySession();
  return NextResponse.redirect(new URL("/", request.url), 303);
}
