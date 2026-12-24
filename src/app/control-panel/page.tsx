import Link from "next/link";
import { sql } from "@/lib/db";
import { requireStaff } from "@/lib/site";

export default async function ControlPanel() {
  await requireStaff();
  const users = await sql<{ c: string }>("select count(*)::text as c from users");
  const tracks = await sql<{ c: string }>("select count(*)::text as c from tracks");
  const memes = await sql<{ c: string }>("select count(*)::text as c from memes");
  const reports = await sql<{ c: string }>("select count(*)::text as c from reports");
  return (
    <div>
      <div className="admin-bar">
        <Link href="/control-panel">Overview</Link>
        <Link href="/control-panel/users">Users</Link>
        <Link href="/control-panel/banners">Banners</Link>
        <Link href="/control-panel/forum">Forum</Link>
        <Link href="/control-panel/featured">Featured</Link>
        <Link href="/control-panel/reports">Reports</Link>
        <Link href="/control-panel/notices">Notices</Link>
      </div>
      <h3>Control panel</h3>
      <p>Users {users[0].c} · Tracks {tracks[0].c} · Memes {memes[0].c} · Reports {reports[0].c}</p>
    </div>
  );
}
