import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { UploadClient } from "@/components/UploadClient";

export default async function UploadPage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string }>;
}) {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  const { e } = await searchParams;
  const notice = await sql<{ body: string }>("select body from site_notices where slug = 'upload'");
  return (
    <UploadClient
      error={e}
      notice={
        notice[0]?.body ||
        "Important: You must own all of the rights for the content you upload or have a permission from the rights holders."
      }
    />
  );
}
