#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const RESEARCH = path.join(ROOT, "research");
const SITE_SRC = path.join(ROOT, "site");
const OUT = path.join(ROOT, "_site");

const EXPECTED = {
  sources: 24,
  entities: 11,
  concepts: 8,
  syntheses: 9,
  findings: 60,
  survey: 8,
};

const SURVEY_ORDER = [
  "what-is-orthodoxy",
  "christians",
  "muslims",
  "hindus",
  "buddhists",
  "jews",
  "unaffiliated-orthodoxy",
  "other-religions",
];

const SYNTHESIS_ORDER = [
  "q1-2020-global-religious-counts",
  "q2-2010-baselines-and-revision",
  "q3-us-religious-landscape-unaffiliated",
  "q4-gallup-importance-of-religion",
  "q5-merneptah-victory-stela",
  "q6-earliest-ashokan-buddha-naming",
  "q7-tacitus-annals-15-44",
  "q8-dome-of-the-rock-dedication",
  "wiki-migration-blockers",
];

const QUESTIONS = [
  {
    n: 1,
    slug: "q1-2020-global-religious-counts",
    short: "2020 global counts",
    era: "modern",
    blurb: "Pew 2025 chapter tables: 2020 counts and shares for seven religious groups.",
  },
  {
    n: 2,
    slug: "q2-2010-baselines-and-revision",
    short: "2010 baselines",
    era: "modern",
    blurb: "Like-for-like 2010 figures, printed changes, and the revision of earlier Pew baselines.",
  },
  {
    n: 3,
    slug: "q3-us-religious-landscape-unaffiliated",
    short: "U.S. unaffiliated",
    era: "modern",
    blurb: "2023–24 Religious Landscape Study: unaffiliated, atheist, agnostic, and nothing in particular.",
  },
  {
    n: 4,
    slug: "q4-gallup-importance-of-religion",
    short: "Gallup religiosity",
    era: "modern",
    blurb: "Gallup, Inc. World Poll: country-median religiosity and the U.S. series.",
  },
  {
    n: 5,
    slug: "q5-merneptah-victory-stela",
    short: "Merneptah stela",
    era: "historical",
    blurb: "Regnal year 5, the Israel line, and contested calendar-year conversions.",
  },
  {
    n: 6,
    slug: "q6-earliest-ashokan-buddha-naming",
    short: "Ashoka inscriptions",
    era: "historical",
    blurb: "Hultzsch 1925: earliest Ashokan naming of the Buddha and the sangha.",
  },
  {
    n: 7,
    slug: "q7-tacitus-annals-15-44",
    short: "Tacitus, Annals 15.44",
    era: "historical",
    blurb: "Christus under Tiberius and Pilate; Nero’s punishment of the Christians.",
  },
  {
    n: 8,
    slug: "q8-dome-of-the-rock-dedication",
    short: "Dome of the Rock",
    era: "historical",
    blurb: "Hijri year 72 and the dedication clause in scholarly editions of the mosaic.",
  },
];

function fail(message) {
  console.error("build failed: " + message);
  process.exit(1);
}

function readUtf8(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function rmDir(dir) {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
}

function listMarkdown(dir) {
  if (!fs.existsSync(dir)) fail("missing directory " + path.relative(ROOT, dir));
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => path.join(dir, name));
}

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function slugifyHeading(text) {
  return String(text)
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function parseFrontMatter(raw) {
  if (!raw.startsWith("---\n") && !raw.startsWith("---\r\n")) {
    return { meta: {}, body: raw };
  }
  const end = raw.indexOf("\n---", 4);
  if (end === -1) return { meta: {}, body: raw };
  const block = raw.slice(4, end).replace(/\r/g, "");
  const body = raw.slice(end + 4).replace(/^\r?\n/, "");
  const meta = {};
  let currentList = null;
  block.split("\n").forEach((line) => {
    const listItem = line.match(/^\s+-\s+(.*)$/);
    if (listItem && currentList) {
      meta[currentList].push(unquote(listItem[1].trim()));
      return;
    }
    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!kv) return;
    const key = kv[1];
    const value = kv[2];
    if (value === "") {
      meta[key] = [];
      currentList = key;
    } else {
      meta[key] = unquote(value);
      currentList = null;
    }
  });
  return { meta, body };
}

