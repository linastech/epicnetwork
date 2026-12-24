import Link from "next/link";

export function AdminBar() {
  return (
    <div className="admin-bar">
      <Link href="/control-panel">Overview</Link>
      <Link href="/control-panel/users">Users</Link>
      <Link href="/control-panel/banners">Banners</Link>
      <Link href="/control-panel/forum">Forum</Link>
      <Link href="/control-panel/featured">Featured</Link>
      <Link href="/control-panel/reports">Reports</Link>
      <Link href="/control-panel/notices">Notices</Link>
    </div>
  );
}
