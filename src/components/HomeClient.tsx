"use client";

import { useEffect, useState } from "react";
import { safeHref } from "@/lib/urls";

export function HomeClient({
  banners,
}: {
  banners: { id: number; title: string; image: string; link: string }[];
}) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setI((x) => (x + 1) % Math.max(1, banners.length)), 5000);
    return () => window.clearInterval(t);
  }, [banners.length]);
  if (!banners.length) return null;
  return (
    <div className="banner-wrap">
      <div className="banner-track" style={{ transform: `translateX(-${i * 100}%)` }}>
        {banners.map((b) => (
          <a className="banner-slide" href={safeHref(b.link) || "#"} key={b.id}>
            <img src={b.image} alt="" />
            <div className="cap">{b.title}</div>
          </a>
        ))}
      </div>
      <button className="banner-nav" type="button" onClick={() => setI((x) => (x + 1) % banners.length)}>
        ›
      </button>
    </div>
  );
}
