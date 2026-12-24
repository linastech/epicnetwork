import { randomBytes, scryptSync } from "node:crypto";
import { sql } from "./db";

function seedHash(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `scrypt:${salt}:${scryptSync(password, salt, 32).toString("hex")}`;
}

function samplePassword() {
  return (process.env.SAMPLE_PASSWORD ?? "").trim();
}

async function applyDemoPassword() {
  const password = samplePassword();
  if (!password) return;
  await sql("update users set password = $1 where username = 'demo'", [seedHash(password)]);
}

function avatar(seed: string, hue: number) {
  const bg = `hsl(${hue} 62% 48%)`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="${bg}"/><circle cx="60" cy="46" r="22" fill="#fff" opacity=".9"/><ellipse cx="60" cy="98" rx="36" ry="28" fill="#fff" opacity=".9"/><text x="60" y="54" text-anchor="middle" font-size="22" fill="${bg}" font-family="Arial">${seed.slice(0, 1).toUpperCase()}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function art(title: string, hue: number, kind: "track" | "meme") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 70% 42%)"/><stop offset="1" stop-color="hsl(${(hue + 40) % 360} 70% 28%)"/></linearGradient></defs><rect width="400" height="400" fill="url(#g)"/><text x="24" y="360" fill="#fff" font-size="22" font-family="Arial">${title.replace(/&/g, "&amp;")}</text><text x="24" y="40" fill="#fff" opacity=".7" font-size="14">${kind}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const cache = globalThis as unknown as { seedPromise?: Promise<void>; demoPassword?: string };

export async function ensureSeed() {
  cache.seedPromise ??= seedOnce().catch((error) => {
    cache.seedPromise = undefined;
    throw error;
  });
  await cache.seedPromise;
  const password = samplePassword();
  if (password && cache.demoPassword !== password) {
    await applyDemoPassword();
    cache.demoPassword = password;
  }
}

async function seedOnce() {
  const rows = await sql<{ c: string }>("select count(*)::text as c from users");
  if (Number(rows[0]?.c ?? 0) > 0) {
    await sql(
      "update users set is_staff = false where username in ('shinigami','remigijus','rnd','epicnetwork')",
    );
    return;
  }

  const people = [
    ["Linas", "Rakauskas", "shinigami", "demo.linas@epicnetwork.local", "Lithuania", "male", false, "Building Epic Network. Music, memes, and a board for the internet."],
    ["Remigijus", "Maciulis", "remigijus", "demo.remigijus@epicnetwork.local", "Lithuania", "male", false, "Tracks, threads, and late-night mixes."],
    ["Justinas", "Druskis", "rnd", "demo.rnd@epicnetwork.local", "Lithuania", "male", false, "RnD. I break things so they work."],
    ["Valentinas", "Stripeika", "valentinas", "demo.valentinas@epicnetwork.local", "Lithuania", "male", false, "Forum regular and playlist collector."],
    ["Andrew", "Vinter", "andrew", "demo.andrew@epicnetwork.local", "United Kingdom", "male", false, "Dubstep nights and gallery dumps."],
    ["Armagan", "Huseyin", "armagan", "demo.armagan@epicnetwork.local", "Turkey", "male", false, "Following the scene from Istanbul."],
    ["Epic", "Network", "epicnetwork", "demo@epicnetwork.local", "Internet", "", false, "Official page. Sample revival of the 2012–2015 site."],
    ["Maya", "Chen", "maya", "demo.maya@epicnetwork.local", "Canada", "female", false, "Memes, mixes, and midnight comments."],
    ["Demo", "User", "demo", "demo.user@epicnetwork.local", "Internet", "male", false, "Sample account."],
    ["Bea", "Kowalski", "bea", "demo.bea@epicnetwork.local", "Poland", "female", false, "Forum lurker."],
    ["Chris", "Owen", "chris", "demo.chris@epicnetwork.local", "United States", "male", false, "House music."],
    ["Dana", "Ivers", "dana", "demo.dana@epicnetwork.local", "Ireland", "female", false, "Galleries."],
    ["Eli", "Nash", "eli", "demo.eli@epicnetwork.local", "Australia", "male", false, "Mixes."],
    ["Faye", "Ortega", "faye", "demo.faye@epicnetwork.local", "Spain", "female", false, "Memes."],
    ["Gus", "Park", "gus", "demo.gus@epicnetwork.local", "South Korea", "male", false, "Tracks."],
    ["Hana", "Sato", "hana", "demo.hana@epicnetwork.local", "Japan", "female", false, "Blog posts."],
  ] as const;

  const ids: number[] = [];
  for (const [i, p] of people.entries()) {
    const row = await sql<{ id: number }>(
      `insert into users (email, first_name, last_name, username, page_link, password, profile_picture, location, gender, description, is_staff, page_name, email_confirmed)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,true) returning id`,
      [
        p[3],
        p[0],
        p[1],
        p[2],
        p[2],
        seedHash(randomBytes(24).toString("hex")),
        avatar(p[2], 20 + i * 37),
        p[4],
        p[5],
        p[7],
        p[6],
        p[0] + " " + p[1],
      ],
    );
    ids.push(row[0].id);
    await sql("insert into user_settings (user_id) values ($1)", [row[0].id]);
  }

  const [linas, rem, rnd, val, andrew, armagan, epic, maya, demo] = ids;

  const trackDefs = [
    ["Right On Time (Original Mix)", "Skrillex-style revival sample", "Dubstep", linas, true],
    ["Make It Bun Dem", "Festival energy, sample data", "Dubstep", rem, true],
    ["Ba-Da Bing (Original Mix)", "Night drive synths", "Electro", val, true],
    ["Ghosts N Stuff (edit)", "Classic peak-time", "Electro", linas, true],
    ["Strobe (short)", "Long-form energy, short sample", "Progressive", rnd, false],
    ["I Remember", "Melodic sample", "House", maya, true],
    ["Scary Monsters", "Drop-heavy", "Dubstep", andrew, false],
    ["Professional Griefers", "Collab energy", "Electro", armagan, false],
  ] as const;

  const trackIds: number[] = [];
  for (const [i, t] of trackDefs.entries()) {
    const row = await sql<{ id: number }>(
      `insert into tracks (user_id, image, file_path, title, description, category, featured, plays, likes, comments, views, length, bpm, downloadable, tags)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) returning id`,
      [
        t[3],
        art(t[0], 200 + i * 18, "track"),
        `/sample/track${(i % 8) + 1}.wav`,
        t[0],
        t[1],
        t[2],
        t[4],
        12000 + i * 317,
        80 + i * 11,
        4 + (i % 5),
        40000 + i * 900,
        "0:08",
        128 + i,
        i % 2 === 0,
        "electronic, revival, sample",
      ],
    );
    trackIds.push(row[0].id);
  }

  const memeDefs = [
    ["Lackadaisy Dead-duck", "Comic panel energy", "Comics", rem],
    ["When the drop hits", "Reaction still", "Reaction", maya],
    ["Forum at 3am", "Inside joke", "Community", val],
    ["Upload progress 99%", "Dev humour", "Tech", rnd],
    ["Playlist of the week", "Cover collage", "Music", andrew],
    ["Epic Network 2012", "Throwback", "Nostalgia", linas],
  ] as const;
  const memeIds: number[] = [];
  for (const [i, m] of memeDefs.entries()) {
    const row = await sql<{ id: number }>(
      `insert into memes (user_id, image, title, description, category, featured, views, likes, comments, tags)
       values ($1,$2,$3,$4,$5,true,$6,$7,$8,$9) returning id`,
      [
        m[3],
        art(m[0], 10 + i * 40, "meme"),
        m[0],
        m[1],
        m[2],
        8000 + i * 400,
        40 + i * 7,
        2 + (i % 4),
        "meme, sample",
      ],
    );
    memeIds.push(row[0].id);
  }

  const cats = [
    ["Most popular", 0],
    ["epicnetwork", 1],
    ["Community", 2],
    ["Media", 3],
    ["Other", 4],
  ] as const;
  const catIds: number[] = [];
  for (const c of cats) {
    const row = await sql<{ id: number }>(
      "insert into forum_categories (title, row_order) values ($1,$2) returning id",
      [c[0], c[1]],
    );
    catIds.push(row[0].id);
  }

  const subjects: [number, string, string][] = [
    [0, "Discussion", "Where people can discuss and talk about various things"],
    [0, "Announcements", "Site news and featured threads"],
    [1, "Help", "How Epic Network works"],
    [1, "Blog", "Official writing"],
    [1, "Groups", "Find and start groups"],
    [1, "Adventures", "Stories from the community"],
    [1, "AdPlace", "Classifieds and trades"],
    [2, "Music", "Tracks, mixes, and labels"],
    [2, "Images", "Memes and galleries"],
    [2, "Videos", "Moving pictures"],
    [2, "Mixes", "Playlists and sets"],
    [2, "Galleries", "Collections"],
    [3, "Music", "Media music desk"],
    [3, "Images", "Media image desk"],
    [3, "Videos", "Media video desk"],
    [3, "Mixes", "Media mixes"],
    [3, "Galleries", "Media galleries"],
    [4, "Off topic", "Everything else"],
    [4, "Feedback", "Tell staff what to fix"],
  ];
  const subIds: number[] = [];
  for (const s of subjects) {
    const row = await sql<{ id: number }>(
      "insert into forum_subjects (category_id, title, description) values ($1,$2,$3) returning id",
      [catIds[s[0]], s[1], s[2]],
    );
    subIds.push(row[0].id);
  }

  const threadBodies = [
    "The original Epic Network board was meant to sit next to music and memes, not replace them. This revival puts the 2012 spec back on its feet: featured subjects, thread stats, likes that can go negative, and comments that nest.",
    "If you are restoring an old project, start with the Functions folder. Create Account, Messages, Music & Memes, Forum, Search, and Upload were written as product specs, not slide decks.",
    "Sample data only. Track art and tones are placeholders so the player, featured grid, and What's up feed have something to show.",
  ];
  for (const [i, body] of threadBodies.entries()) {
    const subject = subIds[i % subIds.length];
    const author = ids[i % ids.length];
    const row = await sql<{ id: number }>(
      `insert into forum_threads (subject_id, user_id, title, body, views, likes, comments)
       values ($1,$2,$3,$4,$5,$6,2) returning id`,
      [
        subject,
        author,
        ["Welcome to the revived board", "Where the specs lived", "Sample thread for comments"][i],
        body,
        240 + i * 80,
        12 - i,
      ],
    );
    await sql(
      "insert into forum_replies (thread_id, user_id, body, likes) values ($1,$2,$3,$4)",
      [row[0].id, ids[(i + 1) % ids.length], "First comment on the revived thread. Show more still works past 300 letters when the body is long enough to need it. " + body, 3],
    );
    await sql(
      "insert into forum_replies (thread_id, user_id, parent_id, body) values ($1,$2,$3,$4)",
      [row[0].id, ids[(i + 2) % ids.length], 0, `@${people[(i + 1) % people.length][2]} agreed — this is how the original reply flow was specified.`],
    );
    await sql("update forum_subjects set threads = threads + 1, comments = comments + 2 where id = $1", [subject]);
  }

  await sql(
    "insert into relations (related_to, user_id, type, status) values ($1,$2,'friend',1), ($3,$4,'follow',1), ($5,$6,'follow',1), ($7,$8,'friend',1)",
    [rem, linas, linas, val, maya, linas, andrew, rem],
  );

  await sql(
    "insert into messages (from_user, to_user, message, status) values ($1,$2,$3,'unread'), ($4,$5,$6,'read'), ($7,$8,$9,'unread')",
    [
      rem,
      linas,
      "Did you get the board CSS back? The original templates are in old/pages.",
      linas,
      rem,
      "Yes — homepage, forum, people, messages, search, settings, upload, memes and music are wired again.",
      maya,
      linas,
      "Sample message so Inbox has an unread row.",
    ],
  );

  await sql(
    `insert into notifications (type, action, user_id, actor_id, source_id, section, body) values
      (3,'messaged', $1, $2, 1, 'messages', 'messaged you'),
      (2,'liked', $1, $3, $4, 'tracks', 'liked a track'),
      (1,'friend', $1, $5, $5, 'people', 'wants to be your friend')`,
    [linas, rem, maya, trackIds[0], andrew],
  );

  await sql(
    `insert into activities (user_id, actor_id, action, section, source_id, body) values
      ($1,$2,'messaged','messages',0,'messaged you'),
      ($1,$3,'uploaded','tracks',$4,'uploaded a new track'),
      ($1,$5,'uploaded','memes',$6,'uploaded a new meme'),
      ($1,$7,'commented','forum',1,'commented on a thread')`,
    [linas, rem, val, trackIds[2], maya, memeIds[1], rnd],
  );

  await sql(
    "insert into banners (title, image, link, position) values ($1,$2,$3,1), ($4,$5,$6,2), ($7,$8,$9,3)",
    [
      "deadmau5 extra: out now!",
      art("featured banner", 190, "track"),
      "/music",
      "Skrillex — Right On Time",
      art("skrillex banner", 12, "track"),
      `/track/${trackIds[0]}`,
      "Epic Network revival",
      art("epic banner", 260, "meme"),
      "/about",
    ],
  );

  const pl = await sql<{ id: number }>(
    "insert into playlists (user_id, title, description, likes) values ($1,$2,$3,18) returning id",
    [linas, "Night bus", "Sample playlist from the revival seed"],
  );
  for (const [i, tid] of trackIds.slice(0, 4).entries()) {
    await sql("insert into playlist_tracks (playlist_id, track_id, position) values ($1,$2,$3)", [pl[0].id, tid, i]);
  }

  const gal = await sql<{ id: number }>(
    "insert into galleries (user_id, title, description, likes, views) values ($1,$2,$3,9,420) returning id",
    [maya, "Weekend dump", "Sample gallery"],
  );
  for (const [i, mid] of memeIds.slice(0, 4).entries()) {
    await sql("insert into gallery_memes (gallery_id, meme_id, position) values ($1,$2,$3)", [gal[0].id, mid, i]);
  }

  const g = await sql<{ id: number }>(
    "insert into groups (user_id, title, description, members) values ($1,$2,$3,3) returning id",
    [epic, "Epic staff", "Sample group for the revival"],
  );
  await sql("insert into group_members (group_id, user_id) values ($1,$2),($1,$3),($1,$4)", [g[0].id, epic, linas, rem]);

  await sql(
    "insert into posts (user_id, kind, title, message) values ($1,'blog',$2,$3), ($4,'board',$5,$6)",
    [
      linas,
      "How we reconstructed v1",
      "Original Kohana PHP from the Drive old/ folder, SQL from localhost.sql (March 2014), and the Functions specs. Sample data is labelled as sample data.",
      rem,
      "Hello board",
      "Say something… this is a sample board post.",
    ],
  );

  await sql("update users set tracks_count = 2, images_count = 1, followers = 2, following = 1, friends = 1, views = 1800, plays = 900 where id = $1", [linas]);
  await sql(
    "insert into videos (user_id, image, title, description, category, featured, views) values ($1,$2,$3,$4,'Music video',true,320)",
    [linas, art("Sample clip", 40, "track"), "Studio night (sample)", "Original video files were not in the Drive salvage. This is a sample listing."],
  );
  await sql(
    "insert into site_notices (slug, body) values ($1,$2)",
    [
      "upload",
      "Important: You must own all of the rights for the content you upload or have a permission from the rights holders.",
    ],
  );
  await sql(
    "insert into relations (related_to, user_id, type, status) values ($1,$2,'follow',1), ($3,$4,'friend',1), ($5,$2,'follow',1), ($6,$2,'follow',1)",
    [linas, demo, demo, maya, andrew, ids[10]],
  );

  await sql(
    "insert into comments (user_id, section, post_id, message, likes) values ($1,'tracks',$2,$3,2), ($4,'tracks',$2,$5,1), ($4,'memes',$6,$7,0)",
    [
      rem,
      trackIds[0],
      "Drop still hits. Sample comment from the revival.",
      maya,
      "Need the full mix when the originals turn up.",
      memeIds[0],
      "Classic panel.",
    ],
  );
  await sql("update tracks set comments = 2 where id = $1", [trackIds[0]]);
  await sql("update memes set comments = 1 where id = $1", [memeIds[0]]);
}
