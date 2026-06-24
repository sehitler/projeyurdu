(() => {
  const params = new URLSearchParams(window.location.search);
  const current = location.pathname.split("/").pop() || "index.html";
  if (current === "index.html") return;

  const urlId = params.get("id") || "";
  const isStudentAddMode = current === "talebe-form.html" && params.get("new") === "1";
  const readStudentsForMenu = () => {
    if (window.SPYDataStore?.readStudents) return window.SPYDataStore.readStudents();
    try {
      const parsed = JSON.parse(localStorage.getItem("spy_students") || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };
  const validIds = new Set(readStudentsForMenu().map((student) => String(student?.id || student?.tc || "").trim()).filter(Boolean));
  let savedId = localStorage.getItem("spy_current_student_id") || "";
  if (savedId && validIds.size && !validIds.has(savedId)) {
    localStorage.removeItem("spy_current_student_id");
    savedId = "";
  }
  let id = urlId || savedId;
  if (id && validIds.size && !validIds.has(id)) id = "";

  if (urlId && (!validIds.size || validIds.has(urlId))) localStorage.setItem("spy_current_student_id", urlId);

  const withId = (page) => id ? `${page}?id=${encodeURIComponent(id)}` : page;

  const svgIcon = (name) => {
    const paths = {
      home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>',
      user: '<path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/>',
      takip: '<path d="M4 5h16v14H4z"/><path d="M8 9h8"/><path d="M8 13h5"/><circle cx="17" cy="16" r="2"/><path d="m18.5 17.5 2 2"/>',
      report: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v5h5"/><path d="M10 12h7"/><path d="M10 16h7"/><path d="M10 20h4"/>',
      school: '<path d="M4 19V9l8-4 8 4v10"/><path d="M8 19v-7h8v7"/><path d="M12 5v14"/>',
      chart: '<path d="M4 19h16"/><path d="M7 16V9"/><path d="M12 16V5"/><path d="M17 16v-4"/>',
      flask: '<path d="M9 3h6"/><path d="M10 3v5l-5 9a3 3 0 0 0 2.6 4.5h8.8A3 3 0 0 0 19 17l-5-9V3"/><path d="M8 14h8"/>',
      clipboard: '<path d="M9 4h6"/><path d="M9 4a3 3 0 0 0-3 3v12h12V7a3 3 0 0 0-3-3"/><path d="M9 4a3 3 0 0 1 6 0"/><path d="M9 12h6"/><path d="M9 16h4"/>',
      book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 0-3 3V4Z"/><path d="M5 20a3 3 0 0 1 3-3h11"/><path d="M9 8h6"/>',
      message: '<path d="M21 12a7 7 0 0 1-7 7H8l-5 3 2-5a7 7 0 1 1 16-5Z"/><path d="M8 12h8"/><path d="M8 15h5"/>',
      building: '<path d="M4 21h16"/><path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M9 7h2"/><path d="M13 7h2"/><path d="M9 11h2"/><path d="M13 11h2"/><path d="M10 21v-5h4v5"/>',
      star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.2 6.4 20.2 7.5 14 3 9.6l6.2-.9L12 3Z"/>',
      accounting: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6"/><path d="M9 12h6"/><path d="M9 16h3"/><circle cx="17" cy="16" r="2"/>',
      receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6"/><path d="M9 12h6"/><path d="M9 16h4"/>',
      sibyan: '<path d="M4 20V8l8-5 8 5v12"/><path d="M8 20v-7h8v7"/><path d="M9 10h6"/><path d="M12 7v6"/>',
      settings: '<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M19.4 15a1.8 1.8 0 0 0 .4 2l.1.1-2 3.4-.1-.1a1.8 1.8 0 0 0-2.1-.2 8 8 0 0 1-1.4.8 1.8 1.8 0 0 0-1.2 1.7V23H11v-.3A1.8 1.8 0 0 0 9.8 21a8 8 0 0 1-1.4-.8 1.8 1.8 0 0 0-2.1.2l-.1.1-2-3.4.1-.1a1.8 1.8 0 0 0 .4-2A8.8 8.8 0 0 1 4.5 13a1.8 1.8 0 0 0-1.5-1.7H3V7h.1a1.8 1.8 0 0 0 1.5-1.7 8.8 8.8 0 0 1 .2-2 1.8 1.8 0 0 0-.4-2l-.1-.1 2-3.4.1.1a1.8 1.8 0 0 0 2.1.2 8 8 0 0 1 1.4-.8A1.8 1.8 0 0 0 11 .3V0h2v.3a1.8 1.8 0 0 0 1.2 1.7 8 8 0 0 1 1.4.8 1.8 1.8 0 0 0 2.1-.2l.1-.1 2 3.4-.1.1a1.8 1.8 0 0 0-.4 2 8.8 8.8 0 0 1 .2 2A1.8 1.8 0 0 0 21 11.7h.1V16H21a1.8 1.8 0 0 0-1.6-1Z"/>'
    };
    return `<svg class="menu-svg" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.home}</svg>`;
  };

  const menuGroups = [
    { title: "Genel", items: [
      [svgIcon("chart"), "Dashboard", "dashboard.html"],
      [svgIcon("home"), "Anasayfa", "admin.html"],
      [svgIcon("takip"), "Talebe İsim Listesi", "talebe-form.html"],
      ...(!isStudentAddMode ? [[svgIcon("report"), "Talebe Rapor", "talebe-rapor.html"]] : [])
    ]},
    { title: "Akademik", items: [
      [svgIcon("school"), "E-Okul", "e-okul.html"],
      [svgIcon("flask"), "Test Takip", withId("test.html")],
      [svgIcon("clipboard"), "Deneme Formu", "deneme.html"],
      [svgIcon("book"), "Kitap Okuma", withId("kitap.html")]
    ]},
    { title: "Takip", items: [
      [svgIcon("message"), "Rehberlik", withId("rehberlik.html")],
      [svgIcon("building"), "Yurt Keyfiyet", withId("yurt-notu.html")],
    ]},
    { title: "Yönetim", items: [
      [svgIcon("sibyan"), "Sıbyan Kayıt", "sibyan-kayit.html"],
      [svgIcon("accounting"), "Muhasebe", "muhasebe.html"],
      [svgIcon("receipt"), "Zayiat Bilgisi", "zayiat-bilgisi.html"],
      [svgIcon("settings"), "Moderatör", "yonetim-paneli.html"]
    ]}
  ];

  localStorage.setItem("spy_last_admin_page", location.href);

  const shell = document.createElement("div");
  shell.className = "app-chrome fixed-menu";
  shell.innerHTML = `
    <aside class="side-menu fixed" id="sideMenu">
      <div class="side-menu-title">
        <span>Şehitler Proje Yurdu</span>
      </div>
      ${menuGroups.map((group) => `
        <div class="side-menu-group">${group.title}</div>
        ${group.items.map(([icon, label, href]) => {
          const file = href.split("?")[0];
          const active = current === file ? "active" : "";
          return `<a class="${active}" href="${href}"><span>${icon}</span><b>${label}</b></a>`;
        }).join("")}
      `).join("")}
    </aside>

  `;

  document.body.prepend(shell);
  document.body.classList.add("has-fixed-menu");
  if (isStudentAddMode) document.body.classList.add("student-add-mode");

  const topTabLinks = [
    { keywords: ["muhasebe", "muhasebe"], href: "muhasebe.html" },
    { keywords: ["zayiat bilgisi"], href: "zayiat-bilgisi.html" },
    { keywords: ["moderatör", "moderator"], href: "yonetim-paneli.html" }
  ];

  document.querySelectorAll(".status-tabs .tab").forEach((tab) => {
    const label = (tab.textContent || "").trim().toLocaleLowerCase("tr-TR");
    const match = topTabLinks.find((item) => item.keywords.some((keyword) => label.includes(keyword)));

    if (!match) return;

    tab.disabled = false;
    tab.classList.add("clickable-tab");
    tab.addEventListener("click", () => {
      location.href = match.href;
    });
  });

  document.querySelectorAll("[data-app-back]").forEach((button) => {
    button.addEventListener("click", () => {
      const fallback = button.getAttribute("data-back-fallback") || "admin.html";
      if (window.history.length > 1) {
        window.history.back();
      } else {
        location.href = fallback;
      }
    });
  });

  function getUnifiedHeaderHero() {
    return document.querySelector(
      ".student-top-card, .test-detail-hero, .detail-hero, .form-hero, .exit-hero, .loss-hero"
    );
  }

  function createHomeActions() {
    const actions = document.createElement("div");
    actions.className = "app-home-actions";
    actions.innerHTML = `
      <button class="app-home-button" type="button" aria-label="Anasayfa" title="Anasayfa">
        <svg aria-hidden="true" viewBox="0 0 24 24" class="app-home-icon" focusable="false">
          <path d="M3.5 11.2 12 4l8.5 7.2" />
          <path d="M6.2 10.5v8.2h11.6v-8.2" />
          <path d="M9.8 18.7v-5.3h4.4v5.3" />
        </svg>
      </button>
    `;
    actions.querySelector(".app-home-button")?.addEventListener("click", () => {
      location.href = "admin.html";
    });
    return actions;
  }

  function removeEmptyHeaderWrappers(hero) {
    Array.from(hero.querySelectorAll("div, span")).reverse().forEach((node) => {
      if (node === hero) return;
      if (node.classList.contains("app-header-row")) return;
      if (node.classList.contains("app-header-left")) return;
      if (node.classList.contains("app-header-copy")) return;
      if (node.classList.contains("app-header-title-line")) return;
      if (node.classList.contains("app-home-actions")) return;
      if (node.classList.contains("app-home-icon")) return;
      const hasText = (node.textContent || "").trim().length > 0;
      const hasChildren = node.children.length > 0;
      if (!hasText && !hasChildren) node.remove();
    });
  }

  function installUnifiedTopHeader() {
    if (current === "index.html" || current === "admin.html") return;

    const hero = getUnifiedHeaderHero();
    if (!hero || hero.classList.contains("app-unified-header-ready")) return;

    const backButton = hero.querySelector(".app-back-arrow-button");
    const title = hero.querySelector("h1, .test-form-title");
    if (!backButton || !title) return;

    let actions = hero.querySelector(".app-home-actions");
    if (!actions) actions = createHomeActions();

    const row = document.createElement("div");
    row.className = "app-header-row";

    const left = document.createElement("div");
    left.className = "app-header-left";

    const copy = document.createElement("div");
    copy.className = "app-header-copy";

    const titleLine = document.createElement("div");
    titleLine.className = "app-header-title-line";

    const badges = Array.from(hero.querySelectorAll(".detail-badge, .hero-label")).filter((badge) => !badge.closest(".app-home-actions"));
    const subtitles = Array.from(hero.querySelectorAll("p")).filter((item) => {
      if (item.closest(".app-home-actions")) return false;
      if (item.closest(".dash-capacity")) return false;
      if (item === title || item.contains(title)) return false;
      return true;
    });

    left.appendChild(backButton);
    titleLine.appendChild(title);
    badges.forEach((badge) => titleLine.appendChild(badge));
    copy.appendChild(titleLine);
    subtitles.forEach((subtitle) => copy.appendChild(subtitle));
    left.appendChild(copy);

    row.appendChild(left);
    row.appendChild(actions);
    hero.insertBefore(row, hero.firstChild);

    hero.classList.add("has-app-home-button", "app-unified-header-ready");
    removeEmptyHeaderWrappers(hero);
  }

  installUnifiedTopHeader();

})();

/* v99.9 Ay isteğe bağlıdır; ay boşsa hafta pasif kalır */
(function enableOptionalMonthWeekDependency() {
  if (window.__optionalMonthWeekDependencyEnabled) return;
  window.__optionalMonthWeekDependencyEnabled = true;

  function getPairs() {
    const pairs = [
      ["messageMonth", "messageWeek"],
      ["keyfiyetAddMonthSelect", "keyfiyetAddWeekSelect"],
      ["keyfiyetRemoveMonthSelect", "keyfiyetRemoveWeekSelect"]
    ];

    return pairs
      .map(([monthId, weekId]) => ({
        month: document.getElementById(monthId),
        week: document.getElementById(weekId)
      }))
      .filter((pair) => pair.month && pair.week);
  }

  function ensureEmptyMonthOption(month) {
    if (!month) return;
    month.required = false;
    month.removeAttribute("required");

    const hasEmpty = Array.from(month.options || []).some((option) => option.value === "");
    if (!hasEmpty) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "Ay seçilmedi";
      month.insertBefore(option, month.firstChild);
    }
  }

  function updateWeekState(month, week) {
    const hasMonth = String(month.value || "").trim() !== "";

    week.disabled = !hasMonth;

    if (!hasMonth) {
      week.value = "";
      week.classList.add("week-disabled-until-month");
      week.setAttribute("aria-disabled", "true");
    } else {
      week.classList.remove("week-disabled-until-month");
      week.removeAttribute("aria-disabled");
    }
  }

  function init() {
    getPairs().forEach(({ month, week }) => {
      ensureEmptyMonthOption(month);
      updateWeekState(month, week);

      month.addEventListener("change", () => updateWeekState(month, week));
      month.addEventListener("input", () => updateWeekState(month, week));
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* v1024 ORTAK KLAVYE SİSTEMİ: tüm sayfalarda aynı Tab + ok tuşu mantığı */
(function universalKeyboardBoxNavigationSystem() {
  if (window.__universalKeyboardBoxNavigationSystemEnabled) return;
  window.__universalKeyboardBoxNavigationSystemEnabled = true;

  const fieldSelector = [
    'input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="file"]):not([type="checkbox"]):not([type="radio"])',
    'select',
    'textarea',
    '[contenteditable="true"]'
  ].join(', ');

  const buttonSelector = 'button, .button, .tab, .update-pill, .excel-button, .mini-action, .panel-button, .action-button, .save-button, .clear-button, a.whatsapp-trial-button';
  let lastActiveField = null;
  let updateTimer = null;

  function isVisible(el) {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function isField(el) {
    if (!el || el.disabled) return false;
    if (!el.matches || !el.matches(fieldSelector)) return false;
    if (!isVisible(el)) return false;
    return true;
  }

  function isEditableField(el) {
    if (!isField(el) || el.readOnly) return false;
    const tag = (el.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
  }

  function rectOf(el) {
    return el.getBoundingClientRect();
  }

  function byVisualOrder(a, b) {
    const ar = rectOf(a);
    const br = rectOf(b);
    const topDiff = ar.top - br.top;
    if (Math.abs(topDiff) > 8) return topDiff;
    const leftDiff = ar.left - br.left;
    if (Math.abs(leftDiff) > 2) return leftDiff;
    return 0;
  }

  function fieldsIn(root) {
    return Array.from((root || document).querySelectorAll(fieldSelector)).filter(isField).sort(byVisualOrder);
  }

  function rowFields(current) {
    const row = current && current.closest ? current.closest('tr, .keyboard-row, .trial-row, .test-row, .grade-row, .book-row, .guidance-row') : null;
    if (row) {
      const items = fieldsIn(row);
      if (items.length > 1) return items;
    }

    const table = current && current.closest ? current.closest('table') : null;
    if (table) {
      const cr = rectOf(current);
      const items = fieldsIn(table).filter((item) => Math.abs(rectOf(item).top - cr.top) < Math.max(12, cr.height * 0.7));
      if (items.length > 1) return items.sort(byVisualOrder);
    }

    return fieldsIn(document);
  }

  function tableGrid(current) {
    const table = current && current.closest ? current.closest('table') : null;
    if (!table) return null;

    const rows = Array.from(table.querySelectorAll('tr'))
      .map((row) => fieldsIn(row))
      .filter((items) => items.length);

    if (!rows.length) return null;

    const rowIndex = rows.findIndex((items) => items.includes(current));
    if (rowIndex === -1) return null;

    const colIndex = rows[rowIndex].indexOf(current);
    return { rows, rowIndex, colIndex };
  }

  function applyTabIndexes() {
    fieldsIn(document).forEach((field, index) => {
      field.setAttribute('tabindex', String(index + 1));
      field.dataset.visualTabIndex = String(index + 1);
    });
  }

  function scheduleTabIndexUpdate() {
    window.clearTimeout(updateTimer);
    updateTimer = window.setTimeout(applyTabIndexes, 60);
  }

  function activeFieldFromEvent(event) {
    if (event && isField(event.target)) return event.target;
    if (isField(document.activeElement)) return document.activeElement;
    if (isField(lastActiveField)) return lastActiveField;
    return null;
  }

  function selectText(field) {
    if (!field || typeof field.select !== 'function') return;
    const type = String(field.getAttribute('type') || '').toLowerCase();
    if (!['password', 'date', 'time', 'color', 'month', 'week'].includes(type)) field.select();
  }

  function focusField(next) {
    if (!next) return;
    next.focus({ preventScroll: false });
    lastActiveField = next;
    selectText(next);

    next.classList.add('keyboard-active-field');
    window.clearTimeout(next.__keyboardActiveTimer);
    next.__keyboardActiveTimer = window.setTimeout(() => {
      next.classList.remove('keyboard-active-field');
    }, 650);
  }

  function moveSide(current, step) {
    const items = rowFields(current);
    if (!items.length) return;

    let index = items.indexOf(current);
    if (index === -1) index = step > 0 ? -1 : 0;

    let nextIndex = index + step;
    if (nextIndex >= items.length) nextIndex = 0;
    if (nextIndex < 0) nextIndex = items.length - 1;

    focusField(items[nextIndex]);
  }

  function moveVertical(current, step) {
    const grid = tableGrid(current);
    if (grid) {
      const { rows, rowIndex, colIndex } = grid;
      let nextRowIndex = rowIndex + step;
      if (nextRowIndex >= rows.length) nextRowIndex = 0;
      if (nextRowIndex < 0) nextRowIndex = rows.length - 1;
      const nextRow = rows[nextRowIndex];
      focusField(nextRow[Math.min(colIndex, nextRow.length - 1)]);
      return;
    }

    const all = fieldsIn(document);
    if (!all.length) return;
    const currentRect = rectOf(current);
    const currentCenter = currentRect.left + currentRect.width / 2;
    const candidates = all.filter((item) => item !== current).map((item) => {
      const r = rectOf(item);
      const verticalDistance = step > 0 ? r.top - currentRect.bottom : currentRect.top - r.bottom;
      return {
        item,
        verticalDistance,
        horizontalDistance: Math.abs((r.left + r.width / 2) - currentCenter)
      };
    }).filter((entry) => entry.verticalDistance >= -4);

    candidates.sort((a, b) => {
      if (Math.abs(a.verticalDistance - b.verticalDistance) > 8) return a.verticalDistance - b.verticalDistance;
      return a.horizontalDistance - b.horizontalDistance;
    });

    if (candidates[0]) {
      focusField(candidates[0].item);
      return;
    }

    moveSide(current, step > 0 ? 1 : -1);
  }

  function isLoginPasswordField(el) {
    if (!el) return false;
    const type = String(el.getAttribute('type') || '').toLowerCase();
    if (type !== 'password') return false;
    const form = el.closest('form');
    return !!form && ['adminForm', 'parentForm', 'studentLoginForm'].includes(form.id);
  }

  function submitLoginForm(el) {
    const form = el.closest('form');
    if (!form) return;

    const submitButton = form.querySelector('button[type="submit"], input[type="submit"]');
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.removeAttribute('disabled');
      submitButton.click();
      return;
    }

    if (typeof form.requestSubmit === 'function') {
      form.requestSubmit();
      return;
    }

    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  }

  function flashButton(button) {
    if (!button) return;
    button.classList.remove('button-click-flash');
    void button.offsetWidth;
    button.classList.add('button-click-flash');
    window.clearTimeout(button.__flashTimer);
    button.__flashTimer = window.setTimeout(() => {
      button.classList.remove('button-click-flash');
    }, 240);
  }

  function fieldInsideClickedBox(target) {
    const direct = target.closest && target.closest(fieldSelector);
    if (direct && isField(direct)) return direct;

    const box = target.closest && target.closest('td, th, .form-field, .input-group, .phone-input-wrap, .paired-field, .yurt-score-cell, .guidance-note-cell, .guidance-risk-box, .settings-card label, .login-card label, .student-info-click-row');
    if (!box) return null;

    const field = Array.from(box.querySelectorAll(fieldSelector)).find(isField);
    return field || null;
  }

  window.addEventListener('load', applyTabIndexes);
  document.addEventListener('DOMContentLoaded', applyTabIndexes);

  document.addEventListener('focusin', function(event) {
    if (isField(event.target)) {
      lastActiveField = event.target;
      scheduleTabIndexUpdate();
      selectText(event.target);
    }
  }, true);

  document.addEventListener('mousedown', function(event) {
    const field = fieldInsideClickedBox(event.target);
    if (field) lastActiveField = field;

    const button = event.target.closest && event.target.closest(buttonSelector);
    if (button) flashButton(button);
  }, true);

  document.addEventListener('click', function(event) {
    const field = fieldInsideClickedBox(event.target);
    if (field && field !== document.activeElement) {
      focusField(field);
    }

    const button = event.target.closest && event.target.closest(buttonSelector);
    if (!button) return;

    button.disabled = false;
    button.removeAttribute('disabled');
    flashButton(button);
  }, true);

  window.addEventListener('keydown', function(event) {
    const current = activeFieldFromEvent(event);
    if (!current) return;

    const keyMap = {
      Tab: 'right',
      ArrowRight: 'right',
      ArrowLeft: 'left',
      ArrowDown: 'down',
      ArrowUp: 'up'
    };

    const direction = keyMap[event.key];

    if (direction) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      if (direction === 'right') moveSide(current, 1);
      else if (direction === 'left') moveSide(current, -1);
      else if (direction === 'down') moveVertical(current, 1);
      else if (direction === 'up') moveVertical(current, -1);
      return;
    }

    if (event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey) {
      if (isLoginPasswordField(current)) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        submitLoginForm(current);
        return;
      }

      if (isEditableField(current)) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        moveSide(current, 1);
      }
    }
  }, true);

  const observer = new MutationObserver(scheduleTabIndexUpdate);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['disabled', 'readonly', 'style', 'class']
  });

  applyTabIndexes();
})();

/* GLOBAL: Talebe/Sınıf seçiniz placeholder düzeni */
(function(){
  'use strict';
  function isStudentSelect(sel){
    var id=(sel.id||'').toLowerCase(); var label=((sel.getAttribute('aria-label')||'')+' '+(sel.name||'')).toLowerCase();
    return /student|talebe|ogrenci|öğrenci|examname|bookstudent|guidancestudent|gradestudent|trialstudent|keyfiyetstudent|exitstudent|settingsstudent/.test(id+' '+label);
  }
  function isClassSelect(sel){
    var id=(sel.id||'').toLowerCase(); var label=((sel.getAttribute('aria-label')||'')+' '+(sel.name||'')).toLowerCase();
    return /class|sınıf|sinif|classname|classlevel|trialclass|classfilter/.test(id+' '+label);
  }
  function ensurePlaceholder(sel, text){
    if(!sel || sel.dataset.placeholderFixed==='1') return;
    var first=sel.options && sel.options[0];
    var has=false;
    Array.from(sel.options||[]).forEach(function(o){ if(String(o.textContent||'').trim()===text){ has=true; o.disabled=false; o.value=''; } });
    if(!has){
      var opt=document.createElement('option'); opt.value=''; opt.textContent=text; opt.disabled=false;
      sel.insertBefore(opt, sel.firstChild);
      if(!sel.value || sel.selectedIndex<0){ opt.selected=true; }
    }
    sel.dataset.placeholderFixed='1';
  }
  function run(){
    document.querySelectorAll('select').forEach(function(sel){
      if(isStudentSelect(sel)) ensurePlaceholder(sel,'Talebe Seçiniz');
      else if(isClassSelect(sel)) ensurePlaceholder(sel,'Sınıf Seçiniz');
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
  try{ new MutationObserver(function(){ run(); }).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
})();

/* GLOBAL: Talebe/Sınıf genel görünümdeyken sadece test sayısal kutucukları pasif olsun */
(function(){
  'use strict';

  function clean(v){ return String(v == null ? '' : v).trim(); }
  function isAllValue(v){
    var x = clean(v).toLowerCase();
    return !x || x === 'all' || x === '__all__' || x === 'tum' || x === 'tüm' || x === 'talebe seçiniz' || x === 'sınıf seçiniz';
  }
  function pageName(){ return (location.pathname.split('/').pop() || '').toLowerCase(); }
  function setBoxState(el, disabled, reason){
    if(!el) return;
    el.disabled = !!disabled;
    el.classList.toggle('selection-disabled', !!disabled);
    if(disabled){ el.title = reason || 'Veri girişi için talebe ve sınıf seçiniz.'; }
    else if(el.title === 'Veri girişi için talebe ve sınıf seçiniz.' || el.title === 'Veri girişi için talebe seçiniz.'){
      el.removeAttribute('title');
    }
  }
  function apply(){
    if(pageName() !== 'test.html') return;
    var studentSelect = document.querySelector('#examName');
    var classSelect = document.querySelector('#classLevel');
    var studentOk = studentSelect ? !isAllValue(studentSelect.value) : true;
    var classOk = classSelect ? !isAllValue(classSelect.value) : true;
    var locked = !(studentOk && classOk);
    var reason = 'Veri girişi için önce talebe ve sınıf seçiniz.';

    /* Sayfa, butonlar, ders/konu/alt konu menüleri kilitlenmez.
       Sadece soru/doğru/yanlış sayısal kutucukları pasifleşir. */
    document.querySelectorAll('#testBody input.soru, #testBody input.input-soru, #testBody input.dogru, #testBody input.input-dogru, #testBody input.yanlis, #testBody input.input-yanlis').forEach(function(input){
      setBoxState(input, locked, reason);
    });

    document.body.classList.remove('selection-entry-locked');
    delete document.body.dataset.selectionLocked;
  }

  document.addEventListener('change', function(e){
    if(e.target && e.target.matches('select')) setTimeout(apply, 0);
  }, true);
  document.addEventListener('input', function(){ setTimeout(apply, 0); }, true);
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
  try{ new MutationObserver(function(){ apply(); }).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
})();

/* === GLOBAL DATE PLACEHOLDER / CLEARABLE DATE INPUTS ===
   Tüm tarih alanları ilk açılışta "Tarih Seçiniz" gösterir.
   Takvimden tarih seçilince ISO değer saklanır. Backspace/Delete ile tarih temizlenir.
*/
(function(){
  const PLACEHOLDER = 'Tarih Seçiniz';
  function isDateCandidate(el){
    if(!el || el.tagName !== 'INPUT') return false;
    const type = (el.getAttribute('type') || '').toLowerCase();
    const ph = (el.getAttribute('placeholder') || '').toLowerCase();
    return type === 'date' || el.dataset.dateControl === '1' || /tarih seçiniz|gg\.aa\.yyyy|gg-aa-yyyy/.test(ph) || el.classList.contains('book-date-picker') || el.classList.contains('guidance-date-input') || el.classList.contains('manual-date-input');
  }
  function toText(el){
    try { el.type = 'text'; } catch(e) {}
    el.value = '';
    el.placeholder = PLACEHOLDER;
    el.dataset.dateControl = '1';
    el.setAttribute('autocomplete','off');
    el.setAttribute('inputmode','none');
  }
  function toDate(el){
    try { el.type = 'date'; } catch(e) {}
    el.dataset.dateControl = '1';
    el.setAttribute('autocomplete','off');
    el.setAttribute('inputmode','none');
  }
  function clearDate(el){
    const oldType = el.type;
    toText(el);
    //  kitap tarihi alanlarında ISO veri ayrıca tutuluyor.
    if(el.classList.contains('book-date-picker')){
      el.dataset.iso = '';
      const index = Number(el.dataset.index);
      const field = el.dataset.field;
      try{
        if(typeof window.__bookClearDateField === 'function') window.__bookClearDateField(index, field, el);
      }catch(e){}
    }
    el.dispatchEvent(new Event('input', { bubbles:true }));
    el.dispatchEvent(new Event('change', { bubbles:true }));
  }
  function openPicker(el){
    if(el.disabled) return;
    if(el.classList.contains('book-date-picker')){
      try { el.removeAttribute('readonly'); } catch(e) {}
      toDate(el);
      el.value = el.dataset.iso || '';
    } else {
      if(el.type !== 'date'){
        toDate(el);
        if(!/^\d{4}-\d{2}-\d{2}$/.test(el.value || '')) el.value = '';
      }
    }
    if(el.showPicker){ try{ el.showPicker(); }catch(e){} }
  }
  function refresh(el){
    if(!isDateCandidate(el)) return;
    if(el.dataset.globalDateReady === '1') return;
    el.dataset.globalDateReady = '1';
    el.dataset.dateControl = '1';
    const v = el.value || el.dataset.iso || '';
    if(!v) toText(el);
    else { toDate(el); el.value = v; }
    el.placeholder = PLACEHOLDER;
    el.addEventListener('keydown', function(e){
      if(e.key === 'Backspace' || e.key === 'Delete'){
        e.preventDefault();
        clearDate(el);
        return;
      }
      const allowed = ['Tab','Shift','Control','Alt','Meta','Escape','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
      if(!allowed.includes(e.key)) e.preventDefault();
    }, true);
    el.addEventListener('paste', function(e){ e.preventDefault(); }, true);
    el.addEventListener('click', function(){ openPicker(el); }, true);
    el.addEventListener('focus', function(){ openPicker(el); }, true);
    el.addEventListener('change', function(){
      if(el.value){ toDate(el); }
      else toText(el);
    }, true);
    el.addEventListener('blur', function(){
      if(!el.value && !el.dataset.iso) toText(el);
    }, true);
  }
  function initAll(){ document.querySelectorAll('input').forEach(refresh); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
  try{
    new MutationObserver(initAll).observe(document.documentElement, { childList:true, subtree:true });
  }catch(e){}
})();

/* DATA-DRIVEN RATE COLOR ENGINE */
(function spyDataDrivenRateColors(){
  if (window.__spyDataDrivenRateColorsEnabled) return;
  window.__spyDataDrivenRateColorsEnabled = true;

  const LOW = "spy-rate-low";
  const MID = "spy-rate-mid";
  const HIGH = "spy-rate-high";
  const RATE_CLASSES = [LOW, MID, HIGH];

  function clearRate(el){
    if (!el) return;
    el.classList.remove(...RATE_CLASSES);
  }

  function addRate(el, rateClass){
    if (!el) return;
    clearRate(el);
    el.classList.add(rateClass);
  }

  function classByPercent(value){
    const n = Number(value);
    if (!Number.isFinite(n)) return "";
    if (n <= 33) return LOW;
    if (n <= 66) return MID;
    return HIGH;
  }

  function parseNumber(value){
    if (value == null) return NaN;
    const text = String(value).replace(",", ".").replace(/[^\d.-]/g, "");
    const n = Number(text);
    return Number.isFinite(n) ? n : NaN;
  }

  function widthPercent(el){
    const inline = el.style?.width || "";
    const fromInline = parseNumber(inline);
    if (Number.isFinite(fromInline)) return fromInline;

    const attr = el.getAttribute?.("aria-valuenow") || el.dataset?.value || el.dataset?.percent || "";
    const fromAttr = parseNumber(attr);
    if (Number.isFinite(fromAttr)) return fromAttr;

    const computed = window.getComputedStyle(el);
    const width = parseNumber(computed.width);
    const parentWidth = parseNumber(window.getComputedStyle(el.parentElement || el).width);
    if (Number.isFinite(width) && Number.isFinite(parentWidth) && parentWidth > 0) {
      return Math.round((width / parentWidth) * 100);
    }

    return NaN;
  }

  function cssProgressValue(el){
    const raw = el.style?.getPropertyValue("--progress") || window.getComputedStyle(el).getPropertyValue("--progress");
    return parseNumber(raw);
  }

  function applyPercentBars(){
    const selectors = [
      ".dash-bar i",
      ".mini-row .bar i",
      ".progress span",
      ".progress-fill",
      ".general-progress-fill",
      ".success-progress-fill",
      ".month-bar-progress i",
      ".yurt-inline-progress-track i",
      ".keyfiyet-avg-track i"
    ].join(",");

    document.querySelectorAll(selectors).forEach((el) => {
      const pct = widthPercent(el);
      const cls = classByPercent(pct);
      if (cls) addRate(el, cls);
    });
  }

  function applyCircularProgress(){
    document.querySelectorAll(".month-progress,.summary-circle-progress,.yurt-row-average-progress").forEach((el) => {
      const pct = cssProgressValue(el);
      const cls = classByPercent(pct);
      if (cls) addRate(el, cls);
    });
  }

  function applyTrendColumns(){
    document.querySelectorAll(".trend-grid").forEach((grid) => {
      const bars = [...grid.querySelectorAll(".trend-col i")];
      if (!bars.length) return;

      const values = bars.map((bar) => {
        const inlineHeight = parseNumber(bar.style?.height);
        if (Number.isFinite(inlineHeight)) return inlineHeight;
        const countText = bar.parentElement?.querySelector("b")?.textContent || "";
        const count = parseNumber(countText);
        if (Number.isFinite(count)) return count;
        return parseNumber(window.getComputedStyle(bar).height);
      });

      const numeric = values.filter(Number.isFinite);
      if (!numeric.length) return;

      const min = Math.min(...numeric);
      const max = Math.max(...numeric);

      bars.forEach((bar, index) => {
        const value = values[index];
        if (!Number.isFinite(value)) return;

        let cls = MID;
        if (max === min) cls = HIGH;
        else if (value === min) cls = LOW;
        else if (value === max) cls = HIGH;
        else cls = MID;

        addRate(bar, cls);
      });
    });
  }

  function applyMetricCards(){
    document.querySelectorAll(".metric-card").forEach((card) => {
      const text = card.querySelector(".value")?.textContent || "";
      if (!/%/.test(text)) return;
      const pct = parseNumber(text);
      const cls = classByPercent(pct);
      if (cls) addRate(card, cls);
    });
  }

  function applyAllRateColors(){
    applyPercentBars();
    applyCircularProgress();
    applyTrendColumns();
    applyMetricCards();
  }

  const schedule = (() => {
    let timer = 0;
    return () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(applyAllRateColors, 40);
    };
  })();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyAllRateColors);
  } else {
    applyAllRateColors();
  }

  window.addEventListener("load", applyAllRateColors);

  const observer = new MutationObserver(schedule);
  observer.observe(document.documentElement, {
    childList:true,
    subtree:true,
    attributes:true,
    attributeFilter:["style","class","aria-valuenow","data-value","data-percent"]
  });

  window.SPYApplyRateColors = applyAllRateColors;
})();

/* PROGRESS WIDTH CLAMP - çubuklar sayfadan/karttan taşmasın */
(function spyClampProgressWidths(){
  if (window.__spyClampProgressWidthsEnabled) return;
  window.__spyClampProgressWidthsEnabled = true;

  function clampWidth(el){
    if (!el || !el.style) return;
    const width = el.style.width || "";
    if (!width.includes("%")) return;
    const n = Number(width.replace(/[^\d.-]/g,""));
    if (!Number.isFinite(n)) return;
    el.style.width = `${Math.max(0, Math.min(100, n))}%`;
  }

  function apply(){
    document.querySelectorAll([
      ".dash-bar i",
      ".mini-row .bar i",
      ".progress span",
      ".progress-fill",
      ".general-progress-fill",
      ".success-progress-fill",
      ".month-bar-progress i",
      ".yurt-inline-progress-track i",
      ".keyfiyet-avg-track i"
    ].join(",")).forEach(clampWidth);

    document.querySelectorAll(".trend-col i").forEach((bar) => {
      const h = Number(String(bar.style.height || "").replace(/[^\d.-]/g,""));
      if (Number.isFinite(h)) bar.style.height = `${Math.max(6, Math.min(104, h))}px`;
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  else apply();

  window.addEventListener("load", apply);
  new MutationObserver(() => setTimeout(apply, 30)).observe(document.documentElement, {
    childList:true,
    subtree:true,
    attributes:true,
    attributeFilter:["style"]
  });
})();

/* FINAL RATE COLOR CLEANUP - kart yazıları boyanmasın, sadece dolgu/veri renklensin */
(function spyFinalRateCleanup(){
  if (window.__spyFinalRateCleanupEnabled) return;
  window.__spyFinalRateCleanupEnabled = true;

  function cleanMetricTextBackgrounds(){
    document.querySelectorAll(".metric-card.spy-rate-low,.metric-card.spy-rate-mid,.metric-card.spy-rate-high").forEach((card) => {
      card.querySelectorAll(":scope > span,.label,.sub").forEach((el) => {
        el.style.background = "transparent";
        el.style.boxShadow = "none";
      });
    });
  }

  function zeroWidthFix(){
    document.querySelectorAll([
      ".dash-bar i",
      ".mini-row .bar i",
      ".progress span",
      ".progress-fill",
      ".general-progress-fill",
      ".success-progress-fill",
      ".month-bar-progress i",
      ".yurt-inline-progress-track i",
      ".keyfiyet-avg-track i"
    ].join(",")).forEach((el) => {
      const width = String(el.style.width || "").trim();
      const n = Number(width.replace(/[^\d.-]/g,""));
      if (Number.isFinite(n)) {
        const fixed = Math.max(0, Math.min(100, n));
        el.style.width = `${fixed}%`;
        if (fixed <= 0) {
          el.style.minWidth = "0";
          el.style.boxShadow = "none";
        }
      }
    });
  }

  function apply(){
    cleanMetricTextBackgrounds();
    zeroWidthFix();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  else apply();

  window.addEventListener("load", apply);
  new MutationObserver(() => setTimeout(apply, 30)).observe(document.documentElement, {
    childList:true,
    subtree:true,
    attributes:true,
    attributeFilter:["class","style"]
  });
})();

/* ABSOLUTE FINAL PROGRESS JS - metric kartları bar gibi boyama */
(function spyAbsoluteFinalProgress(){
  if (window.__spyAbsoluteFinalProgressEnabled) return;
  window.__spyAbsoluteFinalProgressEnabled = true;

  const RATE_CLASSES = ["spy-rate-low","spy-rate-mid","spy-rate-high"];

  function parseNumber(value){
    const n = Number(String(value || "").replace(",", ".").replace(/[^\d.-]/g, ""));
    return Number.isFinite(n) ? n : NaN;
  }

  function rateClassByPercent(value){
    const n = Number(value);
    if (!Number.isFinite(n)) return "";
    if (n <= 33) return "spy-rate-low";
    if (n <= 66) return "spy-rate-mid";
    return "spy-rate-high";
  }

  function setRate(el, cls){
    if (!el || !cls) return;
    el.classList.remove(...RATE_CLASSES);
    el.classList.add(cls);
  }

  function clampFill(el){
    if (!el || !el.style) return;
    const width = el.style.width || "";
    if (!width.includes("%")) return;
    const raw = parseNumber(width);
    if (!Number.isFinite(raw)) return;
    const pct = Math.max(0, Math.min(100, raw));
    el.style.width = `${pct}%`;
    setRate(el, rateClassByPercent(pct));

    if (pct <= 0) {
      el.style.minWidth = "0";
      el.style.boxShadow = "none";
      el.style.background = "transparent";
    }
  }

  function fixMetricCards(){
    document.querySelectorAll(".metric-card").forEach((card) => {
      const valueEl = card.querySelector(".value");
      const valueText = valueEl?.textContent || "";
      const hasPercent = valueText.includes("%");
      card.classList.remove(...RATE_CLASSES);

      card.querySelectorAll(":scope > span,.label,.sub").forEach((el) => {
        el.classList.remove(...RATE_CLASSES);
        el.style.background = "transparent";
        el.style.backgroundImage = "none";
        el.style.boxShadow = "none";
      });

      if (hasPercent && valueEl) {
        valueEl.classList.remove(...RATE_CLASSES);
        setRate(valueEl, rateClassByPercent(parseNumber(valueText)));
      }
    });
  }

  function fixAllBars(){
    document.querySelectorAll([
      ".dash-bar > i",
      ".mini-row .bar > i",
      ".progress > span",
      ".progress-fill",
      ".general-progress-fill",
      ".success-progress-fill",
      ".month-bar-progress > i",
      ".yurt-inline-progress-track > i",
      ".keyfiyet-avg-track > i"
    ].join(",")).forEach(clampFill);
  }

  function fixTrendBars(){
    document.querySelectorAll(".trend-grid").forEach((grid) => {
      const bars = [...grid.querySelectorAll(".trend-col i")];
      if (!bars.length) return;

      const values = bars.map((bar) => {
        const countText = bar.parentElement?.querySelector("b")?.textContent || "";
        const count = parseNumber(countText);
        if (Number.isFinite(count)) return count;
        return parseNumber(bar.style.height);
      });

      const numeric = values.filter(Number.isFinite);
      if (!numeric.length) return;

      const min = Math.min(...numeric);
      const max = Math.max(...numeric);

      bars.forEach((bar, index) => {
        const value = values[index];
        if (!Number.isFinite(value)) return;

        let cls = "spy-rate-mid";
        if (max === min) cls = value <= 0 ? "spy-rate-low" : "spy-rate-high";
        else if (value === max) cls = "spy-rate-high";
        else if (value === min) cls = "spy-rate-low";

        setRate(bar, cls);

        const h = parseNumber(bar.style.height);
        if (Number.isFinite(h)) {
          bar.style.height = `${Math.max(5, Math.min(104, h))}px`;
        }
      });
    });
  }

  function apply(){
    fixMetricCards();
    fixAllBars();
    fixTrendBars();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  else apply();

  window.addEventListener("load", apply);
  window.SPYFinalProgressFix = apply;

  new MutationObserver(() => setTimeout(apply, 40)).observe(document.documentElement, {
    childList:true,
    subtree:true,
    attributes:true,
    attributeFilter:["class","style"]
  });
})();
