(function () {
  const THEME_KEY = "hor-theme";
  const state = {
    corpus: null,
    route: { name: "home", params: {}, query: {} },
  };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function parseHash() {
    const raw = (location.hash || "#/").replace(/^#/, "") || "/";
    const [pathPart, queryPart] = raw.split("?");
    const parts = pathPart.split("/").filter(Boolean);
    const query = {};
    if (queryPart) {
      new URLSearchParams(queryPart).forEach((v, k) => {
        query[k] = v;
      });
    }
    if (parts.length === 0) return { name: "home", params: {}, query };
    const [head, a, b] = parts;
    if (head === "q" && a) return { name: "question", params: { n: a }, query };
    if (/^q[1-8]$/.test(head)) return { name: "question", params: { n: head.slice(1) }, query };
    if (head === "syntheses" && a) return { name: "page", params: { slug: a }, query };
    if (head === "syntheses") return { name: "catalog", params: { type: "synthesis" }, query };
    if (head === "sources" && a) return { name: "page", params: { slug: a }, query };
    if (head === "sources") return { name: "catalog", params: { type: "source" }, query };
    if (head === "entities" && a) return { name: "page", params: { slug: a }, query };
    if (head === "entities") return { name: "catalog", params: { type: "entity" }, query };
    if (head === "concepts" && a) return { name: "page", params: { slug: a }, query };
    if (head === "concepts") return { name: "catalog", params: { type: "concept" }, query };
    if (head === "orthodoxy") return { name: "page", params: { slug: "what-is-orthodoxy" }, query };
    if (head === "religions" && a) return { name: "page", params: { slug: a }, query };
    if (head === "religions") return { name: "catalog", params: { type: "survey" }, query };
    if (head === "findings" && a) return { name: "finding", params: { id: a }, query };
    if (head === "findings") return { name: "findings", params: {}, query };
    if (head === "page" && a) return { name: "page", params: { slug: a }, query };
    if (head === "brief") return { name: "page", params: { slug: "research-brief" }, query };
    if (head === "index") return { name: "page", params: { slug: "wiki-index" }, query };
    if (head === "log") return { name: "page", params: { slug: "wiki-log" }, query };
    if (head === "findings-log") return { name: "page", params: { slug: "findings-log" }, query };
    if (head === "search") return { name: "search", params: {}, query };
    if (head === "blockers") return { name: "page", params: { slug: "wiki-migration-blockers" }, query };
    return { name: "missing", params: { path: parts.join("/") }, query };
  }

  function hrefForPage(page) {
    if (!page) return "#/";
    if (page.slug === "research-brief") return "#/brief";
    if (page.slug === "wiki-index") return "#/index";
    if (page.slug === "wiki-log") return "#/log";
    if (page.slug === "findings-log") return "#/findings-log";
    if (page.type === "synthesis") {
      const q = state.corpus.questions.find((item) => item.slug === page.slug);
      if (q) return "#/q" + q.n;
      return "#/syntheses/" + page.slug;
    }
    if (page.type === "source") return "#/sources/" + page.slug;
    if (page.type === "entity") return "#/entities/" + page.slug;
    if (page.type === "concept") return "#/concepts/" + page.slug;
    if (page.type === "survey") {
      return page.slug === "what-is-orthodoxy" ? "#/orthodoxy" : "#/religions/" + page.slug;
    }
    return "#/page/" + page.slug;
  }

  function pageBySlug(slug) {
    return state.corpus.pages.find((p) => p.slug === slug);
  }

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
    const btn = $("#theme-toggle");
    if (btn) btn.textContent = theme === "dark" ? "Light" : "Dark";
  }

  function initTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    const theme = stored || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(theme);
  }

  function markActive() {
    const hash = location.hash || "#/";
    $$(".nav a").forEach((a) => {
      const target = a.getAttribute("href");
      a.classList.toggle("active", target === hash || (hash === "" && target === "#/"));
    });
  }

  function renderNav() {
    const q = state.corpus.questions;
    const modern = q.filter((item) => item.era === "modern");
    const historical = q.filter((item) => item.era === "historical");
    const link = (href, label, extra) =>
      `<a href="${href}" class="${extra || ""}">${escapeHtml(label)}</a>`;
    $("#nav").innerHTML = `
      <div class="nav-group">
        <p class="nav-label">Survey</p>
        ${link("#/", "Home")}
        ${link("#/brief", "Research brief")}
        ${link("#/findings", "Findings explorer")}
        ${link("#/search", "Search")}
      </div>
      <div class="nav-group">
        <p class="nav-label">Orthodoxy</p>
        ${link("#/orthodoxy", "What is orthodoxy?")}
        ${(state.corpus.survey || [])
          .filter((item) => item.slug !== "what-is-orthodoxy")
          .map((item) => link(item.href, item.title, "sub"))
          .join("")}
      </div>
      <div class="nav-group">
        <p class="nav-label">Modern landscape</p>
        ${modern.map((item) => link("#/q" + item.n, "Q" + item.n + " · " + item.short, "sub")).join("")}
      </div>
      <div class="nav-group">
        <p class="nav-label">Primary inscriptions & texts</p>
        ${historical.map((item) => link("#/q" + item.n, "Q" + item.n + " · " + item.short, "sub")).join("")}
      </div>
      <div class="nav-group">
        <p class="nav-label">Wiki</p>
        ${link("#/syntheses", "Syntheses")}
        ${link("#/sources", "Sources")}
        ${link("#/entities", "Entities")}
        ${link("#/concepts", "Concepts")}
        ${link("#/index", "Catalog")}
        ${link("#/findings-log", "Findings log")}
        ${link("#/log", "Wiki log")}
        ${link("#/blockers", "Migration blockers")}
      </div>
    `;
  }

  function statusPills(findings) {
    const counts = { kept: 0, dropped: 0, contested: 0 };
    findings.forEach((row) => {
      if (counts[row.status] != null) counts[row.status] += 1;
    });
    return `
      <span class="pill kept">${counts.kept} kept</span>
      <span class="pill dropped">${counts.dropped} dropped</span>
      <span class="pill contested">${counts.contested} contested</span>
    `;
  }

  function renderHome() {
    const c = state.corpus;
    const snap = c.snapshot;
    return `
      <header class="hero">
        <p class="kicker">Comparative history · locked research files</p>
        <h1>History of Religion</h1>
        <p class="lede">A survey of religious history and the religious landscape today, compiled from the repository’s research brief, findings table, cycle log, and wiki. Every figure on this site is taken from those files. Wiki pages remain <strong>LEGACY-UNVERIFIED</strong> while <code>research/raw/</code> is empty.</p>
        <div class="meta-row">
          <span class="chip">${c.counts.findings} findings rows</span>
          <span class="chip">${c.counts.syntheses} syntheses</span>
          <span class="chip">${c.counts.sources} sources</span>
          <span class="chip">${c.counts.entities} entities</span>
          <span class="chip">${c.counts.concepts} concepts</span>
          <span class="chip">${c.counts.survey || 0} survey pages</span>
          ${statusPills(c.findings)}
        </div>
      </header>

      <section class="section">
        <h2>2020 global counts, from findings.tsv</h2>
        <p class="muted">These sentences are the kept rows <code>c1-01</code> through <code>c1-07</code>, copied from the locked table. They are not a new estimate.</p>
        <div class="grid">
          ${snap.global2020
            .map(
              (row) => `
            <article class="card">
              <p class="kicker">${escapeHtml(row.id)} · ${escapeHtml(row.status)}</p>
              <h3><a href="#/findings/${escapeHtml(row.id)}">${escapeHtml(row.short)}</a></h3>
              <p>${escapeHtml(row.claim)}</p>
            </article>`
            )
            .join("")}
        </div>
      </section>

      <section class="section">
        <h2>What is orthodoxy for each religion?</h2>
        <p class="muted">Survey pages for every group this site already counts. Each page asks what that tradition treats as right belief and right practice, who decides, and how dissent was handled. Where a tradition has no single orthodoxy, the page says so.</p>
        <div class="grid">
          ${(c.survey || [])
            .map((item) => {
              const page = pageBySlug(item.slug);
              return `
              <article class="card">
                <a class="cover" href="${item.href}">
                  <p class="kicker">${item.slug === "what-is-orthodoxy" ? "Overview" : item.kind === "category" ? "Survey category" : "Religion"}</p>
                  <h3>${escapeHtml(item.title)}</h3>
                  <p>${escapeHtml(page ? page.excerpt : "")}</p>
                </a>
              </article>`;
            })
            .join("")}
        </div>
      </section>

      <section class="section">
        <h2>Eight brief questions</h2>
        <div class="grid">
          ${c.questions
            .map((item) => {
              const page = pageBySlug(item.slug);
              return `
              <article class="card">
                <a class="cover" href="#/q${item.n}">
                  <p class="kicker">${item.era === "modern" ? "Modern survey" : "Primary text"} · Q${item.n}</p>
                  <h3>${escapeHtml(page ? page.title : item.short)}</h3>
                  <p>${escapeHtml(item.blurb)}</p>
                </a>
              </article>`;
            })
            .join("")}
        </div>
      </section>

      <section class="section">
        <h2>How to read the record</h2>
        <div class="grid">
          <article class="card">
            <p class="kicker">Provenance</p>
            <h3><a href="#/brief">Research brief</a></h3>
            <p>The eight questions, authorities, and keep rule that scoped the locked research loop.</p>
          </article>
          <article class="card">
            <p class="kicker">Table</p>
            <h3><a href="#/findings">Findings explorer</a></h3>
            <p>All ${c.counts.findings} rows from <code>research/findings.tsv</code>, filterable by status, question, and text.</p>
          </article>
          <article class="card">
            <p class="kicker">Narrative</p>
            <h3><a href="#/findings-log">Findings log</a></h3>
            <p>Nine cycle syntheses covering questions 1–8, including the later Arabic reading of the Dome of the Rock.</p>
          </article>
          <article class="card">
            <p class="kicker">Limits</p>
            <h3><a href="#/blockers">Migration blockers</a></h3>
            <p>The wiki records that no legacy row is a KEEP, the raw shelf is empty, and the lab gate is blocked.</p>
          </article>
        </div>
      </section>
    `;
  }

  function renderCatalog(type) {
    const labels = {
      synthesis: "Syntheses",
      source: "Sources",
      entity: "Entities",
      concept: "Concepts",
      survey: "Religions and orthodoxy",
    };
    const pages = state.corpus.pages
      .filter((p) => p.type === type)
      .sort((a, b) => {
        if (type === "survey") {
          const order = (state.corpus.survey || []).map((item) => item.slug);
          return order.indexOf(a.slug) - order.indexOf(b.slug);
        }
        return a.slug.localeCompare(b.slug);
      });
    const surveyCatalog = type === "survey";
    return `
      <header class="hero">
        <p class="kicker">${surveyCatalog ? "Survey catalog" : "Wiki catalog"}</p>
        <h1>${labels[type] || type}</h1>
        <p class="lede">${
          surveyCatalog
            ? pages.length + " survey pages compiled from <code>research/survey/</code>. These essays name their sources. They are not wiki KEEP judgments."
            : pages.length + " pages compiled from <code>research/wiki/</code>. Status on every seeded page is LEGACY-UNVERIFIED."
        }</p>
      </header>
      <div class="grid">
        ${pages
          .map(
            (page) => `
          <article class="card">
            <a class="cover" href="${hrefForPage(page)}">
              <p class="kicker">${escapeHtml(page.wiki_status || page.type)}</p>
              <h3>${escapeHtml(page.title)}</h3>
              <p>${escapeHtml(page.excerpt)}</p>
            </a>
          </article>`
          )
          .join("")}
      </div>
    `;
  }

  function renderPage(slug) {
    const page = pageBySlug(slug);
    if (!page) return renderMissing(slug);
    return `
      <header class="hero">
        <p class="kicker">${escapeHtml(page.type)} · ${escapeHtml(page.slug)}</p>
        <h1>${escapeHtml(page.title)}</h1>
        <div class="meta-row">
          ${page.wiki_status ? `<span class="pill">${escapeHtml(page.wiki_status)}</span>` : ""}
          ${page.raw ? `<span class="chip">raw: ${escapeHtml(page.raw)}</span>` : ""}
          <span class="chip">${escapeHtml(page.sourcePath)}</span>
        </div>
      </header>
      ${
        page.type === "survey"
          ? `<div class="banner">Survey essay. Claims name their sources. Contested and tradition-internal claims are labeled. This page does not change the locked findings or the wiki statuses.</div>`
          : page.wiki_status
            ? `<div class="banner">This page is compiled from the wiki without changing its claims. A legacy <code>kept</code> cell is not a wiki KEEP. Raw originals are missing.</div>`
            : ""
      }
      <article class="prose">${page.html}</article>
    `;
  }

  function unique(values) {
    return Array.from(new Set(values));
  }

  function renderFindings(query) {
    const q = (query.q || "").trim().toLowerCase();
    const status = query.status || "";
    const question = query.question || "";
    const cycle = query.cycle || "";
    const rows = state.corpus.findings.filter((row) => {
      if (status && row.status !== status) return false;
      if (question && String(row.question_n) !== String(question)) return false;
      if (cycle && String(row.cycle) !== String(cycle)) return false;
      if (!q) return true;
      const hay = [row.id, row.claim, row.note, row.locator, row.source_url, row.source_tier, row.status]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
    const questions = unique(state.corpus.findings.map((r) => r.question_n)).sort((a, b) => a - b);
    const cycles = unique(state.corpus.findings.map((r) => r.cycle)).sort((a, b) => a - b);
    return `
      <header class="hero">
        <p class="kicker">Locked table · research/findings.tsv</p>
        <h1>Findings explorer</h1>
        <p class="lede">Every row below is a real record from the locked TSV. Status values are the legacy cells <code>kept</code>, <code>dropped</code>, and <code>contested</code>. They are not wiki KEEP judgments.</p>
        <div class="meta-row">${statusPills(state.corpus.findings)}<span class="chip">${state.corpus.findings.length} rows in the file</span></div>
      </header>
      <form class="filters" id="finding-filters">
        <label>Search
          <input type="search" name="q" value="${escapeHtml(query.q || "")}" placeholder="Claim, locator, id…">
        </label>
        <label>Status
          <select name="status">
            <option value="">All</option>
            <option value="kept"${status === "kept" ? " selected" : ""}>kept</option>
            <option value="dropped"${status === "dropped" ? " selected" : ""}>dropped</option>
            <option value="contested"${status === "contested" ? " selected" : ""}>contested</option>
          </select>
        </label>
        <label>Question
          <select name="question">
            <option value="">All</option>
            ${questions
              .map((n) => `<option value="${n}"${String(question) === String(n) ? " selected" : ""}>Question ${n}</option>`)
              .join("")}
          </select>
        </label>
        <label>Cycle
          <select name="cycle">
            <option value="">All</option>
            ${cycles
              .map((n) => `<option value="${n}"${String(cycle) === String(n) ? " selected" : ""}>Cycle ${n}</option>`)
              .join("")}
          </select>
        </label>
        <label>&nbsp;<button type="submit">Apply</button></label>
      </form>
      <p class="countline">${rows.length} matching row${rows.length === 1 ? "" : "s"}</p>
      <div class="table-wrap">
        <table class="data">
          <thead>
            <tr>
              <th>Id</th>
              <th>Status</th>
              <th>Q</th>
              <th>Claim</th>
              <th>Locator</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row) => `
              <tr>
                <td><a href="#/findings/${escapeHtml(row.id)}">${escapeHtml(row.id)}</a></td>
                <td><span class="pill ${escapeHtml(row.status)}">${escapeHtml(row.status)}</span></td>
                <td>${escapeHtml(row.question_n)}</td>
                <td>${escapeHtml(row.claim)}</td>
                <td>${escapeHtml(row.locator)}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderFinding(id) {
    const row = state.corpus.findings.find((item) => item.id === id);
    if (!row) return renderMissing(id);
    const question = state.corpus.questions.find((item) => String(item.n) === String(row.question_n));
    return `
      <header class="hero">
        <p class="kicker">Finding ${escapeHtml(row.id)}</p>
        <h1>${escapeHtml(row.id)}</h1>
        <div class="meta-row">
          <span class="pill ${escapeHtml(row.status)}">${escapeHtml(row.status)}</span>
          <span class="chip">cycle ${escapeHtml(row.cycle)}</span>
          <span class="chip">question ${escapeHtml(row.question_n)}</span>
          <span class="chip">${escapeHtml(row.source_tier)}</span>
        </div>
      </header>
      <article class="prose">
        <h2>Claim</h2>
        <blockquote><p>${escapeHtml(row.claim)}</p></blockquote>
        <h2>Note</h2>
        <p>${escapeHtml(row.note)}</p>
        <h2>Locator</h2>
        <p><code>${escapeHtml(row.locator)}</code></p>
        <h2>Legacy URL</h2>
        <p><a href="${escapeHtml(row.source_url)}" rel="noopener noreferrer">${escapeHtml(row.source_url)}</a></p>
        <p class="muted">The URL is a pointer stored in the TSV. This site does not fetch it.</p>
        ${
          question
            ? `<p>Question page: <a href="#/q${question.n}">${escapeHtml(question.short)}</a></p>`
            : ""
        }
        <p><a href="#/findings">Back to the explorer</a></p>
      </article>
    `;
  }

  function highlight(text, query) {
    const safe = escapeHtml(text);
    if (!query) return safe;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp(escaped, "ig"), (m) => `<mark>${m}</mark>`);
  }

  function renderSearch(query) {
    const q = (query.q || $("#global-search") && $("#global-search").value || "").trim();
    const type = query.type || "";
    const needle = q.toLowerCase();
    const hits = [];
    if (needle) {
      state.corpus.pages.forEach((page) => {
        const typeMap = {
          Syntheses: "synthesis",
          Sources: "source",
          Entities: "entity",
          Concepts: "concept",
          Survey: "survey",
        };
        if (type === "Findings") return;
        if (type && page.type !== typeMap[type]) {
          return;
        }
        const hay = (page.title + " " + page.text).toLowerCase();
        if (hay.includes(needle)) {
          const idx = hay.indexOf(needle);
          const start = Math.max(0, idx - 80);
          hits.push({
            kind: page.type,
            title: page.title,
            href: hrefForPage(page),
            snippet: page.text.slice(start, start + 220),
          });
        }
      });
      if (!type || type === "Findings") {
        state.corpus.findings.forEach((row) => {
          const hay = [row.id, row.claim, row.note, row.locator].join(" ").toLowerCase();
          if (hay.includes(needle)) {
            hits.push({
              kind: "finding",
              title: row.id + " · " + row.status,
              href: "#/findings/" + row.id,
              snippet: row.claim,
            });
          }
        });
      }
    }
    return `
      <header class="hero">
        <p class="kicker">Client-side index</p>
        <h1>Search</h1>
        <p class="lede">Full-text search across syntheses, findings, sources, entities, concepts, survey pages, the brief, and the logs. No network request is made.</p>
      </header>
      <form class="filters" id="search-form">
        <label>Query
          <input type="search" name="q" value="${escapeHtml(q)}" placeholder="Search the corpus">
        </label>
        <label>Type
          <select name="type">
            <option value="">All</option>
            ${["Syntheses", "Findings", "Sources", "Entities", "Concepts", "Survey"]
              .map((label) => `<option value="${label}"${type === label ? " selected" : ""}>${label}</option>`)
              .join("")}
          </select>
        </label>
        <label>&nbsp;<button type="submit">Search</button></label>
      </form>
      ${
        !needle
          ? `<p class="muted">Enter a term to search ${state.corpus.pages.length} pages and ${state.corpus.findings.length} findings.</p>`
          : `<p class="countline">${hits.length} result${hits.length === 1 ? "" : "s"} for “${escapeHtml(q)}”</p>` +
            hits
              .map(
                (hit) => `
            <article class="search-hit card">
              <p class="kicker">${escapeHtml(hit.kind)}</p>
              <h3><a href="${hit.href}">${highlight(hit.title, q)}</a></h3>
              <p>${highlight(hit.snippet, q)}</p>
            </article>`
              )
              .join("")
      }
    `;
  }

  function renderMissing(path) {
    return `
      <header class="hero">
        <p class="kicker">Not in the compiled corpus</p>
        <h1>Page not found</h1>
        <p class="lede">No compiled page matches <code>${escapeHtml(path)}</code>. This site only publishes files on the build allowlist.</p>
        <p><a href="#/">Return home</a></p>
      </header>
    `;
  }

  function render() {
    state.route = parseHash();
    const view = $("#view");
    const route = state.route;
    let html = "";
    let title = "History of Religion";
    if (route.name === "home") html = renderHome();
    else if (route.name === "catalog") {
      html = renderCatalog(route.params.type);
      title = route.params.type + " · History of Religion";
    } else if (route.name === "page") {
      html = renderPage(route.params.slug);
      const page = pageBySlug(route.params.slug);
      if (page) title = page.title + " · History of Religion";
    } else if (route.name === "question") {
      const item = state.corpus.questions.find((q) => String(q.n) === String(route.params.n));
      html = item ? renderPage(item.slug) : renderMissing("q" + route.params.n);
      if (item) title = item.short + " · History of Religion";
    } else if (route.name === "findings") html = renderFindings(route.query);
    else if (route.name === "finding") html = renderFinding(route.params.id);
    else if (route.name === "search") html = renderSearch(route.query);
    else html = renderMissing(route.params.path || "");
    view.innerHTML = html;
    document.title = title;
    markActive();
    document.body.classList.remove("nav-open");
    window.scrollTo(0, 0);
    bindView();
  }

  function bindView() {
    const findingForm = $("#finding-filters");
    if (findingForm) {
      const applyFindings = () => {
        const data = new FormData(findingForm);
        const params = new URLSearchParams();
        ["q", "status", "question", "cycle"].forEach((key) => {
          const value = String(data.get(key) || "").trim();
          if (value) params.set(key, value);
        });
        location.hash = "#/findings" + (params.toString() ? "?" + params.toString() : "");
      };
      findingForm.addEventListener("submit", (event) => {
        event.preventDefault();
        applyFindings();
      });
      findingForm.addEventListener("change", applyFindings);
    }
    const searchForm = $("#search-form");
    if (searchForm) {
      const applySearch = () => {
        const data = new FormData(searchForm);
        const params = new URLSearchParams();
        const q = String(data.get("q") || "").trim();
        const type = String(data.get("type") || "").trim();
        if (q) params.set("q", q);
        if (type) params.set("type", type);
        location.hash = "#/search" + (params.toString() ? "?" + params.toString() : "");
      };
      searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        applySearch();
      });
      searchForm.addEventListener("change", applySearch);
    }
  }

  function bindChrome() {
    $("#theme-toggle").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(next);
    });
    $("#menu-toggle").addEventListener("click", () => {
      document.body.classList.toggle("nav-open");
    });
    $("#skip-to-content").addEventListener("click", (event) => {
      event.preventDefault();
      const view = $("#view");
      view.setAttribute("tabindex", "-1");
      view.focus();
    });
    $("#global-search").addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        const q = event.target.value.trim();
        location.hash = "#/search" + (q ? "?q=" + encodeURIComponent(q) : "");
      }
    });
    window.addEventListener("hashchange", render);
  }

  async function boot() {
    initTheme();
    const res = await fetch("./data/corpus.json");
    if (!res.ok) {
      $("#view").innerHTML = "<p>The compiled corpus could not be loaded.</p>";
      return;
    }
    state.corpus = await res.json();
    renderNav();
    bindChrome();
    render();
  }

  boot();
})();