function unquote(value) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function parseTsv(text) {
  const lines = text.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");
  if (lines.length < 2) fail("findings.tsv has no data rows");
  const header = lines[0].split("\t");
  const expectedHeader = [
    "id",
    "cycle",
    "question_n",
    "status",
    "claim",
    "source_url",
    "locator",
    "source_tier",
    "note",
  ];
  if (header.join("\t") !== expectedHeader.join("\t")) {
    fail("findings.tsv header does not match the locked column order");
  }
  return lines.slice(1).map((line, index) => {
    const cols = line.split("\t");
    if (cols.length !== header.length) {
      fail("findings.tsv row " + (index + 2) + " has " + cols.length + " columns");
    }
    const row = {};
    header.forEach((key, i) => {
      row[key] = cols[i];
    });
    return row;
  });
}

function pageHref(slug, catalog) {
  const page = catalog[slug];
  if (!page) return "#/page/" + encodeURIComponent(slug);
  if (slug === "research-brief") return "#/brief";
  if (slug === "wiki-index") return "#/index";
  if (slug === "wiki-log") return "#/log";
  if (slug === "findings-log") return "#/findings-log";
  if (page.type === "synthesis") {
    const q = QUESTIONS.find((item) => item.slug === slug);
    return q ? "#/q" + q.n : "#/syntheses/" + slug;
  }
  if (page.type === "source") return "#/sources/" + slug;
  if (page.type === "entity") return "#/entities/" + slug;
  if (page.type === "concept") return "#/concepts/" + slug;
  if (page.type === "survey") {
    return slug === "what-is-orthodoxy" ? "#/orthodoxy" : "#/religions/" + slug;
  }
  return "#/page/" + slug;
}

