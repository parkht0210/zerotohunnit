(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (str) => String(str).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  /* ---------- Stats ---------- */
  const stats = $("#stats");
  if (stats && window.SITE) {
    stats.innerHTML = SITE.stats
      .map((s) => `<li><strong>${esc(s.num)}<small>${esc(s.unit)}</small></strong><span>${esc(s.label)}</span></li>`)
      .join("");
  }

  /* ---------- Nav ---------- */
  const nav = $(".nav");
  const toggle = $("#navToggle");
  const menu = $("#navMenu");
  const toTop = $(".to-top");
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
  });
  $$("a", menu).forEach((a) => a.addEventListener("click", () => {
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }));
  const onScroll = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 10);
    toTop.classList.toggle("is-show", window.scrollY > 800);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 현재 섹션 메뉴 강조
  const links = $$('.nav__menu a[href^="#"]:not(.btn)');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.classList.toggle("is-current", l.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach((l) => { const t = $(l.getAttribute("href")); if (t) spy.observe(t); });

  /* ---------- Lecture tabs ---------- */
  const tabs = $$(".tab");
  tabs.forEach((tab) => tab.addEventListener("click", () => {
    tabs.forEach((t) => { t.classList.toggle("is-active", t === tab); t.setAttribute("aria-selected", t === tab); });
    $$(".panel").forEach((p) => { p.hidden = p.id !== tab.dataset.tab; p.classList.toggle("is-active", !p.hidden); });
  }));

  /* ---------- Orgs ---------- */
  /* ---------- Marquee (같은 목록을 두 번 이어 붙여 끊김 없이 흐르게) ---------- */
  function fillMarquee(el, items) {
    if (!el || !items || !items.length) return;
    const one = items.map((t) => `<span class="marquee__item">${esc(t)}</span>`).join("");
    el.innerHTML = one + one;
  }
  fillMarquee($("#orgs"), window.ORGS);

  /* ---------- Image placeholders ---------- */
  // 강의 현장 사진이 하나도 없으면 영역 전체를 숨김
  function hideEmptyGallery() {
    const g = $("#gallery");
    if (!g) return;
    const all = $$(".ph", g);
    if (all.length && all.every((x) => x.classList.contains("is-missing"))) {
      g.hidden = true;
      const t = $("#galleryTitle"); if (t) t.hidden = true;
    }
  }
  function loadPh(el) {
    const src = el.dataset.img;
    if (!src) return;
    el.dataset.label = src.split("/").pop();
    const img = new Image();
    img.onload = () => { el.style.backgroundImage = `url("${src}")`; el.classList.add("is-loaded"); el.classList.remove("is-missing"); };
    img.onerror = () => { el.classList.add("is-missing"); hideEmptyGallery(); };
    img.src = src;
  }

  /* ---------- Consulting cases ---------- */
  const TYPE_LABEL = { system: "노션 업무 시스템", homepage: "회사 홈페이지", portfolio: "포트폴리오", ax: "AX·자문" };
  const casesEl = $("#cases");
  function renderCases(filter) {
    const all = window.CASES || [];
    const list = all.map((c, i) => ({ c, i })).filter(({ c }) => filter === "all" || c.type === filter);
    casesEl.innerHTML = list.map(({ c, i }) => `
      <article class="case" data-case="${i}" tabindex="0" role="button" aria-label="${esc(c.title)} 자세히 보기">
        <div class="ph" data-img="${esc(c.img || "")}"></div>
        <div class="case__body">
          <p class="case__type">${esc(TYPE_LABEL[c.type] || "")}</p>
          <h4>${esc(c.title)}</h4>
          <p class="case__client">${esc(c.client)}</p>
          <p>${esc(c.desc)}</p>
          <ul class="chips">${(c.tags || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          ${c.qa && c.qa.length ? `<span class="case__more">자세히 보기 →</span>` : ""}
        </div>
      </article>`).join("") + `
      <a href="#contact" class="case case--next">
        <div><h4>다음 사례는 <br />당신의 팀이 될 수 있어요</h4><span>프로젝트 문의하기 →</span></div>
      </a>`;
    $$(".ph", casesEl).forEach(loadPh);
  }

  /* ---------- Case modal ---------- */
  const modal = $("#caseModal");
  let lastFocus = null;
  function openCase(i) {
    const c = (window.CASES || [])[i];
    if (!c || !modal) return;
    $("#caseModalCrumb").textContent = `${TYPE_LABEL[c.type] || ""} · ${c.client}`;
    $("#caseModalType").textContent = TYPE_LABEL[c.type] || "";
    $("#caseModalTitle").textContent = c.title;
    $("#caseModalClient").textContent = c.client;
    $("#caseModalQa").innerHTML = (c.qa || [{ q: "어떤 프로젝트인가요?", a: c.desc }])
      .map((x, k) => `<details${k === 0 ? " open" : ""}><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join("");
    $("#caseModalTags").innerHTML = (c.tags || []).map((t) => `<li>${esc(t)}</li>`).join("");
    const img = $("#caseModalImg");
    img.className = "ph"; img.style.backgroundImage = ""; img.dataset.img = c.img || "";
    loadPh(img);
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("is-modal-open");
    $(".modal__close", modal).focus();
  }
  function closeCase() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("is-modal-open");
    if (lastFocus) lastFocus.focus();
  }
  if (casesEl) casesEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-case]");
    if (b) openCase(+b.dataset.case);
  });
  if (casesEl) casesEl.addEventListener("keydown", (e) => {
    const b = e.target.closest("[data-case]");
    if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openCase(+b.dataset.case); }
  });
  if (modal) {
    $$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeCase));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCase(); });
  }
  if (casesEl) renderCases("all");

  /* ---------- Lecture history ---------- */
  const PAGE = window.matchMedia("(max-width: 620px)").matches ? 6 : 16;
  const historyEl = $("#history");
  const moreBtn = $("#historyMore");
  const countEl = $("#lectureCount");
  let lecFilter = "all";
  let shown = PAGE;
  function renderHistory() {
    const list = (window.LECTURES || []).filter((l) => lecFilter === "all" || l.c.includes(lecFilter));
    historyEl.innerHTML = list.map((l, i) => `
      <li${i >= shown ? " hidden" : ""}>
        <time>${esc(l.d)}</time>
        <div><strong>${esc(l.t)}</strong>${l.o ? `<small>${esc(l.o)}</small>` : ""}</div>
      </li>`).join("");
    moreBtn.hidden = list.length <= PAGE;
    moreBtn.textContent = shown >= list.length ? "접기" : `더보기 (${list.length - shown}건)`;
  }
  if (historyEl) {
    renderHistory();
    moreBtn.addEventListener("click", () => {
      const total = historyEl.children.length;
      if (shown >= total) { shown = PAGE; renderHistory(); $("#lectureFilter").scrollIntoView({ block: "start" }); }
      else { shown += PAGE * 2; renderHistory(); }
    });
  }

  /* ---------- Filters ---------- */
  function bindFilter(wrapSel, cb) {
    const wrap = $(wrapSel);
    if (!wrap) return;
    wrap.addEventListener("click", (e) => {
      const b = e.target.closest(".chip-btn");
      if (!b) return;
      $$(".chip-btn", wrap).forEach((x) => x.classList.toggle("is-active", x === b));
      cb(b.dataset.filter);
    });
  }
  bindFilter("#caseFilter", renderCases);
  bindFilter("#lectureFilter", (f) => { lecFilter = f; shown = PAGE; renderHistory(); });

  /* ---------- Reviews ---------- */
  const REVIEW_PAGE = 6;
  const reviewsEl = $("#reviews");
  const reviewMore = $("#reviewMore");
  let revFilter = "all";
  let revShown = REVIEW_PAGE;
  function renderReviews() {
    const CAT = window.CATEGORIES || {};
    const list = (window.REVIEWS || []).filter((r) => revFilter === "all" || r.c === revFilter);
    reviewsEl.innerHTML = list.map((r, i) => `
      <article class="review"${i >= revShown ? " hidden" : ""}>
        <div class="review__quote" aria-hidden="true">“</div>
        <p class="review__hl">${esc(r.hl)}</p>
        <p class="review__body">${esc(r.body)}</p>
        <div class="review__foot">
          <div>
            <p class="review__who">${esc(r.role)} : ${esc(r.who)}</p>
            <p class="review__course">${esc(r.org)} · ${esc(r.course)} · ${esc(r.d)}</p>
          </div>
          <span class="review__tag">${esc((CAT[r.c] || {}).label || "")}</span>
        </div>
      </article>`).join("");
    reviewMore.hidden = list.length <= REVIEW_PAGE;
    reviewMore.textContent = revShown >= list.length ? "접기" : `후기 더보기 (${list.length - revShown}개)`;
  }
  if (reviewsEl) {
    renderReviews();
    reviewMore.addEventListener("click", () => {
      const total = reviewsEl.children.length;
      if (revShown >= total) { revShown = REVIEW_PAGE; renderReviews(); $("#review").scrollIntoView(); }
      else { revShown = total; renderReviews(); }
    });
  }
  bindFilter("#reviewFilter", (f) => { revFilter = f; revShown = REVIEW_PAGE; renderReviews(); });

  $$(".ph[data-img]").forEach(loadPh);

  /* ---------- Reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- Contact form ---------- */
  const form = $("#contactForm");
  const msg = $("#formMsg");
  const FIELDS = [["name", "이름"], ["org", "소속"], ["email", "이메일"], ["phone", "연락처"], ["category", "문의 분야"],
    ["schedule", "희망 일정"], ["target", "예상 인원·대상"], ["budget", "예산 범위"], ["message", "문의 내용"]];

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.className = "form__msg";
    let ok = true;
    $$("[required]", form).forEach((el) => {
      const bad = el.type === "checkbox" ? !el.checked : !el.value.trim() || (el.type === "email" && !el.checkValidity());
      el.classList.toggle("is-invalid", bad);
      if (bad) ok = false;
    });
    if (!ok) { msg.textContent = "필수 항목(*)과 개인정보 수집 동의를 확인해 주세요."; msg.classList.add("is-err"); return; }

    const data = Object.fromEntries(new FormData(form));
    const endpoint = (window.SITE && SITE.formEndpoint) || "";

    if (endpoint) {
      // 스팸 방지: 사람에게는 보이지 않는 칸(website)이 채워져 있으면 조용히 무시
      if (data.website) { form.reset(); msg.textContent = "문의가 접수되었어요."; msg.classList.add("is-ok"); return; }
      const btn = $("button[type=submit]", form);
      btn.disabled = true;
      msg.textContent = "보내는 중이에요…";
      // Make 웹훅으로 전송 → 노션 '문의 접수 DB'에 한 줄로 저장됨
      const payload = new URLSearchParams({
        name: data.name || "", org: data.org || "", email: data.email || "", phone: data.phone || "",
        category: data.category || "", schedule: data.schedule || "", target: data.target || "",
        budget: data.budget || "", message: data.message || "", agree: data.agree ? "true" : "false",
        source: "홈페이지", page: location.href, submitted_at: new Date().toISOString()
      });
      try {
        // no-cors: 응답 내용은 읽지 않고 전송만 확인 (네트워크 오류일 때만 실패 처리)
        await fetch(endpoint, { method: "POST", mode: "no-cors", body: payload });
        form.reset();
        msg.textContent = "문의가 접수되었어요. 2영업일 안에 회신드릴게요!";
        msg.classList.add("is-ok");
      } catch {
        msg.textContent = "전송에 실패했어요. 잠시 후 다시 시도하거나 이메일로 문의해 주세요.";
        msg.classList.add("is-err");
      } finally {
        btn.disabled = false;
      }
      return;
    }

    // formEndpoint가 비어 있으면 메일 앱으로 연결
    const subject = `[제로투헌잇 문의] ${data.category} - ${data.name}${data.org ? " (" + data.org + ")" : ""}`;
    const body = FIELDS.map(([k, label]) => `■ ${label}\n${data[k] || "-"}`).join("\n\n");
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    msg.textContent = "메일 앱이 열리면 내용을 확인한 뒤 발송해 주세요.";
    msg.classList.add("is-ok");
  });
  $$("input, select, textarea", form).forEach((el) => el.addEventListener("input", () => el.classList.remove("is-invalid")));
})();
