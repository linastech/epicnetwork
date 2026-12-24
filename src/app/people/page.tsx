import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ALPHA, relationStatus } from "@/lib/site";
import { Mosaic } from "@/components/Mosaic";
import { Pager } from "@/components/Pager";

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<{ letter?: string; page?: string; q?: string }>;
}) {
  const me = await getSessionUser();
  const { letter: L, page: p, q } = await searchParams;
  const letter = (L || "a").toLowerCase();
  const page = Math.max(1, Number(p || 1));
  const per = 24;
  const like = `${letter}%`;
  const people = me
    ? await sql<{
        id: number;
        username: string;
        first_name: string;
        last_name: string;
        page_link: string;
        profile_picture: string;
      }>(
        `select distinct u.id, u.username, u.first_name, u.last_name, u.page_link, u.profile_picture
         from users u
         join relations r on (r.user_id = $1 and r.related_to = u.id) or (r.related_to = $1 and r.user_id = u.id)
         where u.hidden = false and (lower(u.username) like $2 or lower(u.first_name) like $2 or lower(u.last_name) like $2)
         order by u.username limit $3 offset $4`,
        [me.id, like, per, (page - 1) * per],
      )
    : await sql<{
        id: number;
        username: string;
        first_name: string;
        last_name: string;
        page_link: string;
        profile_picture: string;
      }>(
        `select id, username, first_name, last_name, page_link, profile_picture from users
         where hidden = false and (lower(username) like $1 or lower(first_name) like $1 or lower(last_name) like $1)
         order by username limit $2 offset $3`,
        [like, per, (page - 1) * per],
      );
  const countQ = me
    ? await sql<{ c: string }>(
        `select count(distinct u.id)::text as c from users u
         join relations r on (r.user_id = $1 and r.related_to = u.id) or (r.related_to = $1 and r.user_id = u.id)
         where u.hidden = false and (lower(u.username) like $2 or lower(u.first_name) like $2 or lower(u.last_name) like $2)`,
        [me.id, like],
      )
    : await sql<{ c: string }>(
        "select count(*)::text as c from users where hidden = false and (lower(username) like $1 or lower(first_name) like $1 or lower(last_name) like $1)",
        [like],
      );
  const pages = Math.max(1, Math.ceil(Number(countQ[0].c) / per));
  const header = await sql<{ username: string; page_link: string; profile_picture: string }>(
    "select username, page_link, profile_picture from users where hidden = false order by last_activity desc nulls last limit 10",
  );
  const online = await sql<{
    username: string;
    page_link: string;
    profile_picture: string;
    id: number;
  }>(
    `select id, username, page_link, profile_picture from users
     where hidden = false and last_activity > now() - interval '15 minutes'
     order by last_activity desc`,
  );
  const filteredOnline = q
    ? online.filter((o) => o.username.toLowerCase().includes(q.toLowerCase()))
    : online;

  const withRel = [];
  for (const person of people) {
    const rel = me ? await relationStatus(me.id, person.id) : { label: "" };
    withRel.push({ ...person, label: rel.label || "People" });
  }

  return (
    <div>
      <Mosaic
        items={header.map((h) => ({ href: `/u/${h.page_link}`, image: h.profile_picture, title: h.username }))}
      />
      <div className="two-col">
        <div>
          <h3>People</h3>
          <div className="alpha">
            {ALPHA.map((a) => (
              <Link key={a} className={letter === a ? "active" : ""} href={`/people?letter=${a}`}>
                {a.toUpperCase()}
              </Link>
            ))}
          </div>
          <div className="people-grid">
            {withRel.map((p) => (
              <div className="person" key={p.id}>
                <Link href={`/u/${p.page_link}`}>
                  <img src={p.profile_picture} alt="" />
                </Link>
                <div>
                  <Link href={`/u/${p.page_link}`}>
                    {p.first_name} {p.last_name}
                  </Link>
                  <div className="hint">{p.label}</div>
                </div>
              </div>
            ))}
            {withRel.length === 0 && (
              <p className="hint">
                {me
                  ? "No contacts on this letter. Follow people or add friends, or browse as a guest to see everyone."
                  : "No people on this letter."}{" "}
                <Link href={`/people?letter=a`}>A</Link>
              </p>
            )}
          </div>
          <Pager page={page} pages={pages} href={(n) => `/people?letter=${letter}&page=${n}`} />
        </div>
        <aside>
          <div>Online ({online.length})</div>
          <form className="form" action="/people" method="get">
            <input type="hidden" name="letter" value={letter} />
            <input name="q" defaultValue={q} placeholder="Search" />
          </form>
          <div className="online">
            {filteredOnline.map((o) => (
              <div className="person" key={o.username} style={{ marginBottom: 8 }}>
                <img src={o.profile_picture} alt="" />
                <Link href={`/u/${o.page_link}`}>{o.username}</Link>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
