import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { ProfileView } from "@/components/ProfileView";

export default async function UserSection({
  params,
}: {
  params: Promise<{ slug: string; section: string }>;
}) {
  const { slug, section } = await params;
  const me = await getSessionUser();
  const view = await ProfileView({ slug, section, meId: me?.id ?? null, isStaff: !!me?.is_staff });
  if (!view) notFound();
  return view;
}