function renderInline(text, catalog, findingIds) {
  const slots = [];
  function stash(html) {
    const token = "@@SLOT" + slots.length + "@@";
    slots.push(html);
    return token;
  }

  let src = String(text);

  src = src.replace(/`([^`]+)`/g, (_, code) => stash("<code>" + escapeHtml(code) + "</code>"));

  src = src.replace(/\[\[([^\]]+)\]\]/g, (_, slug) => {
    const clean = slug.trim();
    const page = catalog[clean];
    const label = page ? page.title : clean;
    return stash(
      '<a class="wiki-link" href="' +
        pageHref(clean, catalog) +
        '">' +
        escapeHtml(label) +
        "</a>"
    );
  });

  src = src.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const safeHref = href.trim();
    const external = /^https?:\/\//i.test(safeHref);
    return stash(
      '<a href="' +
        escapeHtml(safeHref) +
        '"' +
        (external ? ' rel="noopener noreferrer"' : "") +
        ">" +
        escapeHtml(label) +
        "</a>"
    );
  });

  src = src.replace(/https?:\/\/[^\s)<]+/g, (url) => {
    return stash(
      '<a href="' + escapeHtml(url) + '" rel="noopener noreferrer">' + escapeHtml(url) + "</a>"
    );
  });

  src = escapeHtml(src);
  src = src.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  src = src.replace(/(^|[^\*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
  src = src.replace(/\bc\d+-\d+\b/g, (id) => {
    if (!findingIds.has(id)) return id;
    return '<a class="claim-link" href="#/findings/' + id + '">' + id + "</a>";
  });

  slots.forEach((html, i) => {
    src = src.replace("@@SLOT" + i + "@@", html);
  });
  return src;
}

function isTableDivider(line) {
  return /^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?\s*$/.test(line);
}

function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((cell) => cell.trim());
}

function renderMarkdown(markdown, catalog, findingIds) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let i = 0;

  function flushParagraph(buf) {
    if (!buf.length) return;
    html.push("<p>" + renderInline(buf.join(" "), catalog, findingIds) + "</p>");
    buf.length = 0;
  }

  while (i < lines.length) {
    const line = lines[i];

    if (/^\s*$/.test(line)) {
      i += 1;
      continue;
    }

    if (/^```/.test(line)) {
      const fence = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i])) {
        fence.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      html.push("<pre><code>" + escapeHtml(fence.join("\n")) + "</code></pre>");
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      const id = slugifyHeading(text);
      html.push(
        "<h" +
          level +
          (id ? ' id="' + id + '"' : "") +
          ">" +
          renderInline(text, catalog, findingIds) +
          "</h" +
          level +
          ">"
      );
      i += 1;
      continue;
    }

    if (/^\s*([-*_])\1{2,}\s*$/.test(line)) {
      html.push("<hr>");
      i += 1;
      continue;
    }

    if (/^\s*>/.test(line)) {
      const quote = [];
      while (i < lines.length && (/^\s*>/.test(lines[i]) || (quote.length && lines[i].trim() === ""))) {
        if (lines[i].trim() === "") {
          quote.push("");
          i += 1;
          if (i < lines.length && !/^\s*>/.test(lines[i])) break;
          continue;
        }
        quote.push(lines[i].replace(/^\s*>\s?/, ""));
        i += 1;
      }
      html.push("<blockquote>" + renderMarkdown(quote.join("\n"), catalog, findingIds) + "</blockquote>");
      continue;
    }

    if (line.includes("|") && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
      const header = splitTableRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      html.push("<table><thead><tr>" + header.map((cell) => "<th>" + renderInline(cell, catalog, findingIds) + "</th>").join("") + "</tr></thead><tbody>");
      rows.forEach((row) => {
        html.push("<tr>" + row.map((cell) => "<td>" + renderInline(cell, catalog, findingIds) + "</td>").join("") + "</tr>");
      });
      html.push("</tbody></table>");
      continue;
    }

    const ul = line.match(/^\s*[-*+]\s+(.*)$/);
    const ol = line.match(/^\s*\d+\.\s+(.*)$/);
    if (ul || ol) {
      const ordered = Boolean(ol);
      const tag = ordered ? "ol" : "ul";
      html.push("<" + tag + ">");
      while (i < lines.length) {
        const item = ordered ? lines[i].match(/^\s*\d+\.\s+(.*)$/) : lines[i].match(/^\s*[-*+]\s+(.*)$/);
        if (!item) break;
        html.push("<li>" + renderInline(item[1], catalog, findingIds) + "</li>");
        i += 1;
      }
      html.push("</" + tag + ">");
      continue;
    }

    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,6})\s+/.test(lines[i]) &&
      !/^\s*>/.test(lines[i]) &&
      !/^\s*[-*+]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^```/.test(lines[i]) &&
      !(lines[i].includes("|") && i + 1 < lines.length && isTableDivider(lines[i + 1]))
    ) {
      para.push(lines[i].trim());
      i += 1;
    }
    flushParagraph(para);
  }

  return html.join("\n");
}

function wrapArabic(html) {
  return html.replace(
    /([\u0600-\u06FF][\u0600-\u06FF\s\u064B-\u065F\u0670\u0640،؛؟]*)/g,
    '<span lang="ar" dir="rtl">$1</span>'
  );
}

function stripTags(html) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function excerptFrom(text) {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > 180 ? clean.slice(0, 177) + "…" : clean;
}

function preprocessFindingsLog(text) {
  return text
    .split(/\r?\n/)
    .map((line) => {
      if (/^Cycle \d+\./.test(line)) return "## " + line;
      if (line === "Verified Facts & Numbers") return "### Verified Facts & Numbers";
      if (line === "Disproven Ideas / Dead Ends") return "### Disproven Ideas / Dead Ends";
      if (line === "Next Open Hypothesis") return "### Next Open Hypothesis";
      return line;
    })
    .join("\n");
}

function shortLabelFromClaim(row) {
  const claim = row.claim;
  if (/Christian count/.test(claim) || /Christians/.test(claim) && /2020/.test(claim)) return "Christians";
  if (/Muslim/.test(claim)) return "Muslims";
  if (/unaffiliated/.test(claim)) return "Religiously unaffiliated";
  if (/Hindu/.test(claim)) return "Hindus";
  if (/Buddhist/.test(claim)) return "Buddhists";
  if (/other-religions|other religions/.test(claim)) return "Other religions";
  if (/Jewish/.test(claim)) return "Jews";
  return row.id;
}

function collectAllowlist() {
  const files = [];

  function add(absPath, role) {
    const rel = path.relative(ROOT, absPath).split(path.sep).join("/");
    if (!fs.existsSync(absPath)) fail("allowlisted file missing: " + rel);
    files.push({ absPath, rel, role });
  }

  add(path.join(RESEARCH, "research-brief.md"), "brief");
  add(path.join(RESEARCH, "findings.tsv"), "findings");
  add(path.join(RESEARCH, "findings-log.md"), "findings-log");
  add(path.join(RESEARCH, "wiki", "index.md"), "wiki-index");
  add(path.join(RESEARCH, "wiki", "log.md"), "wiki-log");

  const sources = listMarkdown(path.join(RESEARCH, "wiki", "sources"));
  const entities = listMarkdown(path.join(RESEARCH, "wiki", "entities"));
  const concepts = listMarkdown(path.join(RESEARCH, "wiki", "concepts"));
  const syntheses = listMarkdown(path.join(RESEARCH, "wiki", "syntheses"));
  const survey = listMarkdown(path.join(RESEARCH, "survey"));

  if (sources.length !== EXPECTED.sources) fail("expected " + EXPECTED.sources + " sources, found " + sources.length);
  if (entities.length !== EXPECTED.entities) fail("expected " + EXPECTED.entities + " entities, found " + entities.length);
  if (concepts.length !== EXPECTED.concepts) fail("expected " + EXPECTED.concepts + " concepts, found " + concepts.length);
  if (syntheses.length !== EXPECTED.syntheses) fail("expected " + EXPECTED.syntheses + " syntheses, found " + syntheses.length);
  if (survey.length !== EXPECTED.survey) fail("expected " + EXPECTED.survey + " survey pages, found " + survey.length);

  const synthesisSlugs = syntheses.map((file) => path.basename(file, ".md")).sort();
  const expectedSynth = SYNTHESIS_ORDER.slice().sort();
  if (synthesisSlugs.join(",") !== expectedSynth.join(",")) {
    fail("synthesis slugs do not match the expected q1–q8 set plus wiki-migration-blockers");
  }

  const surveySlugs = survey.map((file) => path.basename(file, ".md")).sort();
  const expectedSurvey = SURVEY_ORDER.slice().sort();
  if (surveySlugs.join(",") !== expectedSurvey.join(",")) {
    fail("survey slugs do not match the expected orthodoxy set");
  }

  sources.forEach((file) => add(file, "source"));
  entities.forEach((file) => add(file, "entity"));
  concepts.forEach((file) => add(file, "concept"));
  syntheses.forEach((file) => add(file, "synthesis"));
  survey.forEach((file) => add(file, "survey"));

  return files;
}

function copyAsset(name) {
  const from = path.join(SITE_SRC, "assets", name);
  if (!fs.existsSync(from)) fail("missing site asset site/assets/" + name);
  fs.copyFileSync(from, path.join(OUT, "assets", name));
}

function buildIndexHtml(corpus) {
  const counts = corpus.counts;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>History of Religion</title>
  <meta name="description" content="A survey of religious history and the religious landscape today, compiled from the repository research files.">
  <link rel="icon" href="./assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="./assets/site.css">
</head>
<body>
  <a class="skip" href="#/" id="skip-to-content">Skip to content</a>
  <div class="shell">
    <aside class="sidebar" id="sidebar">
      <a class="brand" href="#/">
        <span class="brand-kicker">Research survey</span>
        <span class="brand-title">History of Religion</span>
      </a>
      <div class="toolbar">
        <input id="global-search" type="search" placeholder="Search the corpus" aria-label="Search the corpus">
      </div>
      <nav class="nav" id="nav" aria-label="Site"></nav>
    </aside>
    <div class="main">
      <div class="topbar">
        <button class="menu-toggle icon-btn" id="menu-toggle" type="button" aria-label="Open navigation">Menu</button>
        <div class="crumbs">Compiled from locked research files · ${counts.findings} findings · ${counts.syntheses} syntheses</div>
        <button class="icon-btn" id="theme-toggle" type="button">Dark</button>
      </div>
      <main id="view">
        <noscript>
          <h1>History of Religion</h1>
          <p>This static site needs JavaScript for hash routing. The compiled corpus contains ${counts.findings} findings rows, ${counts.syntheses} syntheses, ${counts.sources} sources, ${counts.entities} entities, ${counts.concepts} concepts, and ${counts.survey} survey pages.</p>
        </noscript>
      </main>
      <p class="footer-note">Figures and quotations are copied from <code>research/</code>. Wiki pages stay LEGACY-UNVERIFIED. Survey pages on orthodoxy name their sources and label contested or tradition-internal claims. Hash routes keep the site usable under a GitHub Pages project path.</p>
    </div>
  </div>
  <script src="./assets/app.js"></script>
</body>
</html>
`;
}

