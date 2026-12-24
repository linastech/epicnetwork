import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { n } from "@/lib/format";

export default async function AnalyticsPage() {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  const tracks = await sql<{ title: string; plays: number; views: number; likes: number; comments: number }>(
    "select title, plays, views, likes, comments from tracks where user_id = $1 order by plays desc",
    [me.id],
  );
  const memes = await sql<{ title: string; views: number; likes: number; comments: number }>(
    "select title, views, likes, comments from memes where user_id = $1 order by views desc",
    [me.id],
  );
  const totals = await sql<{ views: number; plays: number; followers: number }>(
    "select views, plays, followers from users where id = $1",
    [me.id],
  );
  return (
    <div>
      <h3>Analytics</h3>
      <p>
        Views {n(totals[0]?.views)} · Plays {n(totals[0]?.plays)} · Followers {n(totals[0]?.followers)}
      </p>
      <h4>Tracks</h4>
      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Plays</th>
            <th>Views</th>
            <th>Likes</th>
            <th>Comments</th>
          </tr>
        </thead>
        <tbody>
          {tracks.map((t) => (
            <tr key={t.title}>
              <td>{t.title}</td>
              <td>{n(t.plays)}</td>
              <td>{n(t.views)}</td>
              <td>{n(t.likes)}</td>
              <td>{n(t.comments)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h4>Memes</h4>
      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Views</th>
            <th>Likes</th>
            <th>Comments</th>
          </tr>
        </thead>
        <tbody>
          {memes.map((t) => (
            <tr key={t.title}>
              <td>{t.title}</td>
              <td>{n(t.views)}</td>
              <td>{n(t.likes)}</td>
              <td>{n(t.comments)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
