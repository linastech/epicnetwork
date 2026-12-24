import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export default async function NewThread({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; e?: string }>;
}) {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  const { subject, e } = await searchParams;
  const subjects = await sql<{ id: number; title: string; cat: string }>(
    `select s.id, s.title, c.title as cat from forum_subjects s join forum_categories c on c.id = s.category_id order by c.row_order, s.id`,
  );
  return (
    <form className="form" action="/api/forum/thread" method="post" style={{ maxWidth: 560 }}>
      <h3>New thread</h3>
      {e && <p className="hint bad">Title and body are required</p>}
      <label>Subject</label>
      <select name="subject_id" defaultValue={subject || subjects[0]?.id}>
        {subjects.map((s) => (
          <option key={s.id} value={s.id}>
            {s.cat} / {s.title}
          </option>
        ))}
      </select>
      <label>Title</label>
      <input name="title" maxLength={90} required />
      <label>Body</label>
      <textarea name="body" required />
      <button className="btn" type="submit">
        Post thread
      </button>
    </form>
  );
}