function verifyOutput(corpus) {
  const required = [
    path.join(OUT, "index.html"),
    path.join(OUT, ".nojekyll"),
    path.join(OUT, "assets", "site.css"),
    path.join(OUT, "assets", "app.js"),
    path.join(OUT, "assets", "favicon.svg"),
    path.join(OUT, "data", "corpus.json"),
  ];
  required.forEach((file) => {
    if (!fs.existsSync(file)) fail("missing build output " + path.relative(ROOT, file));
  });
  const html = readUtf8(path.join(OUT, "index.html"));
  if (!html.includes('href="./assets/site.css"') || !html.includes('src="./assets/app.js"')) {
    fail("index.html must use relative ./ asset paths");
  }
  if (html.includes('href="/') || html.includes('src="/')) {
    fail("index.html contains a root-absolute asset path");
  }
  if (corpus.findings.length !== EXPECTED.findings) fail("corpus findings count mismatch");
  if (corpus.pages.filter((p) => p.type === "synthesis").length !== EXPECTED.syntheses) {
    fail("corpus syntheses count mismatch");
  }
  if (corpus.pages.filter((p) => p.type === "survey").length !== EXPECTED.survey) {
    fail("corpus survey count mismatch");
  }
  const orthodoxy = corpus.pages.find((p) => p.slug === "what-is-orthodoxy");
  if (!orthodoxy || !/Four questions used on every page/i.test(orthodoxy.html)) {
    fail("overview survey page is missing the comparison frame");
  }
  corpus.pages
    .filter((p) => p.type === "survey" && p.slug !== "what-is-orthodoxy")
    .forEach((page) => {
      if (!/What is orthodoxy\?/i.test(page.html)) {
        fail("survey page " + page.slug + " is missing a What is orthodoxy? section");
      }
    });
  const ids = new Set(corpus.findings.map((row) => row.id));
  if (ids.size !== corpus.findings.length) fail("duplicate finding ids");
  ["c1-01", "c5-03", "c5-04", "c9-01"].forEach((id) => {
    if (!ids.has(id)) fail("expected finding " + id + " in compiled corpus");
  });
}

