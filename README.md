# Epic Network v1 revival

Working reconstruction of the 2012–2015 Epic Network site (music, memes, people, forum, messages) from original Kohana PHP, SQL dumps, HTML mockups, and the Functions specs.

The later “new version” rewrite is not this project.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

Sample accounts (password `epic2012`): `demo`, `shinigami` (staff), `remigijus`, `maya`.

Local data lives in `.pglite/` (Postgres when published with `cursor-app.json`).

## Recovered vs rebuilt

See `salvage/` for original PHP, CSS, SQL, mockups, and specs. The running app is a Next.js port of those flows.
