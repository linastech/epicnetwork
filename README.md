# Epic Network v1 revival

Working reconstruction of the 2012–2015 Epic Network site (music, memes, people, forum, messages) from original Kohana PHP, SQL dumps, HTML mockups, and the Functions specs.

The later “new version” rewrite is not this project.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

The control panel is only for you, the site owner, after you sign in. Change a password from Settings. The optional `demo` user takes its password from the `SAMPLE_PASSWORD` environment variable when that is set.

Local data lives in `.pglite/` (Postgres when published with `cursor-app.json`).

## Recovered vs rebuilt

See `salvage/` for original PHP, CSS, SQL, mockups, and specs. The running app is a Next.js port of those flows.
