import Link from "next/link";
import { sql } from "@/lib/db";
import { n } from "@/lib/format";
import { Mosaic } from "@/components/Mosaic";

export default async function VideosPage() {
  const videos = await sql<{
    id: number;
    title: string;
    image: string;
    views: number;
    username: string;
  }>(
    `select v.id, v.title, v.image, v.views, u.username from videos v join users u on u.id = v.user_id
     where v.privacy = 'public' order by v.featured desc, v.views desc`,
  );
  return (
    <div>
      <Mosaic items={videos.slice(0, 10).map((v) => ({ href: `/video/${v.id}`, image: v.image, title: v.title }))} />
      <h3>Videos</h3>
      <p className="sample">Original video files were not in the Drive salvage. Listings below are sample metadata.</p>
      <div className="cards">
        {videos.map((v) => (
          <Link className="card" href={`/video/${v.id}`} key={v.id}>
            <span className="art">
              <img src={v.image} alt="" />
            </span>
            <div className="meta">
              <b>{v.title}</b>
              {v.username}
              <div>{n(v.views)}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
