import { sql } from "@/lib/db";
import { requireStaff } from "@/lib/site";
import { AdminBar } from "@/components/AdminBar";

export default async function Page() {
  await requireStaff();
  const tracks = await sql<{ id: number; title: string; featured: boolean }>(
    "select id, title, featured from tracks order by id desc limit 40",
  );
  const memes = await sql<{ id: number; title: string; featured: boolean }>(
    "select id, title, featured from memes order by id desc limit 40",
  );
  return (
    <div>
      <AdminBar />
      <h3>Featured</h3>
      <h4>Tracks</h4>
      {tracks.map((t) => (
        <form action="/api/admin" method="post" key={t.id} className="subject">
          <div>
            {t.title} {t.featured ? "★" : ""}
          </div>
          <input type="hidden" name="action" value="feature-track" />
          <input type="hidden" name="id" value={t.id} />
          <button className="btn grey" type="submit">
            Toggle
          </button>
        </form>
      ))}
      <h4>Memes</h4>
      {memes.map((t) => (
        <form action="/api/admin" method="post" key={t.id} className="subject">
          <div>
            {t.title} {t.featured ? "★" : ""}
          </div>
          <input type="hidden" name="action" value="feature-meme" />
          <input type="hidden" name="id" value={t.id} />
          <button className="btn grey" type="submit">
            Toggle
          </button>
        </form>
      ))}
    </div>
  );
}
