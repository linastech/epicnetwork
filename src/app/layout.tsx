import "./globals.css";
import { Shell } from "@/components/Shell";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { viewerIsOwner } from "@/lib/owner";
import { ensureSeed } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "epicnetwork",
  description: "Epic Network v1 revival — music, memes, forum, people.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await ensureSeed();
  await viewerIsOwner();
  const me = await getSessionUser();
  let unread = 0;
  if (me) {
    const n = await sql<{ c: string }>(
      "select count(*)::text as c from notifications where user_id = $1 and is_read = false",
      [me.id],
    );
    const m = await sql<{ c: string }>(
      "select count(*)::text as c from messages where to_user = $1 and status = 'unread'",
      [me.id],
    );
    unread = Number(n[0]?.c ?? 0) + Number(m[0]?.c ?? 0);
  }
  return (
    <html lang="en">
      <body>
        <Shell
          me={
            me
              ? {
                  id: me.id,
                  username: me.username,
                  page_link: me.page_link,
                  profile_picture: me.profile_picture,
                  is_staff: me.is_staff,
                }
              : null
          }
          unread={unread}
        >
          {children}
        </Shell>
      </body>
    </html>
  );
}
