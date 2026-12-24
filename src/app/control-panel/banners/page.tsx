import { sql } from "@/lib/db";
import { requireStaff } from "@/lib/site";
import { AdminBar } from "@/components/AdminBar";

export default async function Page() {
  await requireStaff();
  const banners = await sql<{ id: number; title: string; link: string; position: number }>(
    "select id, title, link, position from banners order by position",
  );
  return (
    <div>
      <AdminBar />
      <h3>Banners</h3>
      {banners.map((b) => (
        <div className="subject" key={b.id}>
          <div>
            {b.title} · {b.link}
          </div>
          <form action="/api/admin" method="post">
            <input type="hidden" name="action" value="banner-del" />
            <input type="hidden" name="id" value={b.id} />
            <button className="btn grey" type="submit">
              Delete
            </button>
          </form>
        </div>
      ))}
      <form className="form" action="/api/admin" method="post" style={{ maxWidth: 400, marginTop: 16 }}>
        <input type="hidden" name="action" value="banner-add" />
        <input name="title" placeholder="Title" required />
        <input name="image" placeholder="Image URL or data URI" />
        <input name="link" placeholder="/music" />
        <input name="position" type="number" defaultValue={1} />
        <button className="btn" type="submit">
          Add banner
        </button>
      </form>
    </div>
  );
}
