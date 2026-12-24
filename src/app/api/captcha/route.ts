import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { issueCaptcha } from "@/lib/captcha";

export async function GET() {
  const { id, png } = await issueCaptcha();
  const jar = await cookies();
  jar.set("en_captcha", id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 10,
  });
  return new NextResponse(Uint8Array.from(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
