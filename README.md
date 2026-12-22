# History of Religion

A survey of religious history and the religious landscape today, published as a zero-dependency static site from the research files in `research/`.

The site compiles the locked brief, `findings.tsv`, `findings-log.md`, the wiki (syntheses, sources, entities, concepts), and the survey essays in `research/survey/` into `_site/`. It does not invent counts. Wiki pages remain `LEGACY-UNVERIFIED` while `research/raw/` is empty.

## Build

Node.js is the only requirement. No npm packages are used.

```bash
node scripts/build.js
```

That writes `_site/index.html`, `_site/.nojekyll`, relative `./` assets, and a hash-routed client so the site works under a project path such as `https://acolyer13.github.io/history-of-religion/`.

Then check internal links:

```bash
node scripts/check-links.js
```

Open `_site/index.html` through a local static server:

```bash
python3 -m http.server 8080 --directory _site
```

Then visit [http://localhost:8080](http://localhost:8080).

## What the site contains

- Eight brief questions, grouped as modern demographic surveys (Q1–Q4) and primary inscriptions or texts (Q5–Q8)
- A filterable explorer of every row in `research/findings.tsv`
- Wiki syntheses, sources, entities, and concepts, with Markdown rendering and `[[wiki-link]]` cross-links
- Survey pages on what orthodoxy means for each group the site already counts, including an overview at `#/orthodoxy`
- Full-text client-side search
- Light and dark themes

## Research files

Locked provenance stays byte-for-byte:

- `research/research-brief.md`
- `research/findings.tsv`
- `research/findings-log.md`

See [`research/AGENTS.md`](research/AGENTS.md) for the wiki schema.
