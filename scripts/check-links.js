#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "_site");

function fail(message) {
  console.error("link check failed: " + message);
  process.exit(1);
}

function read(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function collectHrefs(html) {
  const hrefs = [];
  const re = /href="([^"]+)"/g;
  let match;
  while ((match = re.exec(html))) hrefs.push(match[1]);
  return hrefs;
}

function knownHash(hash, corpus) {
  if (!hash || hash === "#" || hash === "#/") return true;
  const raw = hash.replace(/^#/, "");
  const pathPart = raw.split("?")[0];
  const parts = pathPart.split("/").filter(Boolean);
  if (parts.length === 0) return true;
  const [head, a] = parts;
  if (head === "brief" || head === "index" || head === "log" || head === "findings-log" || head === "search" || head === "blockers" || head === "orthodoxy") {
    return true;
  }
  if (/^q[1-8]$/.test(head)) return true;
  if (head === "q" && a && /^[1-8]$/.test(a)) return true;
  if (head === "findings" && !a) return true;
  if (head === "findings" && a) return corpus.findings.some((row) => row.id === a);
  if (head === "syntheses" && !a) return true;
  if (head === "syntheses" && a) return corpus.pages.some((page) => page.slug === a && page.type === "synthesis");
  if (head === "sources" && !a) return true;
  if (head === "sources" && a) return corpus.pages.some((page) => page.slug === a && page.type === "source");
  if (head === "entities" && !a) return true;
  if (head === "entities" && a) return corpus.pages.some((page) => page.slug === a && page.type === "entity");
  if (head === "concepts" && !a) return true;
  if (head === "concepts" && a) return corpus.pages.some((page) => page.slug === a && page.type === "concept");
  if (head === "religions" && !a) return true;
  if (head === "religions" && a) return corpus.pages.some((page) => page.slug === a && page.type === "survey");
  if (head === "page" && a) return corpus.pages.some((page) => page.slug === a);
  return false;
}

function main() {
  const indexPath = path.join(OUT, "index.html");
  const corpusPath = path.join(OUT, "data", "corpus.json");
  if (!fs.existsSync(indexPath) || !fs.existsSync(corpusPath)) {
    fail("build output missing; run node scripts/build.js first");
  }

  const html = read(indexPath);
  const corpus = JSON.parse(read(corpusPath));
  const problems = [];

  if (/<script[^>]+src=["']https?:/i.test(html) || /<link[^>]+href=["']https?:/i.test(html)) {
    problems.push("index.html loads a third-party script, font, or stylesheet");
  }
  if (/google-analytics|googletagmanager|gtag\(|document\.cookie/i.test(html + read(path.join(OUT, "assets", "app.js")))) {
    problems.push("analytics, tracking, or cookies found in the published client");
  }

  collectHrefs(html).forEach((href) => {
    if (href.startsWith("./") || href.startsWith("#")) return;
    if (/^https?:\/\//i.test(href)) problems.push("index.html has an external href " + href);
    if (href.startsWith("/")) problems.push("index.html has a root-absolute href " + href);
  });

  const slugs = new Set(corpus.pages.map((page) => page.slug));
  ["what-is-orthodoxy", "christians", "muslims", "hindus", "buddhists", "jews", "unaffiliated-orthodoxy", "other-religions"].forEach((slug) => {
    if (!slugs.has(slug)) problems.push("missing survey page " + slug);
  });

  corpus.pages.forEach((page) => {
    collectHrefs(page.html).forEach((href) => {
      if (href.startsWith("#")) {
        if (!knownHash(href, corpus)) problems.push(page.slug + " has a broken hash link " + href);
        return;
      }
      if (/^https?:\/\//i.test(href)) return;
      if (href.startsWith("./") || href.startsWith("mailto:")) return;
      problems.push(page.slug + " has an unexpected href " + href);
    });
    const wiki = page.html.match(/\[\[([^\]]+)\]\]/g);
    if (wiki) problems.push(page.slug + " still contains an unrendered wiki link");
  });

  const surveyDir = path.join(ROOT, "research", "survey");
  fs.readdirSync(surveyDir)
    .filter((name) => name.endsWith(".md"))
    .forEach((name) => {
      const text = read(path.join(surveyDir, name));
      const links = text.match(/\[\[([^\]]+)\]\]/g) || [];
      links.forEach((token) => {
        const slug = token.slice(2, -2).trim();
        if (!slugs.has(slug)) problems.push(name + " links to missing wiki slug " + slug);
      });
    });

  if (problems.length) {
    problems.forEach((item) => console.error(" - " + item));
    fail(problems.length + " problem" + (problems.length === 1 ? "" : "s"));
  }

  console.log(
    "link check passed: " +
      corpus.pages.length +
      " pages, " +
      corpus.counts.survey +
      " survey pages, hash routes resolve"
  );
}

main();
