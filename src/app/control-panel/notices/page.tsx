import { sql } from "@/lib/db";
import { requireStaff } from "@/lib/site";
import { AdminBar } from "@/components/AdminBar";

export default async function Page() {
  await requireStaff();
  const notice = await sql<{ body: string }>("select body from site_notices where slug = 'upload'");
  return (
    <div>
      <AdminBar />
      <h3>Upload notice</h3>
      <form className="form" action="/api/admin" method="post" style={{ maxWidth: 560 }}>
        <input type="hidden" name="action" value="notice" />
        <input type="hidden" name="slug" value="upload" />
        <textarea name="body" defaultValue={notice[0]?.body || ""} />
        <button className="btn" type="submit">
          Save
        </button>
      </form>
    </div>
  );
}