function main() {
  const allowlist = collectAllowlist();
  const findingsFile = allowlist.find((file) => file.role === "findings");
  const findings = parseTsv(readUtf8(findingsFile.absPath));
  if (findings.length !== EXPECTED.findings) {
    fail("expected " + EXPECTED.findings + " findings rows, found " + findings.length);
  }
  const findingIds = new Set(findings.map((row) => row.id));

  const catalog = {};
  const pages = [];

  function addPage(entry) {
    catalog[entry.slug] = entry;
    pages.push(entry);
  }

  allowlist.forEach((file) => {
    if (file.role === "findings") return;
    const raw = readUtf8(file.absPath);
    let slug;
    let type = file.role;
    let title;
    let body;
    let meta = {};

    if (file.role === "brief") {
      slug = "research-brief";
      title = "Research brief";
      body = raw;
    } else if (file.role === "findings-log") {
      slug = "findings-log";
      title = "Findings log";
      body = preprocessFindingsLog(raw);
    } else if (file.role === "wiki-index") {
      slug = "wiki-index";
      title = "Wiki index";
      body = raw;
    } else if (file.role === "wiki-log") {
      slug = "wiki-log";
      title = "Wiki log";
      body = raw;
    } else {
      const parsed = parseFrontMatter(raw);
      meta = parsed.meta;
      body = parsed.body;
      slug = meta.slug || path.basename(file.absPath, ".md");
      title = meta.title || slug;
      type = meta.type || file.role;
    }

    addPage({
      slug,
      type,
      title,
      wiki_status: meta.wiki_status || "",
      raw: meta.raw || "",
      sourcePath: file.rel,
      body,
      meta,
    });
  });

  const seenSlugs = new Set();
  pages.forEach((page) => {
    if (seenSlugs.has(page.slug)) fail("duplicate page slug " + page.slug);
    seenSlugs.add(page.slug);
    page.html = renderMarkdown(page.body, catalog, findingIds).replace(
      /^<h1\b[^>]*>[\s\S]*?<\/h1>\n?/,
      ""
    );
    page.html = wrapArabic(page.html);
    page.text = stripTags(page.html);
    page.excerpt = excerptFrom(page.text);
    delete page.body;
  });

  const snapshotRows = findings.filter((row) => /^c1-0[1-7]$/.test(row.id));
  if (snapshotRows.length !== 7) fail("expected seven 2020 count rows c1-01 through c1-07");

  const corpus = {
    generatedFrom: "research/",
    counts: {
      findings: findings.length,
      syntheses: pages.filter((p) => p.type === "synthesis").length,
      sources: pages.filter((p) => p.type === "source").length,
      entities: pages.filter((p) => p.type === "entity").length,
      concepts: pages.filter((p) => p.type === "concept").length,
      survey: pages.filter((p) => p.type === "survey").length,
      pages: pages.length,
    },
    questions: QUESTIONS,
    survey: SURVEY_ORDER.map((slug) => {
      const page = pages.find((item) => item.slug === slug);
      if (!page) fail("missing survey page " + slug);
      return {
        slug,
        title: page.title,
        kind: (page.meta && page.meta.kind) || "",
        href: slug === "what-is-orthodoxy" ? "#/orthodoxy" : "#/religions/" + slug,
      };
    }),
    findings,
    pages: pages.map((page) => ({
      slug: page.slug,
      type: page.type,
      title: page.title,
      wiki_status: page.wiki_status,
      raw: page.raw,
      sourcePath: page.sourcePath,
      html: page.html,
      text: page.text,
      excerpt: page.excerpt,
    })),
    snapshot: {
      global2020: snapshotRows.map((row) => ({
        id: row.id,
        status: row.status,
        short: shortLabelFromClaim(row),
        claim: row.claim,
      })),
    },
    allowlist: allowlist.map((file) => file.rel),
  };

  rmDir(OUT);
  ensureDir(path.join(OUT, "assets"));
  ensureDir(path.join(OUT, "data"));
  fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
  copyAsset("site.css");
  copyAsset("app.js");
  copyAsset("favicon.svg");
  fs.writeFileSync(path.join(OUT, "data", "corpus.json"), JSON.stringify(corpus));
  fs.writeFileSync(path.join(OUT, "index.html"), buildIndexHtml(corpus));
  verifyOutput(corpus);

  console.log(
    "built _site/: " +
      corpus.counts.pages +
      " pages, " +
      corpus.counts.findings +
      " findings, " +
      corpus.counts.syntheses +
      " syntheses, " +
      corpus.counts.sources +
      " sources, " +
      corpus.counts.entities +
      " entities, " +
      corpus.counts.concepts +
      " concepts, " +
      corpus.counts.survey +
      " survey pages"
  );
}

main();
