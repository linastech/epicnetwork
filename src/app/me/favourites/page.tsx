import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { ProfileView } from "@/components/ProfileView";

export default async function Page() {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  return ProfileView({ slug: me.page_link, section: "favourites", meId: me.id, isStaff: me.is_staff });
}
