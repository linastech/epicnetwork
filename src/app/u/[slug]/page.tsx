import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { ProfileView } from "@/components/ProfileView";

export default async function UserPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const me = await getSessionUser();
  const view = await ProfileView({ slug, section: "all", meId: me?.id ?? null, isStaff: !!me?.is_staff });
  if (!view) notFound();
  return view;
}
