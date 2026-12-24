import { NextResponse } from "next/server";
import { readMedia } from "@/lib/media";

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const file = await readMedia(name);
  if (!file) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(Uint8Array.from(file.bytes), {
    headers: {
      "Content-Type": file.mime,
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": `inline; filename="${name}"`,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
