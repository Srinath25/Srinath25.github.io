/* =========================================================
   Srinath Ravi — Portfolio · interactions, toys & 3D hero
   Classic script (Three.js comes in via dynamic import), so the
   site also works when index.html is opened straight from disk.
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";

  /* ---------------- Official logos (Devicon · Simple Icons · AWS Architecture Icons), self-hosted in assets/logos ---------------- */
  const DI = (n, v = "original") => `assets/logos/devicon/${n}-${v}.svg`;
  const SI = (n) => `assets/logos/si/${n}.svg`;
  const AW = (n) => `assets/logos/aws/${n}.svg`;
  // "Harness engineering" has no brand mark: a clean line glyph in the same style as Lucide
  const HARNESS = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#0d0e14" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><path d="M10 6.5h4a3 3 0 0 1 3 3V14"/><path d="M14 17.5h-4a3 3 0 0 1-3-3V10"/></svg>');
  const LOGO = {
    aws: DI("amazonwebservices", "original-wordmark"), kubernetes: DI("kubernetes"), docker: DI("docker"),
    terraform: DI("terraform"), argocd: DI("argocd"), jenkins: DI("jenkins"), python: DI("python"),
    fastapi: DI("fastapi"), grafana: DI("grafana"), prometheus: DI("prometheus"), gitlab: DI("gitlab"),
    ansible: DI("ansible"), sonarqube: DI("sonarqube"), linux: DI("linux"), react: DI("react"),
    gcp: DI("googlecloud"), git: DI("git"), bash: DI("bash"),
    githubactions: SI("githubactions"), claude: SI("claude"), mcp: SI("modelcontextprotocol"),
    anthropic: SI("anthropic"), zoho: SI("zoho"),
    lambda: AW("AWSLambda"), bedrock: AW("AmazonBedrock"), eks: AW("AmazonElasticKubernetesService"),
    iam: AW("AWSIdentityandAccessManagement"), cognito: AW("AmazonCognito"), neptune: AW("AmazonNeptune"),
    cloudformation: AW("AWSCloudFormation"), eventbridge: AW("AmazonEventBridge"), cloudwatch: AW("AmazonCloudWatch"),
    codecommit: AW("AWSCodeCommit"), aurora: AW("AmazonAurora"), nodejs: DI("nodejs"),
    harness: HARNESS,
  };
  const SKILL_NAME = {
    aws: "AWS", kubernetes: "Kubernetes", claude: "Claude", mcp: "MCP", gcp: "Google Cloud", harness: "Harness Engineering",
    docker: "Docker", terraform: "Terraform", argocd: "Argo CD", bedrock: "Bedrock", lambda: "Lambda", jenkins: "Jenkins",
    python: "Python", fastapi: "FastAPI", grafana: "Grafana", prometheus: "Prometheus", iam: "IAM", cognito: "Cognito",
    eks: "EKS", cloudformation: "CloudFormation", githubactions: "GitHub Actions", gitlab: "GitLab CI", ansible: "Ansible",
    sonarqube: "SonarQube", linux: "Linux", react: "React", zoho: "Zoho",
  };
  if (window.lucide) lucide.createIcons({ attrs: { "stroke-width": 1.6 } });

  if (reduced || !hasGSAP) document.documentElement.classList.add("reduced");
  if (hasGSAP) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }

  /* ---------------- Smooth scroll ---------------- */
  let lenis = null;
  let scrollVelocity = 0;
  if (!reduced && hasGSAP && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    lenis.on("scroll", ({ velocity }) => (scrollVelocity = velocity));
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollTo = (target) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
    else target.scrollIntoView({ behavior: "smooth" });
  };
  // shared with js/extras.js (terminal, command palette, dashboard, architecture map, theme)
  const site = (window.site = { scrollTo, LOGO, SKILL_NAME, getLenis: () => lenis, reduced, finePointer, hasGSAP, openCase: null, pokeSkill: null });
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    e.preventDefault();
    if (id === "#") return;
    const el = id === "#top" ? 0 : $(id);
    if (el === null) return;
    closeMenu();
    scrollTo(el);
  }));

  /* ---------------- Menu ---------------- */
  const menuBtn = $(".menu-btn");
  function closeMenu() {
    document.body.classList.remove("menu-open");
    menuBtn.setAttribute("aria-expanded", "false");
    $(".menu").setAttribute("aria-hidden", "true");
  }
  menuBtn.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    menuBtn.setAttribute("aria-expanded", String(open));
    $(".menu").setAttribute("aria-hidden", String(!open));
  });
  addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

  /* ---------------- Header ---------------- */
  const header = $(".header");
  let lastY = 0;
  const onScroll = (y) => {
    header.classList.toggle("is-scrolled", y > 60);
    if (Math.abs(y - lastY) < 8) return; // ignore touch jitter so the header doesn't flicker
    if (!document.body.classList.contains("menu-open")) header.classList.toggle("is-hidden", y > lastY && y > 200);
    lastY = y;
  };
  if (lenis) lenis.on("scroll", ({ scroll }) => onScroll(scroll));
  else addEventListener("scroll", () => onScroll(scrollY), { passive: true });

  /* ---------------- Pointer + cursor ---------------- */
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0 };
  addEventListener("pointermove", (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    mouse.nx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ny = -(e.clientY / innerHeight) * 2 + 1;
  }, { passive: true });

  if (finePointer) {
    const cursor = $(".cursor"), dot = $(".cursor__dot"), ring = $(".cursor__ring"), label = $(".cursor__label");
    const pos = { x: mouse.x, y: mouse.y };
    const tick = () => {
      pos.x += (mouse.x - pos.x) * 0.2;
      pos.y += (mouse.y - pos.y) * 0.2;
      dot.style.transform = `translate(${mouse.x}px, ${mouse.y}px) translate(-50%, -50%)`;
      ring.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%, -50%)`;
      requestAnimationFrame(tick);
    };
    tick();
    document.addEventListener("pointerover", (e) => {
      const t = e.target;
      const lbl = t.closest("[data-cursor]");
      const hide = t.closest("[data-cursor-hide]");
      const link = t.closest("a, button, [role='button']");
      cursor.classList.toggle("is-label", !!lbl && !hide);
      cursor.classList.toggle("is-hidden", !!hide && !t.closest(".playground"));
      cursor.classList.toggle("is-hover", (!!link && !lbl) || !!t.closest(".playground"));
      if (lbl) label.textContent = lbl.dataset.cursor;
      cursor.classList.toggle("on-dark", !!t.closest(".contact, .menu__panel, .yt"));
    });
    document.addEventListener("pointerleave", () => cursor.classList.add("is-hidden"));
  }

  /* ---------------- Magnetic ---------------- */
  if (finePointer && hasGSAP && !reduced) {
    $$("[data-magnetic]").forEach((el) => {
      const s = el.classList.contains("contact__ball") ? 0.45 : 0.3;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * s, y: (e.clientY - r.top - r.height / 2) * s, duration: 0.6, ease: "power3.out" });
      });
      el.addEventListener("pointerleave", () => gsap.to(el, { x: 0, y: 0, duration: 1, ease: "elastic.out(1, 0.3)" }));
    });
  }

  /* ---------------- Text splitting ---------------- */
  $$(".js-split-words").forEach((el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="word">${w}</span>`).join(" ");
  });
  $$(".js-split-lines").forEach((el) => {
    el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map((p) => `<span class="line"><span>${p.trim()}</span></span>`).join("");
  });

  /* ---------------- Time & year ---------------- */
  const timeEl = $(".js-time");
  const updateTime = () => {
    try { timeEl.textContent = new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).format(new Date()) + " IST"; }
    catch { timeEl.textContent = new Date().toLocaleTimeString(); }
  };
  updateTime(); setInterval(updateTime, 30000);
  $(".js-year").textContent = new Date().getFullYear();

  /* ---------------- Terminal typing ---------------- */
  const typeEl = $(".js-type");
  const commands = [
    "kubectl get pods -A        ✔ all running",
    "terraform apply            ✔ 0 to destroy",
    "argocd app sync portfolio  ✔ Synced · Healthy",
    "aws bedrock invoke-model   ✔ PR reviewed",
    "eks upgrade --to 1.35      ✔ zero downtime",
  ];
  (async function typeLoop() {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    for (let i = 0; ; i = (i + 1) % commands.length) {
      const cmd = commands[i];
      const [typed, result] = cmd.split(/\s{2,}/);
      for (let c = 1; c <= typed.length; c++) { typeEl.textContent = typed.slice(0, c); await wait(reduced ? 0 : 45 + Math.random() * 40); }
      await wait(350);
      typeEl.innerHTML = `${typed} <span class="c-green">${result}</span>`;
      await wait(2200);
    }
  })();

  /* ---------------- Avatar: eyes follow, click for facts ---------------- */
  const avatar = $(".js-avatar");
  const bubble = $(".js-bubble");
  const facts = [
    "Hi! I'm Srinath.",
    "I upgraded EKS with zero unplanned downtime.",
    "950+ Lambdas… and I know most by name.",
    "kubectl apply -f coffee.yaml",
    "My PRs get reviewed by an LLM I built.",
    "These days I build MCP servers and Claude Skills for agents.",
    "I started as a junior DevOps engineer — still love explaining things!",
    "Ask me about disaster recovery. Seriously, I love it.",
    "AWS Certified Solutions Architect — Associate."
  ];
  let factIdx = 0;
  const say = (text) => {
    bubble.textContent = text;
    bubble.classList.remove("is-pop"); void bubble.offsetWidth; bubble.classList.add("is-pop");
  };
  const boop = () => {
    factIdx = (factIdx + 1) % facts.length;
    say(facts[factIdx]);
    avatar.classList.remove("is-boop"); void avatar.offsetWidth; avatar.classList.add("is-boop");
    hero3D.kick && hero3D.kick();
  };
  avatar.addEventListener("click", boop);
  avatar.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), boop()));
  avatar.addEventListener("animationend", () => avatar.classList.remove("is-boop"));

  // gentle 3D tilt of the avatar toward the cursor
  if (!reduced && finePointer && hasGSAP) {
    const wrap = $(".hero__avatar-wrap");
    addEventListener("pointermove", () => {
      const r = wrap.getBoundingClientRect();
      if (r.bottom < 0) return;
      const dx = clamp((mouse.x - (r.left + r.width / 2)) / innerWidth, -0.5, 0.5);
      const dy = clamp((mouse.y - (r.top + r.height / 2)) / innerHeight, -0.5, 0.5);
      gsap.to(wrap, { rotationY: dx * 22, rotationX: -dy * 18, transformPerspective: 1000, duration: 0.8, ease: "power3.out" });
    }, { passive: true });
  }

  /* ---------------- Experience tabs ---------------- */
  $$(".tab").forEach((t) => t.addEventListener("click", () => {
    $$(".tab").forEach((o) => o.classList.toggle("is-active", o === t));
    $$(".tab-panel").forEach((p) => p.classList.toggle("is-active", p.dataset.panel === t.dataset.tab));
    hasGSAP && ScrollTrigger.refresh();
  }));

  /* ---------------- Career pipeline: stages run as the line passes them ---------------- */
  (function careerPipeline() {
    const pipe = $(".js-pipeline");
    if (!pipe) return;
    const track = $(".pipeline__track", pipe), fill = $(".js-pipe-fill", pipe);
    const run = $(".run"), runText = $(".js-run-text");
    const all = $$(".stage", pipe);
    const stages = all.filter((s) => !s.classList.contains("stage--gate"));
    const words = (s) => s.classList.contains("stage--prod")
      ? { running: "deploying…", done: "live in production" }
      : { running: "running…", done: "success" };
    const setState = (s, state) => {
      if (s.dataset.state === state) return;
      s.dataset.state = state;
      s.classList.toggle("is-running", state === "running");
      s.classList.toggle("is-done", state === "done");
      $(".js-stage-state", s).textContent = state === "pending" ? "pending" : words(s)[state];
    };
    const setRun = (state, text) => {
      if (run.dataset.state === state && runText.textContent === text) return;
      run.dataset.state = state; runText.textContent = text;
    };

    if (reduced || !hasGSAP) {
      stages.forEach((s) => setState(s, "done"));
      fill.style.setProperty("--p", "100%");
      setRun("success", "Success · deployed to production");
      return;
    }

    // the rail runs from the first node to the approval gate's node
    const gateNode = $(".stage--gate .stage__node", pipe);
    const measure = () => {
      const p = pipe.getBoundingClientRect(), g = gateNode.getBoundingClientRect();
      track.style.bottom = "auto";
      track.style.height = Math.max(0, g.top + g.height / 2 - p.top - 10) + "px";
    };
    measure();
    addEventListener("resize", measure);
    document.fonts && document.fonts.ready.then(measure);
    addEventListener("load", measure);
    new ResizeObserver(() => { measure(); request(); }).observe(pipe);
    $$(".tab").forEach((t) => t.addEventListener("click", () => requestAnimationFrame(() => { measure(); request(); })));

    let queued = false;
    const update = () => {
      queued = false;
      const tr = track.getBoundingClientRect();
      if (tr.top > innerHeight * 1.2 || tr.bottom < -innerHeight * 0.2) return;
      const h = tr.height;
      const px = clamp(innerHeight * 0.6 - tr.top, 0, h); // the line's head follows 60% down the viewport
      fill.style.setProperty("--p", ((px / h) * 100).toFixed(2) + "%");
      fill.style.setProperty("--head", px > 0 && px < h ? 1 : 0);
      const ys = all.map((s) => { const n = $(".stage__node", s).getBoundingClientRect(); return n.top + n.height / 2 - tr.top; });
      let running = -1;
      stages.forEach((s, i) => {
        const state = px >= ys[i + 1] ? "done" : px >= ys[i] ? "running" : "pending";
        if (state === "running") running = i;
        setState(s, state);
      });
      if (stages.every((s) => s.dataset.state === "done")) setRun("success", "Success · deployed to production");
      else if (running >= 0) setRun("running", `In progress · stage ${running + 1}/${stages.length}`);
      else setRun("queued", "Queued");
    };
    const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    lenis && lenis.on("scroll", request);
    update();
  })();

  /* ---------------- Project hover light + tilt ---------------- */
  const tilt = (el, target, amt) => {
    el.addEventListener("pointermove", (e) => {
      const r = target.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      target.style.setProperty("--mx", `${x * 100}%`);
      target.style.setProperty("--my", `${y * 100}%`);
      if (hasGSAP && !reduced) gsap.to(target, { rotateY: (x - 0.5) * amt, rotateX: -(y - 0.5) * amt, transformPerspective: 900, duration: 0.6, ease: "power3.out" });
    });
    el.addEventListener("pointerleave", () => hasGSAP && gsap.to(target, { rotateY: 0, rotateX: 0, duration: 1, ease: "elastic.out(1, 0.4)" }));
  };
  $$(".project").forEach((p) => tilt(p, $(".project__media", p), 8));
  $$("[data-tilt]").forEach((c) => tilt(c, c, 12));

  /* ---------------- Project case studies (dialog) ---------------- */
  const CASES = {
    kully: {
      tag: "In progress · Personal project", title: "Kully — Multi-Agent AI Assistant",
      problem: "I wanted one assistant I could reach from my phone or laptop — by voice or text — that hands each request to the right specialist agent instead of one model doing everything.",
      flow: [["bedrock", "Amazon Bedrock"], ["lucide:git-fork", "Task router"], ["lucide:bot", "Specialist agents"], ["lucide:mic", "Voice in / out"], ["kubernetes", "Kubernetes"]],
      approach: ["Requests are classified and routed to task-based agents running on Amazon Bedrock.", "Voice input and output so it works hands-free.", "Components run on Kubernetes so busy parts can scale on their own.", "Exposed through an API so the same assistant answers from phone and laptop."],
      result: "A working multi-agent foundation that I'm extending — a playground for the agent patterns (tools, MCP, harness design) I use at work.",
      stack: ["Bedrock", "AI agents", "Kubernetes", "Python", "Voice"],
    },
    prreview: {
      tag: "2025 · Ganavi Technologies", title: "LLM Pull-Request Reviewer",
      problem: "Code review was a bottleneck: every pull request waited on a human for first-pass feedback on bugs, style and risky changes.",
      flow: [["codecommit", "CodeCommit PR"], ["eventbridge", "EventBridge rule"], ["lambda", "Lambda"], ["bedrock", "Amazon Bedrock"], ["lucide:message-square-text", "AI review"]],
      approach: ["A pull-request event in CodeCommit triggers an EventBridge rule — no polling.", "A Lambda function collects the diff and builds the review prompt.", "Amazon Bedrock runs the LLM review.", "The review becomes part of the normal CI/CD flow, so reviewers start from a first pass."],
      result: "Every pull request gets an automatic LLM code review inside CI/CD — fully serverless, so it costs nothing when nobody is pushing code.",
      stack: ["CodeCommit", "EventBridge", "Lambda", "Bedrock", "CI/CD"],
    },
    dr: {
      tag: "2025 · Ganavi Technologies", title: "Multi-Strategy Disaster Recovery",
      problem: "Leadership had to choose a disaster-recovery approach, but there was no clear picture of what each option would cost against how fast we could recover (RTO).",
      flow: [["lucide:archive", "Backup & Restore"], ["lucide:flame", "Pilot Light"], ["lucide:thermometer", "Warm Standby"], ["lucide:git-compare", "Active / Active"]],
      approach: ["Designed all four AWS DR strategies — Backup & Restore, Pilot Light, Warm Standby and Active/Active.", "Built them as 16 versioned CloudFormation stacks so each strategy is repeatable and reviewable.", "Pulled live Cost Explorer data to model the real monthly cost of each option.", "Presented cost vs. recovery time side by side for the decision."],
      result: "Leadership could pick a DR strategy from real numbers instead of guesses — and every option is ready to deploy as code.",
      stack: ["CloudFormation", "Cost Explorer", "DR", "IaC"],
    },
    tiers: {
      tag: "Project", title: "Three-Tier Scalable AWS Architecture",
      problem: "Build a web application that stays up when an instance or Availability Zone fails and scales with traffic.",
      flow: [["react", "React (web)"], ["lucide:network", "Public ALB"], ["nodejs", "Node.js (app)"], ["lucide:network", "Internal ALB"], ["aurora", "Amazon Aurora"]],
      approach: ["Separated web, application and database tiers.", "A public Application Load Balancer for the React front end and an internal ALB for the Node.js API.", "EC2 Auto Scaling groups for both tiers with automated health checks.", "Amazon Aurora as a highly available database tier."],
      result: "A highly available, self-healing three-tier app that scales out under load and replaces unhealthy instances automatically.",
      stack: ["EC2", "ALB", "Auto Scaling", "Aurora", "React", "Node.js"],
    },
    gitops: {
      tag: "Project", title: "End-to-End CI/CD with GitOps",
      problem: "Take a Spring Boot app from commit to Kubernetes with quality checks on the way — and no manual deploy steps.",
      flow: [["jenkins", "Jenkins build"], ["sonarqube", "SonarQube gate"], ["docker", "Docker image"], ["argocd", "Argo CD sync"], ["kubernetes", "Kubernetes"]],
      approach: ["Jenkins pipeline builds and tests the app with Maven.", "A SonarQube quality gate stops the pipeline on failing code quality.", "The pipeline builds and publishes a Docker image.", "Argo CD watches the Git manifests and syncs the new version to Kubernetes (GitOps)."],
      result: "Every commit that passes the gate is deployed automatically, and Git is the single source of truth for what runs in the cluster.",
      stack: ["Jenkins", "Maven", "SonarQube", "Docker", "Argo CD", "Kubernetes"],
    },
    lms: {
      tag: "2025 · Ganavi Technologies", title: "Webinar → LMS Automation",
      problem: "Getting webinar attendees from a client's spreadsheet into the right online course took manual copying across several Zoho apps.",
      flow: [["lucide:sheet", "Client Excel"], ["zoho", "Zoho CRM leads"], ["lucide:mail", "Marketing invite"], ["lucide:ticket", "Backstage registration"], ["lucide:graduation-cap", "TrainerCentral course"]],
      approach: ["Leads from the client's Excel file are created in Zoho CRM.", "Zoho Marketing Automation sends the webinar invite.", "Registration happens in Zoho Backstage.", "Webhooks and APIs enrol attendees in TrainerCentral — returning learners are enrolled automatically."],
      result: "A hands-free journey from spreadsheet to course access, with no manual copying between apps.",
      stack: ["Zoho CRM", "Marketing Automation", "Backstage", "TrainerCentral", "Webhooks", "APIs"],
    },
  };
  (function caseStudies() {
    const dlg = $(".js-case");
    if (!dlg || typeof dlg.showModal !== "function") return;
    dlg.setAttribute("data-lenis-prevent", "");
    const body = $(".case__body", dlg);
    const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const icon = (k) => k.startsWith("lucide:") ? `<i data-lucide="${k.slice(7)}"></i>` : `<img src="${LOGO[k]}" alt="" />`;
    let opener = null, morphFrom = null;
    const inner = $(".case__inner", dlg);
    const canMorph = () => !!document.startViewTransition && !reduced;
    const open = (key, from, card) => {
      const c = CASES[key]; if (!c) return;
      opener = from;
      body.innerHTML = `
        <span class="case__tag mono">${esc(c.tag)}</span>
        <h3 id="case-title" class="case__title">${esc(c.title)}</h3>
        <div class="case__flow">${c.flow.map(([k, l], i) => `${i ? '<i class="case__arrow" aria-hidden="true"></i>' : ""}<span>${icon(k)}${esc(l)}</span>`).join("")}</div>
        <div class="case__grid">
          <section><h4 class="mono">The problem</h4><p>${esc(c.problem)}</p></section>
          <section><h4 class="mono">What I did</h4><ul>${c.approach.map((a) => `<li>${esc(a)}</li>`).join("")}</ul></section>
          <section class="case__result"><h4 class="mono">The result</h4><p>${esc(c.result)}</p></section>
        </div>
        <div class="tags mono">${c.stack.map((s) => `<span>${esc(s)}</span>`).join("")}</div>`;
      if (window.lucide) lucide.createIcons({ attrs: { "stroke-width": 1.6 } });
      const show = () => {
        dlg.showModal();
        lenis && lenis.stop();
        document.documentElement.classList.add("case-open");
      };
      morphFrom = card ? $(".project__media", card) : null;
      if (morphFrom && canMorph()) {
        // the project image grows into the case-study panel
        dlg.classList.add("is-morph");
        morphFrom.style.viewTransitionName = "case-morph";
        const t = document.startViewTransition(() => {
          morphFrom.style.viewTransitionName = "";
          inner.style.viewTransitionName = "case-morph";
          show();
        });
        t.finished.finally(() => (inner.style.viewTransitionName = ""));
      } else { dlg.classList.remove("is-morph"); show(); }
    };
    site.openCase = (key) => open(key, null, $(`.project[data-case="${key}"]`));
    const close = () => {
      if (!dlg.open) return;
      if (morphFrom && canMorph() && morphFrom.getBoundingClientRect().bottom > 0 && morphFrom.getBoundingClientRect().top < innerHeight) {
        inner.style.viewTransitionName = "case-morph";
        const t = document.startViewTransition(() => {
          inner.style.viewTransitionName = "";
          dlg.close();
          morphFrom.style.viewTransitionName = "case-morph";
        });
        t.finished.finally(() => { if (morphFrom) morphFrom.style.viewTransitionName = ""; });
      } else dlg.close();
    };
    dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); }); // Esc
    dlg.addEventListener("close", () => {
      lenis && lenis.start();
      document.documentElement.classList.remove("case-open");
      opener && opener.focus({ preventScroll: true });
    });
    $(".case__close", dlg).addEventListener("click", close);
    dlg.addEventListener("click", (e) => e.target === dlg && close()); // click on the backdrop
    $$(".project[data-case]").forEach((p) => {
      const btn = $(".case-btn", p);
      p.addEventListener("click", () => open(p.dataset.case, btn, p));
      btn.addEventListener("click", (e) => { e.stopPropagation(); open(p.dataset.case, btn, p); });
    });
  })();

  /* ---------------- Latest YouTube videos (assets/videos.json is refreshed daily by the deploy workflow) ---------------- */
  (function latestVideos() {
    const box = $(".js-videos");
    if (!box) return;
    fetch("assets/videos.json", { cache: "no-cache" }).then((r) => r.json()).then((all) => {
      const long = all.filter((v) => !v.short);
      const pick = [...long, ...all.filter((v) => v.short)].slice(0, 3);
      if (!pick.length) return box.remove();
      const fmt = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
      box.innerHTML = pick.map((v) => `
        <a class="video" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" target="_blank" rel="noopener" data-cursor="Play">
          <span class="video__thumb"><img src="https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/hqdefault.jpg" alt="" loading="lazy" /><i data-lucide="play"></i></span>
          <span class="video__meta mono">${v.short ? "Short · " : ""}${fmt(v.published)}</span>
          <span class="video__title">${v.title.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>
        </a>`).join("");
      if (window.lucide) lucide.createIcons({ attrs: { "stroke-width": 1.6 } });
    }).catch(() => box.remove());
  })();

  /* ---------------- Swinging ID badge ---------------- */
  (function badgeSwing() {
    const wrap = $(".badge-wrap"), badge = $(".js-badge");
    if (!wrap || !badge) return;
    wrap.style.transformOrigin = "50% 0";
    let angle = reduced ? 0 : 0.35, vel = 0, dragging = false, lastA = 0;
    const pivot = () => { const r = wrap.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; };
    badge.addEventListener("pointerdown", (e) => { dragging = true; badge.setPointerCapture(e.pointerId); });
    badge.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const p = pivot();
      const a = clamp(Math.atan2(p.x - e.clientX, e.clientY - p.y), -1.1, 1.1);
      vel = (a - angle) * 0.6;
      lastA = angle = a;
    });
    const release = () => (dragging = false);
    badge.addEventListener("pointerup", release);
    badge.addEventListener("pointercancel", release);
    let visible = false;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(wrap);
    const step = () => {
      requestAnimationFrame(step);
      if (!visible) return;
      if (!dragging) {
        vel += -angle * 0.012 + clamp(scrollVelocity, -40, 40) * -0.00025; // gravity-ish spring + scroll nudge
        vel *= 0.975;
        angle = clamp(angle + vel, -0.9, 0.9);
      }
      wrap.style.transform = `rotate(${(angle * 57.3).toFixed(2)}deg)`;
    };
    step();
  })();

  /* ---------------- Skills playground (Matter.js) ---------------- */
  (function playground() {
    const box = $(".js-playground");
    if (!box || !window.Matter) return;
    const { Engine, Bodies, Composite, Body, Mouse, MouseConstraint } = Matter;
    const tools = [
      ["aws", "AWS"], ["kubernetes", "Kubernetes"], ["claude", "Claude"], ["mcp", "MCP"], ["gcp", "Google Cloud"],
      ["harness", "Harness Engineering"], ["docker", "Docker"], ["terraform", "Terraform"], ["argocd", "Argo CD"],
      ["bedrock", "Bedrock"], ["lambda", "Lambda"], ["jenkins", "Jenkins"], ["python", "Python"], ["fastapi", "FastAPI"],
      ["grafana", "Grafana"], ["prometheus", "Prometheus"], ["iam", "IAM"], ["cognito", "Cognito"], ["eks", "EKS"],
      ["cloudformation", "CloudFormation"], ["githubactions", "GitHub Actions"], ["gitlab", "GitLab CI"],
      ["ansible", "Ansible"], ["sonarqube", "SonarQube"], ["linux", "Linux"], ["react", "React"], ["zoho", "Zoho"],
      ["claude", ""], ["mcp", ""], ["gcp", ""], ["kubernetes", ""],
    ];
    const palette = ["#ffffff", "#f6f7fb", "#fff4cc", "#e6ecff", "#ddf7ee", "#efe8ff", "#ffe6df"];
    let started = false, pokeNow = null, pending = null;
    site.pokeSkill = (name) => {
      scrollTo(box);
      if (pokeNow) setTimeout(() => pokeNow(name), 1100); else pending = name;
    };

    const start = () => {
      started = true;
      const engine = Engine.create({ gravity: { y: 1 } });
      let W = box.clientWidth, H = box.clientHeight;
      const FLOOR = 28, T = 200;
      const walls = [
        Bodies.rectangle(W / 2, H - FLOOR + T / 2, W * 3, T, { isStatic: true }),
        Bodies.rectangle(-T / 2, H / 2 - H, T, H * 4, { isStatic: true }),
        Bodies.rectangle(W + T / 2, H / 2 - H, T, H * 4, { isStatic: true }),
      ];
      Composite.add(engine.world, walls);

      const items = tools.map(([key, name], i) => {
        const el = document.createElement("div");
        const round = !name;
        el.className = "pill" + (round ? " pill--round" : "");
        el.style.background = palette[i % palette.length];
        el.innerHTML = `<img src="${LOGO[key]}" alt="" draggable="false" />${name}`;
        el.title = name || key;
        box.appendChild(el);
        let w, h;
        if (round) { w = h = clamp(W * 0.07, 56, 84); }
        else { w = el.offsetWidth + 36; h = clamp(W * 0.05, 46, 62); }
        el.style.width = w + "px"; el.style.height = h + "px";
        const x = clamp(Math.random() * W, w, W - w);
        const y = -Math.random() * H * 1.6 - h;
        const body = round
          ? Bodies.circle(x, y, w / 2, { restitution: 0.6, friction: 0.05, density: 0.002 })
          : Bodies.rectangle(x, y, w, h, { chamfer: { radius: h / 2 - 1 }, restitution: 0.45, friction: 0.08, density: 0.0015, angle: (Math.random() - 0.5) * 0.8 });
        Composite.add(engine.world, body);
        el.addEventListener("pointerdown", () => {
          if (!finePointer) Body.setVelocity(body, { x: (Math.random() - 0.5) * 12, y: -14 - Math.random() * 6 });
        });
        return { el, body, w, h, name };
      });
      pokeNow = (name) => {
        const it = items.find((i) => i.name === name) || items.find((i) => i.el.title === name);
        if (!it) return;
        Body.setPosition(it.body, { x: clamp(it.body.position.x, it.w, W - it.w), y: Math.min(it.body.position.y, H - 120) });
        Body.setVelocity(it.body, { x: (Math.random() - 0.5) * 6, y: -18 });
        it.el.classList.remove("is-poked"); void it.el.offsetWidth; it.el.classList.add("is-poked");
        setTimeout(() => it.el.classList.remove("is-poked"), 2600);
      };
      if (pending) { const n = pending; pending = null; setTimeout(() => pokeNow(n), 1400); }

      if (finePointer) {
        const m = Mouse.create(box);
        // keep page scrolling working over the box
        ["mousewheel", "DOMMouseScroll", "wheel"].forEach((ev) => box.removeEventListener(ev, m.mousewheel));
        const mc = MouseConstraint.create(engine, { mouse: m, constraint: { stiffness: 0.2, damping: 0.1, render: { visible: false } } });
        Composite.add(engine.world, mc);
      }

      let visible = true;
      new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(box);
      addEventListener("resize", () => {
        const nW = box.clientWidth, nH = box.clientHeight;
        if (nW === W && nH === H) return;
        W = nW; H = nH;
        Body.setPosition(walls[0], { x: W / 2, y: H - FLOOR + T / 2 });
        Body.setPosition(walls[2], { x: W + T / 2, y: H / 2 - H });
        items.forEach(({ body }) => body.position.x > W && Body.setPosition(body, { x: W - 60, y: 0 }));
      });

      const loop = () => {
        requestAnimationFrame(loop);
        if (!visible) return;
        Engine.update(engine, 1000 / 60);
        for (const it of items) {
          const { x, y } = it.body.position;
          if (y > H + 200) Body.setPosition(it.body, { x: W / 2, y: -100 }); // rescue escapees
          it.el.style.transform = `translate(${(x - it.w / 2).toFixed(1)}px, ${(y - it.h / 2).toFixed(1)}px) rotate(${it.body.angle.toFixed(3)}rad)`;
        }
      };
      loop();
    };

    new IntersectionObserver(([e], obs) => {
      if (e.isIntersecting && !started) { start(); obs.disconnect(); }
    }, { threshold: 0.25 }).observe(box);
  })();

  /* =========================================================
     3D HERO — glossy spheres orbiting the avatar
     ========================================================= */
  const hero3D = { intro: () => {}, kick: null, started: false };

  async function initHero() {
    const canvas = $(".hero__canvas");
    let THREE, RoomEnvironment;
    try {
      THREE = await import("three");
      ({ RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js"));
    } catch (err) { console.warn("3D hero unavailable:", err); canvas.remove(); return; }

    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
    catch (err) { console.warn("WebGL unavailable:", err); canvas.remove(); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 720 ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const FOV = 32, CAM_Z = 24;
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    camera.position.set(0, 0, CAM_Z);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(5, 8, 10);
    scene.add(key, new THREE.AmbientLight(0xffffff, 0.3));

    const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.4, sheenColor: 0xdfe6ff, ...o });
    // pearl-white bubbles with a faint brand tint
    const mats = [phys(0xffffff), phys(0xf3f6ff), phys(0xfff8e1), phys(0xeefcf6), phys(0xf6f1ff), phys(0xffffff)];
    const geo = new THREE.SphereGeometry(1, 48, 48);
    const plane = new THREE.PlaneGeometry(1, 1);

    // draw each logo onto a canvas → texture (SVGs get explicit size so every browser rasterises them)
    const logoTex = (url) => {
      const S = 256, cv = document.createElement("canvas");
      cv.width = cv.height = S;
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const draw = (src) => new Promise((ok, bad) => {
        const im = new Image(); im.crossOrigin = "anonymous";
        im.onload = () => {
          const ctx = cv.getContext("2d"), ar = (im.naturalWidth || 1) / (im.naturalHeight || 1);
          const w = ar >= 1 ? S : S * ar, h = ar >= 1 ? S / ar : S;
          ctx.clearRect(0, 0, S, S); ctx.drawImage(im, (S - w) / 2, (S - h) / 2, w, h);
          tex.needsUpdate = true; ok();
        };
        im.onerror = bad; im.src = src;
      });
      (url.startsWith("data:") ? draw(url) : fetch(url).then((r) => r.text()).then((svg) => {
        const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1];
        const [, , vw, vh] = vb ? vb.split(/[\s,]+/).map(Number) : [0, 0, 24, 24];
        const k = 512 / Math.max(vw, vh);
        svg = svg.replace(/<svg([^>]*?)\s(width|height)="[^"]*"/g, "<svg$1").replace(/<svg([^>]*?)\s(width|height)="[^"]*"/g, "<svg$1")
          .replace("<svg", `<svg width="${Math.round(vw * k)}" height="${Math.round(vh * k)}"`);
        return draw(URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })));
      }).catch(() => draw(url))).catch(() => {});
      return tex;
    };
    const bubbleSkills = ["aws", "kubernetes", "claude", "mcp", "gcp", "docker", "terraform", "bedrock", "lambda", "argocd",
      "harness", "python", "grafana", "githubactions", "eks", "prometheus", "jenkins", "cloudformation", "linux", "gitlab",
      "ansible", "cognito", "fastapi", "react"];
    const texCache = {};
    const logoMat = (key) => (texCache[key] ||= new THREE.MeshBasicMaterial({ map: logoTex(LOGO[key]), transparent: true, depthWrite: false, toneMapped: false }));

    const mobile = innerWidth < 720;
    const stacked = innerWidth <= 960; // avatar sits above the headline: keep bubbles in a tight ring
    const COUNT = mobile ? 12 : stacked ? 16 : 24;
    const ORBIT = mobile ? 0.06 : stacked ? 0.25 : 0.9; // orbit speed: slower on small screens so the logos are readable
    const balls = [];
    for (let i = 0; i < COUNT; i++) {
      const f = mobile ? 0.17 + Math.random() ** 1.5 * 0.07 : stacked ? 0.11 + Math.random() ** 1.5 * 0.07 : 0.12 + Math.random() ** 1.5 * 0.13; // size relative to the avatar radius
      const r = f * 3;
      const mesh = new THREE.Group();
      mesh.add(new THREE.Mesh(geo, mats[i % mats.length]));
      const key = bubbleSkills[i % bubbleSkills.length];
      const logo = new THREE.Mesh(plane, logoMat(key));
      const ls = key === "aws" || key === "gcp" ? 1.15 : 1.0; // wide wordmarks get a bit more room
      logo.scale.setScalar(ls);
      logo.position.z = 1.02; // sits on the front face of the bubble, always facing the camera
      mesh.add(logo);
      mesh.scale.setScalar(r);
      const a = Math.random() * Math.PI * 2;
      mesh.position.set(Math.cos(a) * 20, Math.sin(a) * 20, (Math.random() - 0.5) * 3);
      scene.add(mesh);
      balls.push({ key, mesh, logo, f, r, v: new THREE.Vector3(), m: r * r * r, ring: 1.02 + Math.random() * (stacked ? 0.1 : 0.35) });
    }

    const center = new THREE.Vector3();
    let ringR = 3;
    let wpp = 0.01; // world units per CSS pixel
    const mouseWorld = new THREE.Vector3(999, 999, 0);
    const tmp = new THREE.Vector3(), relV = new THREE.Vector3();
    let attract = 0, mouseActive = false;
    const heroEl = $(".hero");

    let lastW = 0, lastH = 0;
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (w === lastW && h === lastH) return; // resizing the canvas clears it: skip no-op resizes
      lastW = w; lastH = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      wpp = (2 * CAM_Z * Math.tan((FOV * Math.PI) / 360)) / h;
    };
    resize();
    addEventListener("resize", resize);

    const toWorld = (px, py, out) => {
      const c = canvas.getBoundingClientRect();
      return out.set((px - c.left - c.width / 2) * wpp, -(py - c.top - c.height / 2) * wpp, 0);
    };

    heroEl.addEventListener("pointermove", () => (mouseActive = true));
    heroEl.addEventListener("pointerleave", () => (mouseActive = false));
    hero3D.kick = () => balls.forEach((b) => {
      tmp.subVectors(b.mesh.position, center).normalize();
      b.v.addScaledVector(tmp, (2 + Math.random() * 2) / Math.cbrt(b.m));
    });
    // hover a bubble → its name; click → jump to it in the toolbox
    const tip = document.createElement("div");
    tip.className = "bubble-tip mono"; tip.setAttribute("aria-hidden", "true");
    heroEl.appendChild(tip);
    let hovered = null;
    const pickBall = () => {
      let best = null, bd = Infinity;
      for (const b of balls) {
        const d = Math.hypot(b.mesh.position.x - mouseWorld.x, b.mesh.position.y - mouseWorld.y);
        if (d < b.r * 1.08 && d < bd) { best = b; bd = d; }
      }
      return best;
    };
    heroEl.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".js-avatar")) return;
      if (hovered && !e.target.closest("a, button")) { site.pokeSkill && site.pokeSkill(SKILL_NAME[hovered.key]); return; }
      balls.forEach((b) => {
        tmp.subVectors(b.mesh.position, mouseWorld);
        const d = Math.max(tmp.length(), 0.5);
        if (d < 7) b.v.add(tmp.normalize().multiplyScalar(((7 - d) * 1.6) / Math.cbrt(b.m)));
      });
    });

    let visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(heroEl);

    const clock = new THREE.Clock();
    const step = () => {
      requestAnimationFrame(step);
      if (!visible) { clock.getDelta(); return; }
      const dt = Math.min(clock.getDelta(), 1 / 30);

      const ar = avatar.getBoundingClientRect();
      toWorld(ar.left + ar.width / 2, ar.top + ar.height / 2, center);
      ringR = (ar.width / 2) * wpp;
      for (const b of balls) { b.r = b.f * ringR; b.m = b.r ** 3; b.mesh.scale.setScalar(b.r); }
      if (mouseActive) toWorld(mouse.x, mouse.y, mouseWorld); else mouseWorld.set(999, 999, 0);
      const overUI = mouseActive && document.elementFromPoint(mouse.x, mouse.y)?.closest("a, button, .js-avatar, .sticker, .bubble");
      const h = mouseActive && !overUI && finePointer ? pickBall() : null;
      if (h !== hovered) {
        hovered = h;
        tip.classList.toggle("is-on", !!h);
        heroEl.classList.toggle("is-over-bubble", !!h);
        if (h) tip.innerHTML = `${SKILL_NAME[h.key] || h.key}<small>click to find it in my toolbox</small>`;
      }
      if (hovered) { const hr = heroEl.getBoundingClientRect(); tip.style.transform = `translate(${mouse.x - hr.left + 18}px, ${mouse.y - hr.top + 18}px)`; }

      for (const b of balls) {
        const p = b.mesh.position;
        tmp.subVectors(p, center); tmp.z = 0;
        const d = tmp.length() || 0.001;
        const target = ringR * b.ring + b.r;
        // spring toward a ring around the avatar + slow orbit
        const pull = (target - d) * 2.2 * attract;
        b.v.x += (tmp.x / d) * pull * dt + (-tmp.y / d) * ORBIT * attract * dt;
        b.v.y += (tmp.y / d) * pull * dt + (tmp.x / d) * ORBIT * attract * dt;
        b.v.z += -p.z * 3 * dt;
        // cursor repulsion
        tmp.subVectors(p, mouseWorld);
        const md = tmp.length(), minD = b.r + 1.4;
        if (b === hovered) b.v.multiplyScalar(0.9);
        else if (md < minD && md > 0.0001) b.v.addScaledVector(tmp.normalize(), ((minD - md) / minD) * 50 * dt);
        b.v.multiplyScalar(Math.pow(0.15, dt));
      }
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j];
        tmp.subVectors(b.mesh.position, a.mesh.position);
        const d = tmp.length(), min = a.r + b.r;
        if (d < min && d > 0.0001) {
          tmp.divideScalar(d);
          const total = a.m + b.m, overlap = min - d;
          a.mesh.position.addScaledVector(tmp, -overlap * (b.m / total));
          b.mesh.position.addScaledVector(tmp, overlap * (a.m / total));
          const rel = tmp.dot(relV.subVectors(b.v, a.v));
          if (rel < 0) {
            const imp = (-1.4 * rel) / (1 / a.m + 1 / b.m);
            a.v.addScaledVector(tmp, -imp / a.m);
            b.v.addScaledVector(tmp, imp / b.m);
          }
        }
      }
      for (const b of balls) b.mesh.position.addScaledVector(b.v, dt * 10);
      // keep each logo on the line from the bubble's centre to the camera, so it always looks centred
      for (const b of balls) {
        b.logo.position.subVectors(camera.position, b.mesh.position).normalize().multiplyScalar(1.02);
        b.logo.lookAt(camera.position);
      }
      renderer.render(scene, camera);
    };
    step();

    hero3D.intro = () => {
      if (hasGSAP) gsap.to({ v: 0 }, { v: 1, duration: 2.4, ease: "power2.out", onUpdate() { attract = this.targets()[0].v; } });
      else attract = 1;
    };
    if (hero3D.started) hero3D.intro();
  }
  initHero();

  /* =========================================================
     Preloader + intro
     ========================================================= */
  const preloader = $(".preloader");
  function revealPage() {
    document.body.classList.remove("is-loading");
    lenis && lenis.start();
    hero3D.started = true;
    hero3D.intro();
  }
  if (!hasGSAP) {
    preloader.remove();
    $$(".reveal-up").forEach((el) => (el.style.cssText = "opacity:1;transform:none"));
    revealPage();
    return;
  }

  const statuses = ["Provisioning infrastructure…", "Applying Kubernetes manifests…", "Warming up 950 Lambdas…", "Running health checks…", "All systems go ✓"];
  const statusEl = $(".js-status");
  const counter = { v: 0 };
  const countEl = $(".js-count");
  const setCount = () => {
    countEl.textContent = Math.round(counter.v);
    statusEl.textContent = statuses[Math.min(statuses.length - 1, Math.floor((counter.v / 100) * (statuses.length - 1) + 0.0001))];
  };
  const loaded = new Promise((res) => (document.readyState === "complete" ? res() : addEventListener("load", res)));
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();

  gsap.set(".hero__title .line > span", { yPercent: 115 });
  gsap.set(".hero .reveal-up", { opacity: 0, y: 30 });
  gsap.set(".hero__avatar-wrap", { scale: 0.4, opacity: 0, rotate: -20 });
  gsap.set(".sticker, .bubble", { scale: 0, opacity: 0 });
  gsap.set(".hl", { "--hl": 0 });

  const pre = gsap.timeline();
  pre.to(counter, { v: 85, duration: reduced ? 0.2 : 1.5, ease: "power2.inOut", onUpdate: setCount })
     .to(".preloader__bar i", { scaleX: 0.85, duration: reduced ? 0.2 : 1.5, ease: "power2.inOut" }, 0);

  const ready = Promise.race([Promise.all([loaded, fonts]), new Promise((r) => setTimeout(r, 3000))]);
  Promise.all([ready, new Promise((r) => pre.eventCallback("onComplete", r))]).then(() => {
    gsap.timeline()
      .to(counter, { v: 100, duration: 0.4, onUpdate: setCount })
      .to(".preloader__bar i", { scaleX: 1, duration: 0.4 }, "<")
      .to(preloader, { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" }, "+=0.25")
      .add(revealPage, "-=0.6")
      .to(".hero__title .line > span", { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.09 }, "-=0.5")
      .to(".hero__avatar-wrap", { scale: 1, opacity: 1, rotate: 0, duration: 1.4, ease: "elastic.out(1, 0.55)" }, "<0.1")
      .to(".hero .reveal-up", { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08 }, "<0.2")
      .to(".hl", { "--hl": 1, duration: 0.8, ease: "power3.inOut", stagger: 0.2 }, "<0.3")
      .to(".sticker, .bubble", { scale: 1, opacity: 1, duration: 0.8, ease: "back.out(2.5)", stagger: 0.12 }, "<")
      .from(".header > *", { y: -40, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08, clearProps: "transform" }, "<")
      .add(() => preloader.remove());
  });

  if (reduced) { gsap.set(".reveal-up:not(.hero .reveal-up)", { opacity: 1, y: 0 }); return; }

  /* ---------------- Scroll animations ---------------- */
  $$(".marquee, .contact").forEach((sec) => ScrollTrigger.create({
    trigger: sec, start: "top 40px", end: "bottom 40px", toggleClass: { targets: header, className: "is-dark" },
  }));

  gsap.to(".about__statement .word", {
    opacity: 1, stagger: 0.08, ease: "none",
    scrollTrigger: { trigger: ".about__statement", start: "top 80%", end: "bottom 45%", scrub: true },
  });

  ScrollTrigger.batch(".reveal-up:not(.hero .reveal-up)", {
    start: "top 90%",
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: "back.out(1.4)", stagger: 0.07, overwrite: true }),
  });

  $$(".js-split-lines, .contact__title").forEach((t) => gsap.from($$(".line > span", t), {
    yPercent: 115, rotate: 4, duration: 1.3, ease: "expo.out", stagger: 0.08,
    scrollTrigger: { trigger: t, start: "top 85%" },
  }));

  // badge drops in on its lanyard
  gsap.from(".lanyard, .badge", { y: -260, opacity: 0, duration: 1.6, ease: "elastic.out(1, 0.5)", scrollTrigger: { trigger: ".about__grid", start: "top 80%" } });

  $$(".js-counter").forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, { v: +el.dataset.to, duration: 2, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString("en-IN")), scrollTrigger: { trigger: el, start: "top 92%" } });
  });

  $$(".project").forEach((p) => {
    gsap.from($(".project__media", p), { clipPath: "inset(20% 10% 0% 10% round 30px)", scale: 0.92, rotate: -2, duration: 1.5, ease: "expo.out", scrollTrigger: { trigger: p, start: "top 90%" } });
    gsap.from($(".project__info", p), { y: 40, opacity: 0, duration: 1.1, ease: "expo.out", delay: 0.15, scrollTrigger: { trigger: p, start: "top 88%" } });
  });

  gsap.from(".contact__ball", { scale: 0, rotate: -60, duration: 1.4, ease: "elastic.out(1, 0.5)", scrollTrigger: { trigger: ".contact__cta", start: "top 90%" } });

  /* ---------------- Marquee (scroll-velocity aware) ---------------- */
  const track = $(".marquee__track"), row = $(".marquee__row");
  let mx = 0, dir = 1, boost = 0;
  gsap.ticker.add(() => {
    if (scrollVelocity !== 0) dir = scrollVelocity > 0 ? 1 : -1;
    boost = Math.max(boost * 0.92, Math.min(Math.abs(scrollVelocity) * 0.6, 18));
    scrollVelocity *= 0.9;
    const w = row.offsetWidth;
    mx -= (1.2 + boost) * dir;
    if (mx <= -w) mx += w;
    if (mx > 0) mx -= w;
    track.style.transform = `translate3d(${mx}px,0,0) skewX(${(-boost * 0.4 * dir).toFixed(2)}deg)`;
  });

  addEventListener("load", () => ScrollTrigger.refresh());
})();
