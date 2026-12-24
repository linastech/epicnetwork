"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

export type Me = {
  id: number;
  username: string;
  page_link: string;
  profile_picture: string;
  is_staff: boolean;
} | null;

export type NowPlaying = {
  id: number;
  title: string;
  src: string;
  cover: string;
  artist: string;
} | null;

const browse = [
  ["Music", "/music"],
  ["Memes", "/memes"],
  ["Videos", "/videos"],
  ["People", "/people"],
  ["Groups", "/groups"],
  ["Blog", "/blog"],
  ["Forum", "/forum"],
];
const you = [
  ["My Page", "/me"],
  ["Tracks", "/me/tracks"],
  ["Favourites", "/me/favourites"],
  ["Mixes", "/me/mixes"],
  ["Groups", "/groups"],
  ["Analytics", "/analytics"],
  ["Settings", "/settings"],
];

export function Shell({
  me,
  unread,
  children,
}: {
  me: Me;
  unread: number;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [suggest, setSuggest] = useState<{ type: string; title: string; href: string }[]>([]);
  const [menu, setMenu] = useState(false);
  const [playing, setPlaying] = useState<NowPlaying>(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const onPlay = (e: Event) => {
      const d = (e as CustomEvent).detail as NowPlaying;
      setPlaying(d);
      if (!audio.current) audio.current = new Audio();
      audio.current.src = d?.src || "";
      audio.current.play().catch(() => undefined);
    };
    window.addEventListener("en-play", onPlay as EventListener);
    const t = window.setInterval(() => {
      if (!audio.current) return;
      setProgress(audio.current.currentTime);
      setDuration(audio.current.duration || 0);
    }, 250);
    return () => {
      window.removeEventListener("en-play", onPlay as EventListener);
      window.clearInterval(t);
    };
  }, []);

  useEffect(() => {
    if (q.length < 2) {
      setSuggest([]);
      return;
    }
    const ctrl = new AbortController();
    fetch(`/api/search?q=${encodeURIComponent(q)}&suggest=1`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d) => setSuggest(d.suggest || []))
      .catch(() => undefined);
    return () => ctrl.abort();
  }, [q]);

  const active = (href: string) => path === href || path.startsWith(href + "/");

  const pct = duration ? Math.min(100, (progress / duration) * 100) : 0;
  const fmt = (s: number) => {
    if (!s || Number.isNaN(s)) return "0:00";
    const m = Math.floor(s / 60);
    const r = Math.floor(s % 60).toString().padStart(2, "0");
    return `${m}:${r}`;
  };

  const footer = useMemo(
    () => [
      ["About", "/about"],
      ["Music", "/music"],
      ["People", "/people"],
      ["Groups", "/groups"],
      ["Blog", "/blog"],
      ["Forum", "/forum"],
      ["Terms", "/terms"],
      ["Copyright", "/copyright"],
      ["Privacy", "/privacy"],
      ["Help", "/help"],
      ["Contact", "/contact"],
    ],
    [],
  );

  return (
    <>
      <header className="topbar">
        <Link className="logo" href="/">
          epicnetwork
        </Link>
        <form
          className="search"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/search?q=${encodeURIComponent(q)}`);
          }}
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            name="q"
          />
          <button type="submit" aria-label="Search">
            ⌕
          </button>
          {suggest.length > 0 && (
            <div className="menu-pop" style={{ left: 0, right: 0, top: 28 }}>
              {suggest.map((s) => (
                <Link key={s.href} href={s.href} onClick={() => setSuggest([])}>
                  {s.type}: {s.title}
                </Link>
              ))}
            </div>
          )}
        </form>
        <div className="top-actions">
          <Link href="/notifications">
            ✉{unread > 0 && <span className="badge">{unread}</span>}
          </Link>
          <Link href="/upload">Upload</Link>
          {!me && (
            <>
              <Link href="/login">Log in</Link>
              <Link href="/register">Sign Up</Link>
            </>
          )}
          {me && (
            <div className="account">
              <button type="button" className="account-btn" onClick={() => setMenu((v) => !v)}>
                {me.profile_picture ? <img src={me.profile_picture} alt="" /> : <span className="avatar" />}
                {me.username}
              </button>
              {menu && (
                <div className="menu-pop" onClick={(e) => e.stopPropagation()}>
                  <Link href="/me">My Page</Link>
                  <Link href="/me/tracks">Tracks</Link>
                  <Link href="/me/favourites">Favourites</Link>
                  <Link href="/me/mixes">Mixes</Link>
                  <Link href="/groups">Groups</Link>
                  <Link href="/analytics">Analytics</Link>
                  <Link href="/settings">Settings</Link>
                  {me.is_staff && <Link href="/control-panel">Control panel</Link>}
                  <form action="/api/auth/logout" method="post">
                    <button type="submit">Log Out</button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <div className="playerbar">
        <button className="pbtn" onClick={() => audio.current && (audio.current.currentTime = 0)}>
          ⏮
        </button>
        <button
          className="pbtn"
          onClick={() => {
            if (!audio.current) return;
            if (audio.current.paused) audio.current.play();
            else audio.current.pause();
          }}
        >
          ▶
        </button>
        <button className="pbtn">⏭</button>
        {playing?.cover && <img className="cover" src={playing.cover} alt="" />}
        <div className="ptitle">{playing ? `${playing.artist} — ${playing.title}` : "Nothing playing"}</div>
        <div className="ptime">
          {fmt(progress)} / {fmt(duration)}
        </div>
        <div
          className="wave"
          onClick={(e) => {
            if (!audio.current || !duration) return;
            const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
            audio.current.currentTime = ((e.clientX - r.left) / r.width) * duration;
          }}
        >
          <div className="fill" style={{ width: `${pct}%` }} />
          <div className="playhead" style={{ left: `${pct}%` }} />
        </div>
      </div>

      <div className="app">
        <aside className="sidebar">
          <div className="side-label">Browse</div>
          {browse.map(([label, href]) => (
            <Link key={href} className={active(href) ? "active" : ""} href={href}>
              {label}
            </Link>
          ))}
          {me ? (
            <>
              <div className="side-label">You</div>
              {you.map(([label, href]) => (
                <Link key={href} className={active(href) ? "active" : ""} href={href}>
                  {label}
                </Link>
              ))}
            </>
          ) : (
            <>
              <div className="side-label">Log in</div>
              <Link className={path === "/register" ? "active" : ""} href="/register">
                Create Account
              </Link>
              <Link className={path === "/login" ? "active" : ""} href="/login">
                Log in
              </Link>
            </>
          )}
        </aside>
        <div className="main">
          <div className="composer">
            {me ? (
              <form action="/api/posts" method="post">
                <input type="hidden" name="kind" value="board" />
                <input name="message" placeholder="Say something..." />
              </form>
            ) : (
              <input placeholder="Say something..." disabled />
            )}
            <div className="composer-actions">
              {["Like", "Dislike", "Share", "Favourite", "Add to playlist", "Follow"].map((x) => (
                <NeedAuth key={x} me={!!me} label={x} playing={playing} />
              ))}
            </div>
            <div className="liked-strip">
              People who liked this track (show more)
              <div className="thumbs">
                <div className="ph" />
                <div className="ph" />
                <div className="ph" />
              </div>
            </div>
          </div>
          <div className="page">{children}</div>
          <footer className="footer">
            <nav>
              {footer.map(([l, h]) => (
                <Link key={h} href={h}>
                  {l}
                </Link>
              ))}
            </nav>
            <span>EpicNetwork © 2012</span>
          </footer>
        </div>
      </div>
    </>
  );
}

function NeedAuth({ me, label, playing }: { me: boolean; label: string; playing: NowPlaying }) {
  const [hint, setHint] = useState(false);
  return (
    <span style={{ position: "relative" }}>
      <button
        type="button"
        onClick={() => {
          if (!me) {
            setHint(true);
            return;
          }
          if (!playing) return;
          const kind =
            label === "Like" ? "like" : label === "Dislike" ? "dislike" : label === "Favourite" ? "favorite" : "";
          if (kind) {
            fetch("/api/react", {
              method: "POST",
              headers: { "content-type": "application/json", "x-requested-with": "fetch" },
              body: JSON.stringify({ section: "tracks", post_id: playing.id, kind }),
            }).catch(() => undefined);
          }
        }}
      >
        {label}
      </button>
      {hint && !me && (
        <span className="hint bad" style={{ position: "absolute", top: 18, left: 0, whiteSpace: "nowrap" }}>
          You need to Sign In
        </span>
      )}
    </span>
  );
}

export function playTrack(t: NowPlaying) {
  window.dispatchEvent(new CustomEvent("en-play", { detail: t }));
}
