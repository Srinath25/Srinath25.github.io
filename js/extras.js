/* =========================================================
   Srinath Ravi — Portfolio · extras
   On-call (dark) mode, terminal mode, Ctrl+K command palette,
   live ops dashboard, architecture map, certificate flip card.
   Uses window.site (exposed by js/main.js).
   ========================================================= */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const site = window.site || { scrollTo: (el) => el.scrollIntoView({ behavior: "smooth" }), getLenis: () => null };
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const icons = () => window.lucide && lucide.createIcons({ attrs: { "stroke-width": 1.6 } });
  const EMAIL = "sritharun256@gmail.com";
  const LINKS = {
    linkedin: "https://www.linkedin.com/in/srinath-ravi-72a2a41a3",
    youtube: "https://www.youtube.com/channel/UCmTMf9i26_RrulOsCANiVKQ",
    github: "https://github.com/Srinath25",
    source: "https://github.com/Srinath25/Srinath25.github.io",
    pipeline: "https://github.com/Srinath25/Srinath25.github.io/actions",
  };
  const downloadResume = () => { const a = $("a[download]"); a && a.click(); };
  const goTo = (sel) => { const el = sel === "#top" ? 0 : $(sel); if (el !== null) site.scrollTo(el); };
  const pauseScroll = (on) => { const l = site.getLenis(); l && (on ? l.stop() : l.start()); };

  /* ---------------- On-call (dark) mode ---------------- */
  const root = document.documentElement;
  const themeBtn = $(".js-theme");
  const pager = document.createElement("div");
  pager.className = "pager"; pager.setAttribute("role", "status");
  document.body.appendChild(pager);
  let pagerTimer;
  const page = (title, sub, ack) => {
    pager.innerHTML = `<div class="pager__icon"><i data-lucide="${ack ? "check" : "siren"}"></i></div><div><b>${esc(title)}</b><span>${esc(sub)}</span></div>`;
    icons();
    pager.classList.remove("is-ack"); pager.classList.add("is-on");
    clearTimeout(pagerTimer);
    if (!ack) pagerTimer = setTimeout(() => { pager.classList.add("is-ack"); pager.querySelector("b").textContent = "Acknowledged by Srinath"; pager.querySelector("span").textContent = "MTTA 2s · all systems operational"; pager.querySelector(".pager__icon").innerHTML = '<i data-lucide="check"></i>'; icons(); pagerTimer = setTimeout(() => pager.classList.remove("is-on"), 2600); }, 1800);
    else pagerTimer = setTimeout(() => pager.classList.remove("is-on"), 2400);
  };
  const setTheme = (mode, announce = true) => {
    const dark = mode === "dark";
    root.classList.add("theme-anim");
    if (dark) root.dataset.theme = "dark"; else delete root.dataset.theme;
    setTimeout(() => root.classList.remove("theme-anim"), 600);
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(dark));
      themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to on-call (dark) mode");
    }
    const meta = $('meta[name="theme-color"]'); meta && meta.setAttribute("content", dark ? "#0b0c12" : "#eef0f7");
    if (announce) dark ? page("PAGE: on-call mode enabled", "incident #42 · severity: just vibes") : page("Resolved: back to daylight", "on-call shift ended · handover complete", true);
  };
  const isDark = () => root.dataset.theme === "dark";
  site.setTheme = setTheme;
  if (themeBtn) {
    themeBtn.setAttribute("aria-pressed", String(isDark()));
    themeBtn.addEventListener("click", () => setTheme(isDark() ? "light" : "dark"));
  }

  /* ---------------- Shared: read the page as data ---------------- */
  const data = {
    projects: () => $$(".project[data-case]").map((p, i) => ({ key: p.dataset.case, n: i + 1, title: $("h3", p).textContent.trim() })),
    jobs: () => $$(".stage:not(.stage--gate)").map((s) => ({
      role: $(".job__head h3", s).textContent.trim(),
      company: $(".job__head p", s).textContent.split("·")[0].trim(),
      dates: $(".job__date", s).textContent.trim(),
      live: s.classList.contains("stage--prod"),
    })),
    skills: () => $$(".skill-group").map((g) => ({ group: $("h4", g).textContent.trim(), items: $("p", g).textContent.trim() })),
    sections: [
      ["Home", "#top", "home"], ["About", "#about", "user"], ["Experience", "#experience", "git-branch"],
      ["Architecture map", "#platform", "network"], ["Work", "#work", "folder-kanban"], ["Toolbox", "#skills", "wrench"],
      ["Live ops", "#ops", "activity"], ["Contact", "#contact", "mail"],
    ],
  };

  /* =========================================================
     Terminal mode  ( ` or ~ to toggle )
     ========================================================= */
  const term = document.createElement("dialog");
  term.className = "term"; term.setAttribute("aria-label", "Terminal"); term.setAttribute("data-lenis-prevent", "");
  term.innerHTML = `
    <div class="term__bar mono"><span class="term__dots"><i></i><i></i><i></i></span><span>srinath@portfolio: ~</span><button class="term__x" type="button" aria-label="Close terminal"><i data-lucide="x"></i></button></div>
    <div class="term__out" aria-live="polite"></div>
    <form class="term__line"><label class="mono" for="term-in"><span class="c-green">srinath@portfolio</span>:<span class="c-blue">~</span>$</label><input id="term-in" class="mono" autocomplete="off" autocapitalize="off" spellcheck="false" /></form>`;
  document.body.appendChild(term);
  const out = $(".term__out", term), input = $("input", term);
  const hist = []; let hi = 0, booted = false;
  const print = (html, cls = "") => { const d = document.createElement("div"); d.className = "term__row " + cls; d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; };
  const link = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;
  const pad = (s, n) => esc(String(s).padEnd(n));
  const table = (head, rows) => {
    const w = head.map((h, i) => Math.max(h.length, ...rows.map((r) => String(r[i]).length)) + 2);
    return `<pre>${[head, ...rows].map((r, ri) => r.map((c, i) => (ri ? pad(c, w[i]) : `<b>${pad(c, w[i])}</b>`)).join("")).join("\n")}</pre>`;
  };
  const COMMANDS = {
    help: () => print(`<pre>${[
      ["whoami", "who is this guy"], ["about", "the short version"], ["ls", "list everything"],
      ["projects", "list projects"], ["open &lt;n|name&gt;", "open a project case study"],
      ["kubectl get experience", "career, as a table"], ["kubectl get skills", "skills, as running pods"],
      ["cat skills.yaml", "skills, as YAML"], ["videos", "latest YouTube uploads"], ["ops", "live deploy stats"],
      ["resume", "download my résumé"], ["contact", "how to reach me"], ["social", "links"],
      ["goto &lt;section&gt;", "scroll the page (about, experience, work, skills, ops, contact)"],
      ["theme dark|light", "on-call mode"], ["clear", "clear the screen"], ["exit", "close the terminal"],
    ].map(([c, d]) => `<span class="c-yellow">${c.padEnd(26).replace(/&lt;|&gt;/g, (m) => m)}</span>${d}`).join("\n")}</pre>`),
    whoami: () => print(`<b>Srinath Ravi</b> — DevOps Engineer &amp; Team Lead · Bengaluru, India\nAWS Certified Solutions Architect – Associate · 5+ years · leads a team of 5`, "pre-wrap"),
    about: () => print(esc($(".about__statement")?.textContent.trim() || ""), "pre-wrap"),
    ls: (args) => {
      if (args[0] && /project/.test(args[0])) return COMMANDS.projects();
      print(`<span class="c-blue">experience/</span>  <span class="c-blue">projects/</span>  about.md  skills.yaml  resume.pdf  contact.txt  videos.json`);
    },
    projects: () => print(data.projects().map((p) => `<span class="c-yellow">[${p.n}]</span> ${pad(p.key, 10)} ${esc(p.title)}`).join("<br>") + `<br><span class="muted">→ open &lt;n&gt; to read a case study</span>`),
    open: (args) => {
      const q = (args.join(" ") || "").toLowerCase();
      if (!q) return print("usage: open &lt;n|name&gt; — see <b>projects</b>", "muted");
      if (["linkedin", "youtube", "github"].includes(q)) { window.open(LINKS[q], "_blank", "noopener"); return print(`opening ${q}…`); }
      const list = data.projects();
      const p = list.find((x) => String(x.n) === q || x.key === q) || list.find((x) => x.title.toLowerCase().includes(q));
      if (!p) return print(`open: no project matching "${esc(q)}"`, "err");
      print(`opening <b>${esc(p.title)}</b>…`);
      setTimeout(() => { closeTerm(); site.openCase && site.openCase(p.key); }, 350);
    },
    kubectl: (args) => {
      const [verb, what] = args;
      if (verb === "get" && /^(experience|exp|jobs?)$/.test(what || "")) {
        return print(table(["NAME", "COMPANY", "DATES", "STATUS"], data.jobs().reverse().map((j) => [j.role, j.company, j.dates.replace(/\s+/g, " "), j.live ? "Running" : "Completed"])));
      }
      if (verb === "get" && /^(skills?|pods?)$/.test(what || "")) {
        const names = Object.values(site.SKILL_NAME || {});
        return print(table(["NAME", "READY", "STATUS", "RESTARTS"], names.map((n) => [n.toLowerCase().replace(/[^a-z0-9]+/g, "-"), "1/1", "Running", "0"])));
      }
      if (verb === "describe") return COMMANDS.whoami();
      print("usage: kubectl get experience | kubectl get skills", "muted");
    },
    cat: (args) => {
      const f = (args[0] || "").toLowerCase();
      if (f.startsWith("skills")) return print(`<pre>${data.skills().map((s) => `<span class="c-blue">${esc(s.group.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""))}:</span>\n${s.items.split(/,\s*/).map((i) => `  - ${esc(i)}`).join("\n")}`).join("\n")}</pre>`);
      if (f.startsWith("about")) return COMMANDS.about();
      if (f.startsWith("contact")) return COMMANDS.contact();
      if (f.startsWith("resume")) return COMMANDS.resume();
      if (f.startsWith("videos")) return COMMANDS.videos();
      print(`cat: ${esc(f || "?")}: No such file — try <b>ls</b>`, "err");
    },
    resume: () => { print("downloading Srinath_Ravi_Resume.pdf… ✓"); downloadResume(); },
    contact: () => print(`email     <a href="mailto:${EMAIL}">${EMAIL}</a>\nlocation  Bengaluru, India (IST)\nopen to   DevOps, Cloud &amp; AIOps roles`, "pre-wrap"),
    email: () => { location.href = `mailto:${EMAIL}`; print(`opening mail to ${EMAIL}…`); },
    social: () => print(`linkedin  ${link(LINKS.linkedin, "linkedin.com/in/srinath-ravi-72a2a41a3")}\nyoutube   ${link(LINKS.youtube, "Daily DevOps")}\ngithub    ${link(LINKS.github, "github.com/Srinath25")}`, "pre-wrap"),
    videos: async () => {
      try {
        const v = await fetch("assets/videos.json", { cache: "no-cache" }).then((r) => r.json());
        print(v.slice(0, 5).map((x) => `<span class="muted">${x.published}</span>  ${link("https://www.youtube.com/watch?v=" + x.id, x.title)}`).join("<br>"));
      } catch (e) { print("videos: feed unavailable", "err"); }
    },
    ops: async () => {
      try {
        const o = await fetch("assets/ops.json", { cache: "no-cache" }).then((r) => r.json());
        print(`deploys        ${o.deploys}\nsuccess rate   ${o.success_rate}%\nlast deploy    ${o.last_deploy?.slice(0, 16).replace("T", " ")} UTC (${o.last_sha})\nmedian build   ${o.median_duration_s}s`, "pre-wrap");
      } catch (e) { print("ops: stats not generated yet", "err"); }
    },
    goto: (args) => {
      const q = (args[0] || "").toLowerCase();
      const s = data.sections.find(([n, , ]) => n.toLowerCase().startsWith(q));
      if (!q || !s) return print("usage: goto about|experience|work|skills|ops|contact", "muted");
      closeTerm(); goTo(s[1]);
    },
    theme: (args) => { const m = args[0] === "light" ? "light" : args[0] === "dark" ? "dark" : isDark() ? "light" : "dark"; setTheme(m); print(`theme set to ${m}`); },
    date: () => print(new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" }) + " IST"),
    uptime: () => print("up since 2019 · 0 unplanned downtime on EKS upgrades · load average: coffee, coffee, coffee"),
    echo: (args) => print(esc(args.join(" "))),
    history: () => print(hist.map((h, i) => `${String(i + 1).padStart(4)}  ${esc(h)}`).join("\n"), "pre-wrap"),
    sudo: () => print("Nice try. This incident has been reported to the on-call engineer (it's me).", "err"),
    rm: () => print("rm: permission denied. Also — there's a disaster-recovery plan for that. Try <b>open dr</b>.", "err"),
    clear: () => (out.innerHTML = ""),
    exit: () => closeTerm(),
  };
  const ALIASES = { "?": "help", h: "help", cls: "clear", quit: "exit", q: "exit", cv: "resume", "download": "resume", k: "kubectl", "cd": "goto", mail: "email" };
  const run = (line) => {
    const raw = line.trim();
    print(`<span class="c-green">srinath@portfolio</span>:<span class="c-blue">~</span>$ ${esc(raw)}`, "cmd");
    if (!raw) return;
    hist.push(raw); hi = hist.length;
    let [cmd, ...args] = raw.split(/\s+/);
    cmd = cmd.toLowerCase(); cmd = ALIASES[cmd] || cmd;
    if (cmd === "download" && /resume|cv/.test(args.join(" "))) cmd = "resume";
    const fn = COMMANDS[cmd];
    fn ? fn(args) : print(`command not found: ${esc(cmd)} — try <b>help</b>`, "err");
  };
  const openTerm = () => {
    if (term.open) return input.focus();
    if (palette.open) palette.close();
    term.showModal(); pauseScroll(true);
    if (!booted) {
      booted = true;
      print(`<span class="muted">Last login: ${new Date().toDateString()} on ttys001 · srinath25.github.io</span>`);
      print(`Welcome! Type <b>help</b> to see what you can do. Try <span class="c-yellow">kubectl get experience</span> or <span class="c-yellow">open 3</span>.`);
    }
    icons(); setTimeout(() => input.focus(), 30);
  };
  const closeTerm = () => term.open && term.close();
  term.addEventListener("close", () => pauseScroll(false));
  term.addEventListener("click", (e) => { if (e.target === term) closeTerm(); else if (!e.target.closest("a, button")) input.focus(); });
  $(".term__x", term).addEventListener("click", closeTerm);
  $("form", term).addEventListener("submit", (e) => { e.preventDefault(); run(input.value); input.value = ""; });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") { e.preventDefault(); if (hi > 0) input.value = hist[--hi]; }
    else if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; }
    else if (e.key === "Tab") {
      e.preventDefault();
      const v = input.value.toLowerCase();
      const opts = [...Object.keys(COMMANDS), "kubectl get experience", "kubectl get skills", "cat skills.yaml", "theme dark", "theme light", ...data.projects().map((p) => "open " + p.key)];
      const m = opts.filter((o) => o.startsWith(v));
      if (m.length === 1) input.value = m[0] + " ";
      else if (m.length > 1) print(m.join("   "), "muted");
    } else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); out.innerHTML = ""; }
    else if (e.key === "`" || e.key === "~") { e.preventDefault(); closeTerm(); }
  });
  site.openTerminal = openTerm;
  // the hero's fake terminal opens the real one
  const heroTerm = $(".hero__term");
  if (heroTerm) {
    heroTerm.setAttribute("role", "button"); heroTerm.setAttribute("tabindex", "0");
    heroTerm.setAttribute("data-cursor", "Open"); heroTerm.removeAttribute("aria-label");
    heroTerm.setAttribute("aria-label", "Open terminal mode");
    heroTerm.insertAdjacentHTML("beforeend", '<span class="hero__term-hint">press <kbd>~</kbd> to type</span>');
    heroTerm.addEventListener("click", openTerm);
    heroTerm.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), openTerm()));
  }

  /* =========================================================
     Command palette  ( Ctrl / ⌘ + K )
     ========================================================= */
  const palette = document.createElement("dialog");
  palette.className = "cmdk"; palette.setAttribute("aria-label", "Command palette"); palette.setAttribute("data-lenis-prevent", "");
  palette.innerHTML = `
    <div class="cmdk__search"><i data-lucide="search"></i><input type="text" placeholder="Search sections, projects, actions…" aria-label="Search commands" autocomplete="off" spellcheck="false" /><kbd class="mono">esc</kbd></div>
    <ul class="cmdk__list" role="listbox"></ul>
    <div class="cmdk__foot mono"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> select</span><span><kbd>~</kbd> terminal</span></div>`;
  document.body.appendChild(palette);
  const pIn = $("input", palette), pList = $(".cmdk__list", palette);
  const actions = () => [
    ...data.sections.map(([n, sel, ic]) => ({ group: "Go to", label: n, icon: ic, run: () => goTo(sel) })),
    ...data.projects().map((p) => ({ group: "Case studies", label: p.title, icon: "book-open", run: () => site.openCase && site.openCase(p.key) })),
    { group: "Actions", label: "Download résumé", icon: "download", run: downloadResume },
    { group: "Actions", label: isDark() ? "Switch to light mode" : "Switch to on-call (dark) mode", icon: isDark() ? "sun" : "moon", run: () => setTheme(isDark() ? "light" : "dark") },
    { group: "Actions", label: "Open terminal", icon: "terminal", hint: "~", run: () => setTimeout(openTerm, 60) },
    { group: "Actions", label: "Copy email address", icon: "copy", run: () => navigator.clipboard?.writeText(EMAIL).then(() => page("Copied to clipboard", EMAIL, true)) },
    { group: "Actions", label: "Email me", icon: "mail", run: () => (location.href = `mailto:${EMAIL}`) },
    { group: "Links", label: "LinkedIn", icon: "linkedin", run: () => window.open(LINKS.linkedin, "_blank", "noopener") },
    { group: "Links", label: "YouTube — Daily DevOps", icon: "youtube", run: () => window.open(LINKS.youtube, "_blank", "noopener") },
    { group: "Links", label: "Source code on GitHub", icon: "github", run: () => window.open(LINKS.source, "_blank", "noopener") },
    { group: "Links", label: "Deploy pipeline (GitHub Actions)", icon: "workflow", run: () => window.open(LINKS.pipeline, "_blank", "noopener") },
  ];
  const score = (label, q) => { // subsequence match; earlier + tighter = better
    if (!q) return 1;
    const l = label.toLowerCase(); let i = 0, s = 0, last = -1;
    for (const ch of q) { const j = l.indexOf(ch, i); if (j < 0) return 0; s += j === last + 1 ? 3 : 1; if (j === 0 || l[j - 1] === " ") s += 2; last = j; i = j + 1; }
    return s;
  };
  let items = [], sel = 0;
  const render = () => {
    const q = pIn.value.trim().toLowerCase();
    items = actions().map((a) => ({ ...a, s: score(a.label + " " + a.group, q) })).filter((a) => a.s > 0);
    if (q) items.sort((a, b) => b.s - a.s);
    sel = Math.min(sel, Math.max(0, items.length - 1));
    let g = "";
    pList.innerHTML = items.length ? items.map((a, i) => {
      const head = !q && a.group !== g ? `<li class="cmdk__group mono" role="presentation">${esc((g = a.group))}</li>` : "";
      return `${head}<li class="cmdk__item${i === sel ? " is-sel" : ""}" role="option" aria-selected="${i === sel}" data-i="${i}"><i data-lucide="${a.icon}"></i><span>${esc(a.label)}</span>${a.hint ? `<kbd class="mono">${a.hint}</kbd>` : ""}</li>`;
    }).join("") : `<li class="cmdk__empty">No results — try “resume”, “dark” or “terminal”</li>`;
    icons();
  };
  const move = (d) => { sel = (sel + d + items.length) % items.length; render(); $(".is-sel", pList)?.scrollIntoView({ block: "nearest" }); };
  const choose = (i) => { const a = items[i]; if (!a) return; palette.close(); a.run(); };
  const openPalette = () => { if (term.open) term.close(); if (palette.open) return; pIn.value = ""; sel = 0; render(); palette.showModal(); pauseScroll(true); setTimeout(() => pIn.focus(), 20); };
  palette.addEventListener("close", () => pauseScroll(false));
  palette.addEventListener("click", (e) => { if (e.target === palette) palette.close(); const li = e.target.closest(".cmdk__item"); if (li) choose(+li.dataset.i); });
  pList.addEventListener("mousemove", (e) => { const li = e.target.closest(".cmdk__item"); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; $$(".cmdk__item", pList).forEach((x) => x.classList.toggle("is-sel", x === li)); } });
  pIn.addEventListener("input", () => { sel = 0; render(); });
  pIn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Enter") { e.preventDefault(); choose(sel); }
  });
  site.openPalette = openPalette;
  const kBtn = $(".js-cmdk");
  if (kBtn) {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) kBtn.querySelector("kbd").textContent = "⌘K";
    kBtn.addEventListener("click", openPalette);
  }

  /* global keys */
  addEventListener("keydown", (e) => {
    const typing = /^(input|textarea|select)$/i.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palette.open ? palette.close() : openPalette(); return; }
    if (typing) return;
    if (e.key === "`" || e.key === "~") { e.preventDefault(); openTerm(); }
  });

  /* =========================================================
     Certificate flip card
     ========================================================= */
  (function certFlip() {
    const card = $(".js-cert");
    if (!card) return;
    const flip = () => { card.classList.toggle("is-flipped"); card.setAttribute("aria-pressed", String(card.classList.contains("is-flipped"))); };
    card.addEventListener("click", (e) => { if (!e.target.closest("a")) flip(); });
    card.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !e.target.closest("a")) { e.preventDefault(); flip(); } });
  })();

  /* =========================================================
     Architecture map
     ========================================================= */
  (function archMap() {
    const root = $(".js-arch");
    if (!root) return;
    const L = site.LOGO || {};
    const A = (n) => `assets/logos/aws/${n}.svg`;
    // x / y on a 1200 × 640 board — an anonymised version of the production network diagram
    const N = [
      { id: "users", x: 85, y: 310, icon: "lucide:users", t: "Clients", s: "web portals · mobile apps", d: "Three groups of users across web portals and mobile apps. Web traffic goes through the CDN; the mobile apps call the API directly." },
      { id: "dns", x: 250, y: 125, icon: A("AmazonRoute53"), t: "Route 53", s: "DNS", d: "Route 53 resolves the web, admin and API domains for every client." },
      { id: "cdn", x: 250, y: 310, icon: A("AmazonCloudFront"), t: "CloudFront · WAF", s: "edge + firewall", d: "AWS WAF filters traffic at the edge, then CloudFront serves the web portals over HTTPS and forwards API calls." },
      { id: "s3", x: 415, y: 125, icon: A("AmazonSimpleStorageService"), t: "Amazon S3", s: "front-end hosting", d: "The built front ends for the web portals live in S3, served only through CloudFront." },
      { id: "api", x: 415, y: 310, icon: A("AmazonAPIGateway"), t: "API Gateway", s: "VPC link", d: "One entry point for web and mobile API calls. It reaches the private cluster over a VPC link, so nothing in the cluster is public." },
      { id: "auth", x: 415, y: 515, icon: L.cognito, t: "Cognito", s: "14,000+ users", d: "Sign-in for 14,000+ users. I enabled Provisioned Concurrency on the auth triggers to cut cold-start latency and built automated DR backup / restore Lambdas." },
      { id: "fn", x: 580, y: 125, icon: L.lambda, t: "Lambda", s: "950+ functions · own VPC", d: "A 950+ function serverless estate in its own VPC, peered to the application and database VPCs. I resolved recurring production incidents and moved 189 functions from end-of-life Python 3.9 / 3.10 to 3.13." },
      { id: "nlb", x: 580, y: 310, icon: A("ElasticLoadBalancing"), t: "Load balancer", s: "ingress controller", d: "A Network Load Balancer with the ingress controller spreads traffic across two availability zones into the cluster's private subnets." },
      { id: "ci", x: 580, y: 515, icon: A("AWSCodePipeline"), t: "CI/CD", s: "Pipeline · Jenkins · Argo CD", d: "CodePipeline / CodeBuild, Jenkins, GitHub Actions and Argo CD ship every change to serverless and Kubernetes.", cs: "gitops" },
      { id: "k8s", x: 745, y: 310, icon: L.eks, t: "Amazon EKS", s: "microservices · multi-AZ", d: "EKS with EC2 node groups in private subnets across two availability zones, running the platform's microservices behind a NAT gateway. I led the 1.34 → 1.35 upgrade (control plane, add-ons, rolling nodes) with zero unplanned downtime." },
      { id: "ai", x: 745, y: 515, icon: L.bedrock, t: "Amazon Bedrock", s: "LLM automation", d: "Bedrock powers the LLM pull-request reviewer in CI/CD and an internal AI assistant for operations.", cs: "prreview" },
      { id: "graph", x: 915, y: 125, icon: L.neptune, t: "Neptune", s: "graph database", d: "The platform's graph database in its own VPC — I diagnosed and fixed recurring production query failures." },
      { id: "cache", x: 915, y: 310, icon: A("AmazonElastiCache"), t: "ElastiCache", s: "in-memory cache", d: "A cache in the database VPC that keeps hot reads fast and takes load off the databases." },
      { id: "search", x: 915, y: 515, icon: A("AmazonOpenSearchService"), t: "OpenSearch", s: "search", d: "Full-text search and analytics for the services, in the database VPC." },
      { id: "bus", x: 1100, y: 125, icon: L.eventbridge, t: "Integration", s: "SQS · EventBridge · Step Functions", d: "Managed services reached privately through VPC endpoints: SQS, EventBridge, Step Functions, DynamoDB, S3, SES / SNS and KMS, plus Polly and Rekognition for AI features." },
      { id: "dr", x: 1100, y: 310, icon: A("AWSBackup"), t: "Backup & DR", s: "AWS Backup · IaC", d: "AWS Backup and CloudFormation re-provisioning keep everything recoverable. I also designed four DR strategies (Backup & Restore, Pilot Light, Warm Standby, Active/Active) as 16 versioned CloudFormation stacks, priced with live Cost Explorer data.", cs: "dr" },
      { id: "obs", x: 1100, y: 515, icon: L.cloudwatch, t: "Observability", s: "CloudWatch · Grafana · ELK", d: "CloudWatch, CloudTrail, Prometheus, Grafana and the ELK stack with SLO-based monitoring — the first stop for incident response and root-cause analysis." },
    ];
    const E = [
      ["users", "dns", 1], ["users", "cdn"], ["cdn", "s3"], ["cdn", "api"], ["api", "auth"], ["api", "nlb"], ["nlb", "k8s"],
      ["k8s", "graph"], ["k8s", "cache"], ["k8s", "search"], ["k8s", "bus", 1], ["k8s", "obs", 1],
      ["fn", "k8s", 1], ["fn", "graph", 1], ["graph", "dr", 1], ["cache", "dr", 1],
      ["ci", "k8s"], ["ci", "ai", 1],
    ];
    const TRACE = ["users", "cdn", "api", "nlb", "k8s", "graph"];
    const byId = Object.fromEntries(N.map((n) => [n.id, n]));
    const svg = $(".arch__edges", root), nodesBox = $(".arch__nodes", root), info = $(".arch__info", root);
    const NS = "http://www.w3.org/2000/svg";
    const path = (a, b) => {
      const dx = (b.x - a.x) * 0.5;
      return `M${a.x},${a.y} C${a.x + dx},${a.y} ${b.x - dx},${b.y} ${b.x},${b.y}`;
    };
    const edges = E.map(([f, t, async]) => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", path(byId[f], byId[t]));
      p.setAttribute("class", "edge" + (async ? " edge--async" : ""));
      p.setAttribute("vector-effect", "non-scaling-stroke");
      svg.appendChild(p);
      return { f, t, el: p };
    });
    // zones behind the nodes
    $(".arch__zones", root).innerHTML = [
      ["Edge", 168, 18, 164, 380], ["Lambda VPC", 498, 18, 164, 186], ["Application VPC · 2 AZs", 498, 220, 330, 172], ["Database VPC", 833, 18, 164, 604], ["Managed services", 1018, 18, 164, 604],
    ].map(([t, x, y, w, h]) => `<span class="zone mono" style="left:${(x / 12).toFixed(2)}%;top:${(y / 6.4).toFixed(2)}%;width:${(w / 12).toFixed(2)}%;height:${(h / 6.4).toFixed(2)}%">${t}</span>`).join("");
    nodesBox.innerHTML = N.map((n) => `
      <button class="node" type="button" data-id="${n.id}" style="left:${(n.x / 12).toFixed(2)}%;top:${(n.y / 6.4).toFixed(2)}%" aria-label="${esc(n.t)} — ${esc(n.s)}">
        <span class="node__icon">${n.icon.startsWith("lucide:") ? `<i data-lucide="${n.icon.slice(7)}"></i>` : `<img src="${n.icon}" alt="" />`}</span>
        <span class="node__text"><b>${esc(n.t)}</b><small class="mono">${esc(n.s)}</small></span>
      </button>`).join("");
    const nodeEls = Object.fromEntries($$(".node", nodesBox).map((el) => [el.dataset.id, el]));
    let tracing = false, pinned = null;

    const show = (id) => {
      const n = byId[id];
      root.classList.add("is-focus");
      const linked = new Set([id]);
      edges.forEach((e) => { const on = e.f === id || e.t === id; e.el.classList.toggle("is-on", on); if (on) { linked.add(e.f); linked.add(e.t); } });
      Object.entries(nodeEls).forEach(([k, el]) => { el.classList.toggle("is-lit", linked.has(k)); el.classList.toggle("is-active", k === id); });
      info.innerHTML = `<span class="arch__info-tag mono">${esc(n.s)}</span><h3>${esc(n.t)}</h3><p>${esc(n.d)}</p>${n.cs ? `<button class="case-btn js-arch-case" type="button" data-case="${n.cs}">Read case study <i data-lucide="arrow-up-right"></i></button>` : ""}`;
      icons();
    };
    const clear = () => {
      if (pinned || tracing) return;
      root.classList.remove("is-focus");
      edges.forEach((e) => e.el.classList.remove("is-on"));
      Object.values(nodeEls).forEach((el) => el.classList.remove("is-lit", "is-active"));
    };
    nodesBox.addEventListener("pointerover", (e) => { const b = e.target.closest(".node"); if (b && !tracing && !pinned) show(b.dataset.id); });
    nodesBox.addEventListener("pointerout", (e) => { if (e.target.closest(".node") && !e.relatedTarget?.closest?.(".node")) clear(); });
    nodesBox.addEventListener("focusin", (e) => { const b = e.target.closest(".node"); if (b && !tracing) show(b.dataset.id); });
    nodesBox.addEventListener("click", (e) => {
      const b = e.target.closest(".node"); if (!b || tracing) return;
      pinned = pinned === b.dataset.id ? null : b.dataset.id;
      if (pinned) show(pinned); else clear();
    });
    info.addEventListener("click", (e) => { const b = e.target.closest(".js-arch-case"); if (b && site.openCase) site.openCase(b.dataset.case); });

    // trace a request: client → CDN → API → load balancer → EKS → Neptune
    const traceBtn = $(".js-trace", root);
    traceBtn.addEventListener("click", async () => {
      if (tracing) return;
      tracing = true; pinned = null; root.classList.add("is-focus", "is-tracing"); traceBtn.disabled = true;
      Object.values(nodeEls).forEach((el) => el.classList.remove("is-lit", "is-active"));
      edges.forEach((e) => e.el.classList.remove("is-on", "is-done"));
      const wait = (ms) => new Promise((r) => setTimeout(r, site.reduced ? 0 : ms));
      const steps = ["A client makes a request", "Filtered by WAF, served by CloudFront", "Routed by API Gateway, token checked by Cognito", "Balanced across two zones", "Handled by a microservice on EKS", "Graph query on Neptune"];
      for (let i = 0; i < TRACE.length; i++) {
        const id = TRACE[i];
        if (i) {
          const e = edges.find((x) => (x.f === TRACE[i - 1] && x.t === id) || (x.t === TRACE[i - 1] && x.f === id));
          if (e) { e.el.classList.add("is-on", "is-pulse"); await wait(520); e.el.classList.remove("is-pulse"); e.el.classList.add("is-done"); }
        }
        nodeEls[id].classList.add("is-lit", "is-active");
        info.innerHTML = `<span class="arch__info-tag mono">step ${i + 1} / ${TRACE.length}</span><h3>${steps[i]}</h3><p>${esc(byId[id].d)}</p>`;
        await wait(650);
        nodeEls[id].classList.remove("is-active");
      }
      info.innerHTML = `<span class="arch__info-tag mono">200 OK</span><h3>Request served</h3><p>Every hop is monitored in CloudWatch and Grafana, and the data behind it is protected by AWS Backup and the DR plan.</p>`;
      await wait(1400);
      tracing = false; traceBtn.disabled = false; root.classList.remove("is-tracing");
      edges.forEach((e) => e.el.classList.remove("is-done", "is-on"));
      clear();
    });
    icons();
  })();

  /* =========================================================
     Live ops dashboard (assets/ops.json is written by the deploy workflow)
     ========================================================= */
  (function opsBoard() {
    const board = $(".js-ops");
    if (!board) return;
    const ago = (iso) => {
      const s = Math.max(0, (Date.now() - new Date(iso)) / 1000);
      if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
      if (s < 86400) return `${Math.round(s / 3600)} h ago`;
      return `${Math.round(s / 86400)} d ago`;
    };
    const ist = (iso) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    fetch("assets/ops.json", { cache: "no-cache" }).then((r) => r.json()).then((o) => {
      const failed = o.runs - o.deploys;
      const tiles = [
        { k: "Deploys to production", v: o.deploys, icon: "rocket", sub: "GitHub Actions → Pages" },
        { k: "Success rate", v: `${o.success_rate}%`, icon: "circle-check", sub: `${o.runs} completed runs`, good: o.success_rate >= 95 },
        { k: "Median build + deploy", v: `${o.median_duration_s}s`, icon: "timer", sub: "checkout → live" },
        { k: "Last deploy", v: o.last_deploy ? ago(o.last_deploy) : "—", icon: "git-commit-horizontal", sub: o.last_sha ? `commit ${o.last_sha}` : "" },
        { k: "Failed builds", v: failed, icon: failed ? "circle-alert" : "shield-check", sub: o.had_failure ? `${o.days_without_failure} d since the last one` : "none so far" },
        { k: "Commits shipped", v: o.commits, icon: "git-branch", sub: "main branch" },
      ];
      $(".ops__tiles", board).innerHTML = tiles.map((t) => `
        <div class="tile${t.good ? " tile--good" : ""}"><span class="tile__k mono"><i data-lucide="${t.icon}"></i>${esc(t.k)}</span><b class="tile__v">${esc(t.v)}</b><span class="tile__sub mono">${esc(t.sub)}</span></div>`).join("");
      $(".js-ops-asof").textContent = `· updated ${ist(o.generated)} IST`;

      // bar chart: one bar per run, height = seconds; status shown by colour + icon in the tooltip + table
      const runs = o.recent || [];
      $(".js-ops-n", board).textContent = runs.length;
      const plot = $(".ops__plot", board);
      const max = Math.max(30, ...runs.map((r) => r.s));
      const nice = Math.ceil(max / 10) * 10;
      const med = o.median_duration_s;
      plot.innerHTML = `
        <div class="plot__grid"><span style="bottom:100%"><i class="mono">${nice}s</i></span><span style="bottom:50%"><i class="mono">${nice / 2}s</i></span><span style="bottom:0"><i class="mono">0</i></span>
          <span class="plot__median" style="bottom:${(med / nice) * 100}%"><i class="mono">median ${med}s</i></span></div>
        <div class="plot__bars">${runs.map((r) => `<button class="bar${r.ok ? "" : " bar--fail"}" type="button" style="--h:${((r.s / nice) * 100).toFixed(1)}%" aria-label="Run ${r.n}: ${r.s} seconds, ${r.ok ? "success" : "failed"}" data-tip="#${r.n} · ${r.ok ? "✓ success" : "✕ failed"}|${r.s}s · ${r.event} · ${r.sha}|${ist(r.at)} IST"><i></i></button>`).join("")}</div>
        <div class="plot__tip mono" aria-hidden="true"></div>`;
      const tip = $(".plot__tip", plot);
      const showTip = (b) => {
        const [a, c, d] = b.dataset.tip.split("|");
        tip.innerHTML = `<b>${esc(a)}</b><span>${esc(c)}</span><span>${esc(d)}</span>`;
        const pr = plot.getBoundingClientRect(), br = b.getBoundingClientRect();
        const ir = b.firstElementChild.getBoundingClientRect(); tip.style.left = `${br.left - pr.left + br.width / 2}px`; tip.style.bottom = `${pr.bottom - ir.top + 10}px`; tip.classList.add("is-on");
      };
      plot.addEventListener("pointerover", (e) => { const b = e.target.closest(".bar"); b && showTip(b); });
      plot.addEventListener("focusin", (e) => { const b = e.target.closest(".bar"); b && showTip(b); });
      plot.addEventListener("pointerleave", () => tip.classList.remove("is-on"));
      plot.addEventListener("focusout", () => tip.classList.remove("is-on"));
      $(".ops__table div", board).innerHTML = `<table><thead><tr><th>Run</th><th>Status</th><th>Seconds</th><th>Trigger</th><th>Commit</th><th>Started (IST)</th></tr></thead><tbody>${runs.slice().reverse().map((r) => `<tr><td>#${r.n}</td><td>${r.ok ? "✓ success" : "✕ failed"}</td><td>${r.s}</td><td>${esc(r.event)}</td><td>${esc(r.sha)}</td><td>${ist(r.at)}</td></tr>`).join("")}</tbody></table>`;
      // tiles count up when they scroll into view
      if (!site.reduced && window.gsap) {
        new IntersectionObserver(([en], obs) => {
          if (!en.isIntersecting) return; obs.disconnect();
          gsap.from($$(".tile", board), { y: 30, opacity: 0, stagger: 0.06, duration: 0.8, ease: "power3.out" });
          gsap.from($$(".bar i", board), { scaleY: 0, transformOrigin: "50% 100%", stagger: 0.03, duration: 0.7, ease: "power3.out", delay: 0.2 });
        }, { threshold: 0.25 }).observe(board);
      }
      icons();
    }).catch(() => { board.innerHTML = '<p class="mono muted">Live stats are generated on deploy.</p>'; });
  })();

  icons();
})();
