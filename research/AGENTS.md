# Research agent schema

This directory is the LLM wiki and the autoresearch lab for the history-of-religion notes. It is not the Next.js app. Do not edit `src/`, routes, styles, or other application files from a research session.

`CLAUDE.md` in this directory is a one-line pointer at this file.

## Who may write what

| Path | Writer | Rule |
| --- | --- | --- |
| `raw/` | Human only | Immutable originals. Agents may read. Agents do not add, edit, rename, move, or delete anything here, and do not download into it. |
| `wiki/` | Agent | Read-write. The agent maintains pages, `wiki/index.md`, and `wiki/log.md`. |
| `program.md` | Human only | Agents read it. Agents do not edit it. |
| `lab/prepare.py` | Human only | The data harness. Agents do not edit it. |
| `lab/train.py` | Agent, and only after `program.md` is approved | The only experiment script the agent may change. |
| `lab/results.tsv` | Agent, append-only, and only after a real run | Five columns. Untracked. Never rewrite a row. Never commit it. |
| `research-brief.md`, `findings.tsv`, `findings-log.md` | Nobody | Immutable provenance. Keep the bytes identical. Do not reformat, append, or "fix" them. |

Root `AGENTS.md` still governs the application. This file governs `research/`.

## Locked provenance

These three files are the previous research loop, frozen:

- `research-brief.md`
- `findings.tsv`
- `findings-log.md`

Seed the wiki from them. Do not treat them as raw sources. Do not copy them into `raw/`. A legacy status of `kept` is not a wiki KEEP.

## Raw shelf

`raw/` is the only source of truth for a future KEEP. At migration the shelf has no documents, only `.gitkeep`, so every original is missing. Flag that gap on the page you touch. Do not fetch the URLs stored in `findings.tsv` or in the brief.

A human drops a file here when they want it ingested. Leave the filename they chose. Record that filename as the locator's file, plus the page, section, table, folio, or line inside it.

## Wiki

Pages live in:

- `wiki/sources/` — one page per work
- `wiki/concepts/` — one page per idea that groups claims
- `wiki/entities/` — one page per person, office, or institution the claims actually name
- `wiki/syntheses/` — one page per brief question, plus blocker notes

`wiki/index.md` is the catalog. Read it before a query. Update it when pages change. Each section is `## Sources`, `## Concepts`, `## Entities`, `## Syntheses`, in that order. Entries inside a section are alphabetical by slug.

`wiki/log.md` is append-only. Add a line at the end. Do not edit earlier lines. Timestamps are UTC.

```
YYYY-MM-DD HH:MM | INGEST|QUERY|LINT | target | summary
```

The verb is `INGEST`, `QUERY`, or `LINT`. Do not put ` | ` inside the summary.

Link pages as `[[page-slug]]`. The slug is the filename without `.md`. Do not link a path. A factual sentence in the wiki names the `[[page-slug]]` it depends on and the exact locator (section, table, page, inscription line, or edition line). A URL from the legacy TSV is a pointer, not a locator, until the file is in `raw/` and the place in that file has been read.

Front matter on a seeded page:

```yaml
wiki_status: LEGACY-UNVERIFIED
raw: missing
```

Allowed wiki statuses after a real reading:

| Status | When to use it |
| --- | --- |
| `LEGACY-UNVERIFIED` | Seeded from the locked loop, or not yet re-read in `raw/`. This is the migration status of every legacy row. |
| `KEEP` | A Tier-1 original in `raw/` was opened in full and states the claim. The page quotes the locator. |
| `CONTESTED` | Two high-grade sources were both opened and they disagree. Keep both sides on the page. Do not pick a winner. |
| `DROP` | The claim was checked and is unsupported: the source could not be opened, the citation chain breaks, or the text does not say what the claim says. Leave the row on the page. |
| `SUPERSEDED` | A later reading replaces the claim. Keep the old wording on the page and point at the replacement. Do not delete history. |

KEEP is allowed only for Tier-1 evidence: original data, an official survey report or topline, a peer-reviewed results or epigraphy section, or a primary text in a named edition. The edition has to show the evidence, not a summary of it. Search snippets, abstracts, encyclopedias, and a legacy `source_tier` cell do not qualify. Do not auto-promote a legacy `kept` row to KEEP. Reopen the original first.

CONTESTED pages name both locators. DROP pages say what was missing. SUPERSEDED pages keep the earlier text. None of those judgments may be copied forward from `findings.tsv` without a new reading.

## Workflows

### Ingest

1. Read the new file in `raw/`. Do not modify it.
2. Write or update `wiki/sources/<slug>.md` with exact locators.
3. Update the concept, entity, and synthesis pages the reading actually changes.
4. Apply KEEP, CONTESTED, DROP, or SUPERSEDED only from that reading.
5. Update `wiki/index.md`, including alphabetical order.
6. Append an `INGEST` line to `wiki/log.md`.

There is nothing to ingest until a human puts a file in `raw/`.

### Query

1. Read `wiki/index.md`.
2. Open the pages that bear on the question.
3. Answer with `[[page-slug]]` links and locators. Say `LEGACY-UNVERIFIED` when that is the status. Do not sound more certain than the page.
4. If the answer should outlive the chat, file it under `wiki/syntheses/` and update the index.
5. Append a `QUERY` line. A query does not promote a status unless the original in `raw/` was opened in that same pass.

### Lint

Check orphan pages, dangling `[[links]]`, index order, KEEP without a `raw/` locator, CONTESTED missing a side, SUPERSEDED claims whose old text was deleted, and a log line that was rewritten. Append a `LINT` line. Do not "fix" the locked provenance files.

## Autoresearch lab

`program.md` starts `DRAFT` and `BLOCKED`. Do not run an experiment, do not invent a metric, and do not fill `memory_gb` with a guess.

The gate is open only when `program.md` contains a line whose stripped text is:

```
gate: APPROVED
```

A human writes that line only after they have approved the objective, the metric, the dataset, the harness, the time budget, and the memory budget. Agents do not write it. While the gate is closed, `lab/prepare.py` and `lab/train.py` must exit 2 and must not record a result.

After the gate is open:

- Do not edit `lab/prepare.py`. It is the harness.
- Edit `lab/train.py` only.
- Run the harness, then the script, under the approved time and memory bounds.
- Append one tab-separated row to `lab/results.tsv`. Never edit a previous row. Never commit the file. `research/.gitignore` ignores `lab/results.tsv` and `results.tsv`.

Header, and the only legal column order:

```
commit	metric	memory_gb	status	description
```

| Column | Meaning |
| --- | --- |
| `commit` | Git commit that was run. |
| `metric` | The metric `program.md` defines. No other number. |
| `memory_gb` | Peak memory the run measured, in gigabytes. |
| `status` | `keep`, `discard`, or `crash` for that experiment. This is not a wiki KEEP. |
| `description` | What the run changed. No tab characters. |

A header with no data rows is not a result. Do not append a row for a run that did not happen.

## Git

Do not rewrite shared history, force-push, reset to destroy commits, push `main`, or merge. Review work stays on its own branch. Do not commit `lab/results.tsv`.

## Current blockers

- `program.md` is DRAFT and BLOCKED. Objective, metric, dataset, harness, time, and memory are unset.
- `raw/` has no originals, so no legacy claim is KEEP.
- The wiki seed is LEGACY-UNVERIFIED, including rows the old loop marked `kept`, `dropped`, or `contested`.
- The contested calendar-year pair `c5-03` and `c5-04` stays unresolved, with both sides on the page.
- No experiment has been run, and `lab/results.tsv` has no metric rows.
