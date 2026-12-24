"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { safeAssetHref, safeHttpHref } from "@/lib/urls";

export function ActionBar({
  me,
  section,
  postId,
  ownerId,
  liked,
  disliked,
  favorited,
  likes,
  dislikes,
  favorites,
  downloadHref,
  buyHref,
  buyTitle,
  canDownload,
}: {
  me: boolean;
  section: string;
  postId: number;
  ownerId: number;
  liked?: boolean;
  disliked?: boolean;
  favorited?: boolean;
  likes: number;
  dislikes: number;
  favorites: number;
  downloadHref?: string;
  buyHref?: string;
  buyTitle?: string;
  canDownload?: boolean;
}) {
  const router = useRouter();
  const [hint, setHint] = useState("");
  const [share, setShare] = useState(false);
  const [playlist, setPlaylist] = useState(false);
  const [lists, setLists] = useState<{ id: number; title: string }[]>([]);
  const [report, setReport] = useState(false);
  const download = safeAssetHref(downloadHref);
  const buy = safeHttpHref(buyHref);

  async function act(kind: string) {
    if (!me) {
      setHint("You need to Sign In");
      return;
    }
    const r = await fetch("/api/react", {
      method: "POST",
      headers: { "content-type": "application/json", "x-requested-with": "fetch" },
      body: JSON.stringify({ section, post_id: postId, kind }),
    });
    if (r.ok) router.refresh();
  }

  async function follow() {
    if (!me) {
      setHint("You need to Sign In");
      return;
    }
    await fetch("/api/follow", {
      method: "POST",
      headers: { "content-type": "application/json", "x-requested-with": "fetch" },
      body: JSON.stringify({ user_id: ownerId }),
    });
    router.refresh();
  }

  async function openPlaylists() {
    if (!me) {
      setHint("You need to Sign In");
      return;
    }
    const r = await fetch("/api/playlists/mine");
    const d = await r.json();
    setLists(d.lists || []);
    setPlaylist(true);
  }

  return (
    <div>
      <div className="action-row">
        <button type="button" onClick={() => act("like")}>
          {liked ? "Liked" : "Like"}
        </button>
        <button type="button" onClick={() => act("dislike")}>
          {disliked ? "Disliked" : "Dislike"}
        </button>
        <button type="button" onClick={() => act("favorite")}>
          {favorited ? "Favourited" : "Favourite"}
        </button>
        {canDownload && download && (
          <a className="btn grey" href={download} download>
            Download
          </a>
        )}
        <button type="button" onClick={() => setShare(true)}>
          Share
        </button>
        <button type="button" onClick={openPlaylists}>
          {section === "memes" ? "Add to gallery" : "Add to playlist"}
        </button>
        <button type="button" onClick={follow}>
          Follow
        </button>
        <button type="button" onClick={() => setReport(true)}>
          Report
        </button>
        {buy && buyTitle && (
          <a className="btn" href={buy} target="_blank" rel="noreferrer noopener">
            {buyTitle}
          </a>
        )}
      </div>
      {hint && <p className="hint bad">{hint}</p>}
      <div className="stats">
        <p>{likes} likes</p>
        <p>{dislikes} dislikes</p>
        <p>{favorites} favourites</p>
      </div>
      {share && (
        <div className="modal-bg" onClick={() => setShare(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Share</h3>
            <p>
              Link: {typeof window !== "undefined" ? window.location.href : ""}
            </p>
            <p className="sample">Copy the address bar link to share this page.</p>
            <button className="btn grey" type="button" onClick={() => setShare(false)}>
              Close
            </button>
          </div>
        </div>
      )}
      {playlist && (
        <div className="modal-bg" onClick={() => setPlaylist(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{section === "memes" ? "Add to gallery" : "Add to playlist"}</h3>
            {lists.length === 0 && <p>You have none yet. Create one from Mixes.</p>}
            {lists.map((l) => (
              <form key={l.id} action="/api/playlists/add" method="post">
                <input type="hidden" name="list_id" value={l.id} />
                <input type="hidden" name="section" value={section} />
                <input type="hidden" name="post_id" value={postId} />
                <button className="btn" type="submit" style={{ margin: "4px 0" }}>
                  {l.title}
                </button>
              </form>
            ))}
            <button className="btn grey" type="button" onClick={() => setPlaylist(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {report && (
        <div className="modal-bg" onClick={() => setReport(false)}>
          <form className="modal" action="/api/report" method="post" onClick={(e) => e.stopPropagation()}>
            <h3>Report</h3>
            <input type="hidden" name="section" value={section} />
            <input type="hidden" name="post_id" value={postId} />
            <select name="reason">
              <option>Hateful</option>
              <option>Abuse</option>
              <option>This is my work</option>
              <option>Has no permission</option>
              <option>Sexualized Minor</option>
              <option>Other</option>
            </select>
            <textarea name="details" placeholder="More information" />
            <div className="row2">
              <button className="btn" type="submit">
                Send
              </button>
              <button className="btn grey" type="button" onClick={() => setReport(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
