import { sql } from "@/lib/db";
import { requireStaff } from "@/lib/site";
import { AdminBar } from "@/components/AdminBar";

export default async function Page() {
  await requireStaff();
  const cats = await sql<{ id: number; title: string }>("select id, title from forum_categories order by row_order");
  const subjects = await sql<{ id: number; title: string; category_id: number }>(
    "select id, title, category_id from forum_subjects",
  );
  return (
    <div>
      <AdminBar />
      <h3>Forum</h3>
      {cats.map((c) => (
        <div key={c.id}>
          <div className="cat-title">{c.title}</div>
          {subjects
            .filter((s) => s.category_id === c.id)
            .map((s) => (
              <div className="hint" key={s.id}>
                {s.title}
              </div>
            ))}
        </div>
      ))}
      <form className="form" action="/api/forum/category" method="post" style={{ maxWidth: 360, marginTop: 16 }}>
        <input name="title" placeholder="New category" required />
        <button className="btn" type="submit">
          Add category
        </button>
      </form>
      <form className="form" action="/api/forum/subject" method="post" style={{ maxWidth: 360, marginTop: 16 }}>
        <select name="category_id">
          {cats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <input name="title" placeholder="Subject title" required />
        <input name="description" placeholder="Description" />
        <button className="btn" type="submit">
          Add subject
        </button>
      </form>
    </div>
  );
}
