/* ==========================================================
   제로투헌잇 사이트 스크립트 (모든 페이지 공통)
   - 페이지에 해당 요소가 있을 때만 동작합니다.
   - 내용(강의 이력·사례·후기 등)은 data.js 에서 수정하세요.
   ========================================================== */
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 아이콘 ---------- */
  const ICON = {
    book: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    rocket: '<path d="M5 15c-1 1-1.5 4-1.5 4s3-.5 4-1.5M9 15l-3-3 6-7c3-1 6-1 6-1s0 3-1 6l-7 6z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 14h.01M15 14h.01"/>',
    org: '<path d="M4 21V7l8-4 8 4v14"/><path d="M9 21v-6h6v6"/>',
    team: '<circle cx="8" cy="9" r="3"/><circle cx="17" cy="10" r="2.5"/><path d="M2 20c.8-3 3-5 6-5s5.2 2 6 5M14 20c.5-2 1.8-3.5 3.5-3.5S21 18 21.5 20"/>',
    store: '<path d="M4 9h16l-1-5H5z"/><path d="M5 9v11h14V9"/><path d="M10 20v-5h4v5"/>',
    laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    gift: '<rect x="3" y="8" width="18" height="13" rx="1.5"/><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
  };
  const svg = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k] || ""}</svg>`;
  $$("[data-i]").forEach((el) => el.insertAdjacentHTML("afterbegin", svg(el.dataset.i)));

  /* ---------- 예전 주소(#contact 등)로 들어오면 새 페이지로 ---------- */
  const OLD = { contact: "contact.html", lecture: "lecture.html", consulting: "consulting.html", records: "consulting.html#cases", review: "about.html#reviews", founder: "about.html", faq: "contact.html#faq", about: "about.html" };
  if (document.body.dataset.page === "home" && OLD[location.hash.slice(1)]) location.replace(OLD[location.hash.slice(1)]);

  /* ---------- 상단 메뉴 ---------- */
  const page = document.body.dataset.page;
  $$(".nav a[data-p]").forEach((a) => { if (a.dataset.p === page) a.setAttribute("aria-current", "page"); });
  const menuBtn = $(".menu-btn"), nav = $(".nav");
  if (menuBtn) menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  const toTop = $(".to-top");
  addEventListener("scroll", () => { if (toTop) toTop.classList.toggle("show", scrollY > 700); }, { passive: true });

  /* ---------- 숫자 ---------- */
  const statsEl = $("#stats");
  if (statsEl && window.SITE) {
    statsEl.innerHTML = SITE.stats.map((s) => {
      const n = String(s.num).replace(/,/g, "");
      const plain = /^20\d\d$/.test(n);
      // 2022(연도)처럼 고정된 값은 숫자 애니메이션 없이 그대로 표시
      return `<div class="rv"><b><span${plain ? "" : ` class="cnt" data-to="${esc(n)}"`}>${esc(s.num)}</span><small>${esc(s.unit)}</small></b><span>${esc(s.label)}</span></div>`;
    }).join("");
  }
  function countUp(el) {
    const to = +el.dataset.to, plain = !!el.dataset.plain;
    const fmt = (v) => (plain ? String(v) : v.toLocaleString("ko-KR"));
    if (reduce) { el.textContent = fmt(to); return; }
    const from = plain ? 2000 : 0, dur = 1100, t0 = performance.now();
    const tick = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(Math.round(from + (to - from) * e)); if (p < 1) requestAnimationFrame(tick); };
    el.textContent = fmt(from); requestAnimationFrame(tick);
  }
  function heroMeter(el) {
    const z = $("#zero", el), ring = $("#ring", el), bar = $(".bar", el);
    if (ring) ring.style.strokeDashoffset = 0;
    if (bar) bar.style.width = "100%";
    if (!z) return;
    if (reduce) { z.textContent = "100"; return; }
    const t0 = performance.now(), dur = 1300;
    const tick = (t) => { const p = Math.min(1, (t - t0) / dur); z.textContent = Math.round(100 * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  /* ---------- 흐르는 띠 ---------- */
  function ticker(el, items) {
    if (!el || !items || !items.length) return;
    const one = items.map((t) => `<span>${esc(t)}</span>`).join("");
    el.innerHTML = `<div>${one}${one}</div>`;
  }
  ticker($("#orgs"), window.ORGS);
  $$("[data-ticker]").forEach((el) => ticker(el, el.dataset.ticker.split("|")));

  /* ---------- 사진 (파일이 있을 때만 표시) ---------- */
  function loadShot(el, src) {
    if (!src) return;
    const img = new Image();
    img.onload = () => { el.style.backgroundImage = `url("${src}")`; el.classList.add("has-img"); };
    img.src = src;
  }

  /* ---------- 구축 사례 ---------- */
  const TYPE = { system: "AX · 업무 시스템", homepage: "회사 홈페이지", portfolio: "포트폴리오", ax: "AX · 자문" };
  // 필터: "ax"는 업무 시스템(system)과 AX 자문(ax)을 함께 보여줌
  const matchType = (f, t) => f === "all" || t === f || (f === "ax" && t === "system");
  const TYPE_LOOK = { system: ["grid", "#e3dcff"], homepage: ["home", "#ffe6d6"], portfolio: ["file", "#e9f9c9"], ax: ["bot", "#dfe9ff"] };
  const casesEl = $("#cases");
  function renderCases(filter = "all") {
    if (!casesEl) return;
    const limit = +casesEl.dataset.limit || 0;
    let list = (window.CASES || []).map((c, i) => ({ c, i })).filter(({ c }) => matchType(filter, c.type));
    if (limit) list = list.slice(0, limit);
    casesEl.innerHTML = list.map(({ c, i }) => {
      const [ic, bg] = TYPE_LOOK[c.type] || ["grid", "#eee"];
      return `<button class="case rv" type="button" data-case="${i}" aria-label="${esc(c.title)} 자세히 보기">
        <div class="thumb${c.img ? " thumb--duo" : ""}${c.dim ? " thumb--dim" : ""}"><div class="shot" style="background-color:${bg}" data-img="${esc(c.img || "")}"><span class="ico">${svg(ic)}</span></div>${c.img && c.label ? `<span class="tag">${esc(c.label)}</span>` : ""}</div>
        <div class="body"><span class="k">${esc(TYPE[c.type] || "")}</span><h4>${esc(c.title)}</h4><span class="client">${esc(c.client)}</span><p>${esc(c.desc)}</p><span class="go">자세히 보기 →</span></div>
      </button>`;
    }).join("");
    $$(".shot[data-img]", casesEl).forEach((s) => loadShot(s, s.dataset.img));
    watch(casesEl);
  }
  // 팝업
  let modal = null, lastFocus = null;
  function ensureModal() {
    if (modal) return modal;
    document.body.insertAdjacentHTML("beforeend", `
      <div class="modal" id="caseModal" hidden>
        <div class="bd" data-close></div>
        <div class="box" role="dialog" aria-modal="true" aria-labelledby="mTitle">
          <div class="mhead"><p id="mCrumb"></p><button class="x" data-close aria-label="닫기">×</button></div>
          <div class="mbody">
            <div class="shot" id="mShot"></div>
            <p class="k" id="mType"></p><h3 id="mTitle"></h3><p class="client" id="mClient"></p>
            <div class="qa" id="mQa"></div>
            <ul class="chips" id="mTags"></ul>
            <a class="btn btn--acc" id="mCta" href="contact.html">비슷한 프로젝트 문의하기 →</a>
          </div>
        </div>
      </div>`);
    modal = $("#caseModal");
    $$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeCase));
    addEventListener("keydown", (e) => { if (e.key === "Escape") closeCase(); });
    return modal;
  }
  function openCase(i) {
    const c = (window.CASES || [])[i];
    if (!c) return;
    ensureModal();
    $("#mCrumb").textContent = `${TYPE[c.type] || ""} · ${c.client}`;
    $("#mType").textContent = TYPE[c.type] || "";
    $("#mTitle").textContent = c.title;
    $("#mClient").textContent = c.client;
    $("#mQa").innerHTML = (c.qa || [{ q: "어떤 프로젝트인가요?", a: c.desc }]).map((x, k) => `<details${k === 0 ? " open" : ""}><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join("");
    $("#mTags").innerHTML = (c.tags || []).map((t) => `<li>${esc(t)}</li>`).join("");
    const cat = { system: "컨설팅 - AX 구축(업무 시스템·AI)", homepage: "컨설팅 - 회사 홈페이지", portfolio: "컨설팅 - 포트폴리오", ax: "컨설팅 - AX 구축(업무 시스템·AI)" }[c.type];
    $("#mCta").href = `contact.html${cat ? "?cat=" + encodeURIComponent(cat) : ""}`;
    const shot = $("#mShot"); shot.className = "shot"; shot.style.backgroundImage = ""; loadShot(shot, c.img);
    lastFocus = document.activeElement;
    modal.hidden = false; document.body.classList.add("lock");
    $(".x", modal).focus();
  }
  function closeCase() {
    if (!modal || modal.hidden) return;
    modal.hidden = true; document.body.classList.remove("lock");
    if (lastFocus) lastFocus.focus();
  }
  if (casesEl) casesEl.addEventListener("click", (e) => { const b = e.target.closest("[data-case]"); if (b) openCase(+b.dataset.case); });

  /* ---------- 필터 공통 ---------- */
  function bindFilter(sel, cb) {
    const wrap = $(sel);
    if (!wrap) return;
    $$("button", wrap).forEach((b, i) => b.setAttribute("aria-pressed", i === 0));
    wrap.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      $$("button", wrap).forEach((x) => x.setAttribute("aria-pressed", x === b));
      cb(b.dataset.f);
    });
  }
  bindFilter("#caseFilter", renderCases);

  /* ---------- 후기 슬라이드 (홈) ---------- */
  const quotes = $("#quotes");
  if (quotes) {
    const list = (window.REVIEWS || []).slice(0, +quotes.dataset.limit || 6);
    quotes.innerHTML = list.map((r) => `<figure class="q"><blockquote>“${esc(r.hl)}”</blockquote><div>${esc(r.role)} ${esc(r.who)} · ${esc(r.org)}</div></figure>`).join("");
    const move = (d) => { const c = quotes.firstElementChild; if (c) quotes.scrollBy({ left: d * (c.getBoundingClientRect().width + 18), behavior: reduce ? "auto" : "smooth" }); };
    const p = $("#qPrev"), n = $("#qNext");
    if (p) p.addEventListener("click", () => move(-1));
    if (n) n.addEventListener("click", () => move(1));
    quotes.tabIndex = 0;
    quotes.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); });
  }

  /* ---------- 후기 전체 (소개) ---------- */
  const reviewsEl = $("#reviews"), revMore = $("#revMore");
  let revF = "all", revN = 6;
  function renderReviews() {
    if (!reviewsEl) return;
    const CAT = window.CATEGORIES || {};
    const list = (window.REVIEWS || []).filter((r) => revF === "all" || r.c === revF);
    reviewsEl.innerHTML = list.slice(0, revN).map((r) => `
      <article class="review">
        <p class="hl2">“${esc(r.hl)}”</p>
        <p class="txt">${esc(r.body)}</p>
        <div class="who"><div><b>${esc(r.role)} : ${esc(r.who)}</b>${esc(r.org)} · ${esc(r.course)} · ${esc(r.d)}</div><span class="tag">${esc((CAT[r.c] || {}).label || "")}</span></div>
      </article>`).join("");
    if (revMore) { revMore.hidden = list.length <= 6; revMore.textContent = revN >= list.length ? "접기" : "후기 더보기"; }
  }
  if (reviewsEl) {
    renderReviews();
    bindFilter("#reviewFilter", (f) => { revF = f; revN = 6; renderReviews(); });
    if (revMore) revMore.addEventListener("click", () => {
      const total = (window.REVIEWS || []).filter((r) => revF === "all" || r.c === revF).length;
      if (revN >= total) { revN = 6; renderReviews(); $("#reviews").scrollIntoView({ block: "start" }); } else { revN = total; renderReviews(); }
    });
  }

  /* ---------- 강의 이력 (강의) ---------- */
  const histEl = $("#history"), histMore = $("#histMore");
  const STEP = matchMedia("(max-width: 620px)").matches ? 8 : 12;
  let histF = "all", histN = STEP;
  function renderHistory() {
    if (!histEl) return;
    const CAT = window.CATEGORIES || {};
    const list = (window.LECTURES || []).filter((l) => histF === "all" || l.c.includes(histF));
    histEl.innerHTML = list.slice(0, histN).map((l) => `
      <li><time>${esc(l.d)}</time><div><strong>${esc(l.t)}</strong>${l.o ? `<small>${esc(l.o)}</small>` : ""}</div><span class="cats">${l.c.map((c) => `<i>${esc((CAT[c] || {}).label || c)}</i>`).join("")}</span></li>`).join("");
    if (histMore) { histMore.hidden = list.length <= STEP; histMore.textContent = histN >= list.length ? "접기" : "더보기"; }
    const cnt = $("#histCount"); if (cnt) cnt.textContent = `${list.length}건`;
  }
  if (histEl) {
    renderHistory();
    bindFilter("#histFilter", (f) => { histF = f; histN = STEP; renderHistory(); });
    if (histMore) histMore.addEventListener("click", () => {
      const total = (window.LECTURES || []).filter((l) => histF === "all" || l.c.includes(histF)).length;
      if (histN >= total) { histN = STEP; renderHistory(); $("#histFilter").scrollIntoView({ block: "start" }); } else { histN += STEP * 3; renderHistory(); }
    });
  }
  // 연도별 막대
  const yearsEl = $("#years");
  if (yearsEl) {
    const by = {};
    (window.LECTURES || []).forEach((l) => { const y = String(l.d).slice(0, 4); if (/^\d{4}$/.test(y)) by[y] = (by[y] || 0) + 1; });
    const ys = Object.keys(by).sort();
    const max = Math.max(...ys.map((y) => by[y]));
    yearsEl.innerHTML = ys.map((y) => `<div class="yr"><span>${y}</span><div class="track"><i data-w="${(by[y] / max) * 100}"></i></div><b>${by[y]}건</b></div>`).join("");
  }
  // 카테고리별 건수
  $$("[data-catcount]").forEach((el) => { el.textContent = (window.LECTURES || []).filter((l) => l.c.includes(el.dataset.catcount)).length; });

  /* ---------- 강의 탭 ---------- */
  const tabs = $$("[role=tab]");
  function showTab(id, focus) {
    tabs.forEach((t) => { const on = t.dataset.tab === id; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    $$("[role=tabpanel]").forEach((p) => { p.hidden = p.id !== id; });
  }
  if (tabs.length) {
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => showTab(t.dataset.tab));
      t.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        showTab(n.dataset.tab, true);
      });
    });
    const h = location.hash.slice(1);
    if (h && $("#" + h + "[role=tabpanel]")) showTab(h);
  }

  /* ---------- 등장 애니메이션 · 진행선 · 막대 ---------- */
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      const t = e.target;
      t.classList.add("in"); io.unobserve(t);
      $$(".cnt", t).forEach(countUp);
      if (t.classList.contains("meter")) heroMeter(t);
      if (t.id === "years") $$("i[data-w]", t).forEach((i, k) => setTimeout(() => { i.style.width = i.dataset.w + "%"; }, k * 120));
      if (t.classList.contains("steps")) {
        const s = $$(".step", t), fill = $(".fill", t);
        s.forEach((st, k) => setTimeout(() => st.classList.add("on"), reduce ? 0 : k * 260));
        if (fill) fill.style.width = "100%";
      }
    });
  }, { threshold: 0.15 });
  function watch(root = document) {
    $$(".rv", root).forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 60}ms`; io.observe(el); });
  }
  $$(".steps, #years, .meter").forEach((el) => io.observe(el));
  watch();
  if (casesEl) renderCases("all");

  /* ---------- 제안서 받기 버튼 ----------
     assets/files/zerotohunnit-proposal.pdf 파일이 있을 때만 버튼이 보여요.
     제안서가 바뀌면 같은 파일 이름으로 덮어쓰면 항상 최신본이 내려받아져요. */
  const propBtns = $$("[data-proposal]");
  if (propBtns.length) {
    fetch(propBtns[0].getAttribute("href"), { method: "HEAD", cache: "no-store" })
      .then((r) => { if (!r.ok) return; propBtns.forEach((b) => { b.hidden = false; }); $$("[data-proposal-box]").forEach((b) => { b.hidden = false; }); })
      .catch(() => {});
  }

  /* ---------- 영상 (누르면 그 자리에서 재생) ---------- */
  $$("[data-yt]").forEach((b) => b.addEventListener("click", () => {
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.yt)}?autoplay=1&rel=0`;
    f.title = b.getAttribute("aria-label") || "영상";
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    f.allowFullscreen = true;
    b.replaceWith(f);
  }));

  /* ---------- 문의 폼 ---------- */
  const form = $("#contactForm");
  if (form) {
    const msg = $("#formMsg");
    const sel = $("select[name=category]", form);
    const pre = new URLSearchParams(location.search).get("cat");
    if (pre && sel && $$("option", sel).some((o) => o.value === pre || o.textContent === pre)) sel.value = pre;
    const FIELDS = [["name", "이름"], ["org", "소속"], ["email", "이메일"], ["phone", "연락처"], ["category", "문의 분야"], ["schedule", "희망 일정"], ["target", "예상 인원·대상"], ["budget", "예산 범위"], ["message", "문의 내용"]];
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      msg.className = "form-msg";
      let ok = true;
      $$("[required]", form).forEach((el) => {
        const bad = el.type === "checkbox" ? !el.checked : !el.value.trim() || (el.type === "email" && !el.checkValidity());
        el.classList.toggle("bad", bad);
        if (bad) ok = false;
      });
      if (!ok) { msg.textContent = "필수 항목(*)과 개인정보 수집 동의를 확인해 주세요."; msg.classList.add("err"); return; }
      const data = Object.fromEntries(new FormData(form));
      const endpoint = (window.SITE && SITE.formEndpoint) || "";
      if (endpoint) {
        // 스팸 방지: 사람에게 보이지 않는 칸(website)이 채워져 있으면 조용히 무시
        if (data.website) { form.reset(); msg.textContent = "문의가 접수되었어요."; msg.classList.add("ok"); return; }
        const btn = $("button[type=submit]", form);
        btn.disabled = true; msg.textContent = "보내는 중이에요…";
        // Make 웹훅 → 노션 '문의 접수 DB'에 한 줄로 저장
        const payload = new URLSearchParams({
          name: data.name || "", org: data.org || "", email: data.email || "", phone: data.phone || "",
          category: data.category || "", schedule: data.schedule || "", target: data.target || "",
          budget: data.budget || "", message: data.message || "", agree: data.agree ? "true" : "false",
          source: "홈페이지", page: location.href, submitted_at: new Date().toISOString()
        });
        try {
          await fetch(endpoint, { method: "POST", mode: "no-cors", body: payload });
          if (typeof gtag === "function") gtag("event", "generate_lead", { lead_category: data.category || "" });
          form.reset();
          msg.textContent = "문의가 접수되었어요. 2영업일 안에 회신드릴게요!"; msg.classList.add("ok");
        } catch {
          msg.textContent = "전송에 실패했어요. 잠시 후 다시 시도하거나 이메일로 문의해 주세요."; msg.classList.add("err");
        } finally { btn.disabled = false; }
        return;
      }
      const subject = `[제로투헌잇 문의] ${data.category} - ${data.name}${data.org ? " (" + data.org + ")" : ""}`;
      const body = FIELDS.map(([k, label]) => `■ ${label}\n${data[k] || "-"}`).join("\n\n");
      location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      msg.textContent = "메일 앱이 열리면 내용을 확인한 뒤 발송해 주세요."; msg.classList.add("ok");
    });
    $$("input, select, textarea", form).forEach((el) => el.addEventListener("input", () => el.classList.remove("bad")));
  }
})();
