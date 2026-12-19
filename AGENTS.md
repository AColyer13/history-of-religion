<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Research

Files under `research/` are governed by [`research/AGENTS.md`](research/AGENTS.md). That file is the schema for the LLM wiki and the autoresearch lab. The Next.js rules above still apply to the application. Research sessions do not edit `src/` or other app files. Locked provenance stays byte-for-byte: `research/research-brief.md`, `research/findings.tsv`, and `research/findings-log.md`.
