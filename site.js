(() => {
  const $ = (selector) => document.querySelector(selector);
  const all = (selector) => [...document.querySelectorAll(selector)];
  let lang = "en";
  try { if (localStorage.getItem("portfolio-lang") === "vi") lang = "vi"; } catch (_) {}
  const tr = (pair) => pair[lang === "vi" ? 1 : 0];
  const t = (key) => tr(copy[key]);
  const dialog = $("#case-dialog");
  let activeCase = null;
  let lastTrigger = null;

  function renderCapabilities() {
    $("#capability-grid").innerHTML = capabilities.map((item) =>
      '<article class="cap-card"><div class="cap-top"><span class="cap-icon"><img src="icons/capabilities/' + item.icon + '.svg" alt="" width="36" height="36">' +
      '</span></div><h3>' + tr(item.title) +
      '</h3><p>' + tr(item.body) + '</p><span class="type-tag">' + t(item.type) + '</span></article>'
    ).join("");
    $("#principles").innerHTML = principles.map((item) =>
      '<article class="principle"><div class="principle-art art-' + item.icon + '"><img src="icons/approach/' + item.icon + '.svg" alt="" width="90" height="90">' +
      '</div><h3>' + tr(item.title) +
      '</h3><p>' + tr(item.body) + '</p></article>'
    ).join("");
  }

  function renderProjects() {
    $("#project-grid").innerHTML = projects.map((p) =>
      '<article class="project-card project-' + p.id + '">' +
      '<a class="project-visual" href="#case-' + p.id + '" aria-label="' + t("viewCase") + ': ' + p.title + '">' +
      '<img src="images/' + p.id + '-1.webp" alt="" loading="lazy" width="333" height="592"></a>' +
      '<div class="project-info"><div class="project-meta"><span>' + tr(p.genre) + '</span><span>' + p.downloads + ' ' + t("downloads") + '</span></div>' +
      '<h3>' + p.title + '</h3><p>' + tr(p.summary) + '</p><p class="role">' + tr(p.role) + '</p>' +
      '<div class="project-links"><a class="case-link" href="#case-' + p.id + '">' + t("viewCase") + ' ↗</a>' +
      '<a class="store-link" href="https://play.google.com/store/apps/details?id=' + p.app + '" target="_blank" rel="noopener noreferrer">' + t("store") + ' ↗</a></div></div></article>'
    ).join("");
  }

  function renderCase(p) {
    const index = projects.indexOf(p);
    const next = projects[(index + 1) % projects.length];
    const previous = projects[(index + projects.length - 1) % projects.length];
    const fields = ["overview", "loop", "mechanics", "levels", "monetization", "contribution"];
    $("#case-content").innerHTML =
      '<p class="case-meta">' + tr(p.genre) + ' · ' + p.downloads + ' ' + t("downloads") + '</p>' +
      '<h2 id="case-title">' + p.title + '</h2><div class="case-gallery gallery-' + p.id + '">' +
      '<img src="images/' + p.id + '-1.webp" alt="' + p.title + '"><img src="images/' + p.id + '-2.webp" alt="' + p.title + '"></div>' +
      '<div class="case-sections">' + fields.map((key, i) =>
        '<section><span class="case-number">0' + (i + 1) + '</span><h3>' + t(key) + '</h3><p>' + tr(p[key]) + '</p></section>'
      ).join("") + '</div><p class="evidence-note">' + t("evidenceNote") + '</p>' +
      '<aside class="analysis"><h3>' + t("analysis") + '</h3><p>' + tr(p.analysis) + '</p><small>' + t("analysisNote") + '</small></aside>' +
      '<div class="case-navigation"><a href="#case-' + previous.id + '">' + t("previous") + '</a>' +
      '<a href="https://play.google.com/store/apps/details?id=' + p.app + '" target="_blank" rel="noopener noreferrer">' + t("store") + ' ↗</a>' +
      '<a href="#case-' + next.id + '">' + t("next") + '</a></div>';
  }

  function syncCase() {
    const p = projects.find((item) => location.hash === "#case-" + item.id);
    if (p) {
      activeCase = p;
      renderCase(p);
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      $("#close-case").focus();
    } else {
      activeCase = null;
      if (dialog.open) {
        dialog.close();
        if (lastTrigger && lastTrigger.isConnected) lastTrigger.focus();
      }
    }
  }

  function closeCase() {
    if (location.hash.startsWith("#case-")) history.replaceState(null, "", "#projects");
    activeCase = null;
    if (dialog.open) dialog.close();
    if (lastTrigger && lastTrigger.isConnected) lastTrigger.focus();
    else $("#projects").scrollIntoView();
  }

  function setLanguage(value) {
    lang = value === "vi" ? "vi" : "en";
    document.documentElement.lang = lang;
    try { localStorage.setItem("portfolio-lang", lang); } catch (_) {}
    all("[data-t]").forEach((el) => {
      const value = t(el.dataset.t);
      if (el.dataset.t === "heroTitle") {
        const words = value.split(" ");
        const last = document.createElement("em");
        last.textContent = words.pop();
        el.replaceChildren(document.createTextNode(words.join(" ") + " "), last);
      } else el.textContent = value;
    });
    all("[data-lang]").forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.lang === lang)));
    all("[data-cv]").forEach((el) => {
      const file = "Dao_Quang_Dat_CV_" + lang.toUpperCase() + ".pdf";
      el.href = file;
      el.download = file;
    });
    renderCapabilities();
    renderProjects();
    if (activeCase) renderCase(activeCase);
  }

  const menu = $(".menu-toggle");
  function closeMenu() {
    menu.setAttribute("aria-expanded", "false");
    $("#navigation").classList.remove("is-open");
  }
  menu.addEventListener("click", () => {
    const open = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(open));
    $("#navigation").classList.toggle("is-open", open);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menu.focus();
    }
  });
  all("#navigation a").forEach((a) => a.addEventListener("click", closeMenu));
  all("[data-lang]").forEach((button) => button.addEventListener("click", () => setLanguage(button.dataset.lang)));
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#case-"]');
    if (link && !dialog.open) lastTrigger = link;
  });
  $("#close-case").addEventListener("click", closeCase);
  dialog.addEventListener("cancel", (event) => { event.preventDefault(); closeCase(); });
  dialog.addEventListener("click", (event) => { if (event.target === dialog) closeCase(); });
  window.addEventListener("hashchange", syncCase);
  setLanguage(lang);
  syncCase();

  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    all(".cap-card, .project-card, .principle").forEach((el) => observer.observe(el));
  }
})();
