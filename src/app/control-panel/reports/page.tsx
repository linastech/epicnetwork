import { sql } from "@/lib/db";
import { requireStaff } from "@/lib/site";
import { AdminBar } from "@/components/AdminBar";
import { relativeTime } from "@/lib/time";

export default async function Page() {
  await requireStaff();
  const rows = await sql<{
    id: number;
    section: string;
    post_id: number;
    reason: string;
    details: string;
    created_at: string;
  }>("select id, section, post_id, reason, details, created_at::text from reports order by id desc");
  return (
    <div>
      <AdminBar />
      <h3>Reports</h3>
      {rows.length === 0 && <p className="hint">No reports.</p>}
      {rows.map((r) => (
        <div className="feed-item" key={r.id}>
          <div>
            {r.section} #{r.post_id} · {r.reason}
            <div>{r.details}</div>
            <div className="hint">{relativeTime(r.created_at)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
