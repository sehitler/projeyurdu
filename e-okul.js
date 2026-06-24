if (sessionStorage.getItem("adminLoggedIn") !== "true") {
  window.location.href = "index.html";
}

const STUDENT_KEY = "spy_students";
const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(window.location.search);
let studentId = params.get("id") || "";

const courseLibrary = {
  "5": [
    ["Türkçe",6],["Matematik",5],["Fen Bilimleri",4],["Sosyal Bilgiler",3],["Din Kültürü Ve Ahlak Bilgisi",2],["Yabancı Dil",3],
    ["Görsel Sanatlar",1],["Müzik",1],["Beden Eğitimi Ve Spor",2],["Bilişim Teknolojileri Ve Yazılım",2],["Rehberlik Ve Yönlendirme",1],
    ["Kur'an-I Kerim",2],["Peygamberimizin Hayatı",2],["Temel Dini Bilgiler",2],["Okuma Becerileri",2],["Yazarlık Ve Yazma Becerileri",2],
    ["Yaşayan Diller Ve Lehçeler",2],["Yabancı Dil Seçmeli",2],["Bilim Uygulamaları",2],["Matematik Uygulamaları",2],
    ["Çevre Eğitimi Ve İklim Değişikliği",2],["Halk Kültürü",2],["Drama",2],["Zeka Oyunları",2],
    ["Spor Ve Fiziki Etkinlikler",2],["Görsel Sanatlar Uygulamaları",2],["Müzik Uygulamaları",2],["Oyun Ve Oyun Etkinlikleri",2],
    ["Masal Ve Destanlarımız",2],["Geleneksel Sanatlar",2],["Halk Oyunları",2],["Dijital Sanatlar",2],
    ["Medya Okuryazarlığı",2],["Hukuk Ve Adalet",2],["Düşünme Eğitimi",2],["Kültür Ve Medeniyetimize Yön Verenler",2]
  ],
  "6": [
    ["Türkçe",6],["Matematik",5],["Fen Bilimleri",4],["Sosyal Bilgiler",3],["Din Kültürü Ve Ahlak Bilgisi",2],["Yabancı Dil",3],
    ["Görsel Sanatlar",1],["Müzik",1],["Beden Eğitimi Ve Spor",2],["Bilişim Teknolojileri Ve Yazılım",2],["Rehberlik Ve Yönlendirme",1],
    ["Kur'an-I Kerim",2],["Peygamberimizin Hayatı",2],["Temel Dini Bilgiler",2],["Okuma Becerileri",2],["Yazarlık Ve Yazma Becerileri",2],
    ["Yaşayan Diller Ve Lehçeler",2],["Yabancı Dil Seçmeli",2],["Bilim Uygulamaları",2],["Matematik Uygulamaları",2],
    ["Çevre Eğitimi Ve İklim Değişikliği",2],["Halk Kültürü",2],["Drama",2],["Zeka Oyunları",2],
    ["Spor Ve Fiziki Etkinlikler",2],["Görsel Sanatlar Uygulamaları",2],["Müzik Uygulamaları",2],["Oyun Ve Oyun Etkinlikleri",2],
    ["Masal Ve Destanlarımız",2],["Geleneksel Sanatlar",2],["Halk Oyunları",2],["Dijital Sanatlar",2],
    ["Medya Okuryazarlığı",2],["Hukuk Ve Adalet",2],["Düşünme Eğitimi",2],["Kültür Ve Medeniyetimize Yön Verenler",2]
  ],
  "7": [
    ["Türkçe",5],["Matematik",5],["Fen Bilimleri",4],["Sosyal Bilgiler",3],["Din Kültürü Ve Ahlak Bilgisi",2],["Yabancı Dil",3],
    ["Görsel Sanatlar",1],["Müzik",1],["Beden Eğitimi Ve Spor",2],["Teknoloji Ve Tasarım",2],["Rehberlik Ve Yönlendirme",1],
    ["Kur'an-I Kerim",2],["Peygamberimizin Hayatı",2],["Temel Dini Bilgiler",2],["Okuma Becerileri",2],["Yazarlık Ve Yazma Becerileri",2],
    ["Yaşayan Diller Ve Lehçeler",2],["Yabancı Dil Seçmeli",2],["Bilim Uygulamaları",2],["Matematik Uygulamaları",2],
    ["Çevre Eğitimi Ve İklim Değişikliği",2],["Halk Kültürü",2],["Drama",2],["Zeka Oyunları",2],
    ["Spor Ve Fiziki Etkinlikler",2],["Görsel Sanatlar Uygulamaları",2],["Müzik Uygulamaları",2],["Oyun Ve Oyun Etkinlikleri",2],
    ["Masal Ve Destanlarımız",2],["Geleneksel Sanatlar",2],["Halk Oyunları",2],["Dijital Sanatlar",2],
    ["Medya Okuryazarlığı",2],["Hukuk Ve Adalet",2],["Düşünme Eğitimi",2],["Kültür Ve Medeniyetimize Yön Verenler",2]
  ],
  "8": [
    ["Türkçe",5],["Matematik",5],["Fen Bilimleri",4],["T.C. İnkılap Tarihi Ve Atatürkçülük",2],["Din Kültürü Ve Ahlak Bilgisi",2],["Yabancı Dil",3],
    ["Görsel Sanatlar",1],["Müzik",1],["Beden Eğitimi Ve Spor",2],["Teknoloji Ve Tasarım",2],["Rehberlik Ve Yönlendirme",1],
    ["Kur'an-I Kerim",2],["Peygamberimizin Hayatı",2],["Temel Dini Bilgiler",2],["Okuma Becerileri",2],["Yazarlık Ve Yazma Becerileri",2],
    ["Yaşayan Diller Ve Lehçeler",2],["Yabancı Dil Seçmeli",2],["Bilim Uygulamaları",2],["Matematik Uygulamaları",2],
    ["Çevre Eğitimi Ve İklim Değişikliği",2],["Halk Kültürü",2],["Drama",2],["Zeka Oyunları",2],
    ["Spor Ve Fiziki Etkinlikler",2],["Görsel Sanatlar Uygulamaları",2],["Müzik Uygulamaları",2],["Oyun Ve Oyun Etkinlikleri",2],
    ["Masal Ve Destanlarımız",2],["Geleneksel Sanatlar",2],["Halk Oyunları",2],["Dijital Sanatlar",2],
    ["Medya Okuryazarlığı",2],["Hukuk Ve Adalet",2],["Düşünme Eğitimi",2],["Kültür Ve Medeniyetimize Yön Verenler",2]
  ]
};

let students = [];
let student = null;
let currentTerm = 1;

function loadState() {
  students = window.SPYDataStore?.readStudents ? window.SPYDataStore.readStudents() : (() => {
    try { return JSON.parse(localStorage.getItem(STUDENT_KEY)) || []; }
    catch { return []; }
  })();

  student = studentId ? (students.find((item) => item.id === studentId) || null) : null;

  if (student) {
    localStorage.setItem("spy_current_student_id", student.id);
    if (!student.grades) student.grades = { term1: [], term2: [] };
    if (!Array.isArray(student.grades.term1)) student.grades.term1 = [];
    if (!Array.isArray(student.grades.term2)) student.grades.term2 = [];
  }
}

function showNoStudentPlaceholder() {
  $("#studentTitle").textContent = "Talebe Okul Not Bilgileri";
  $("#studentSubTitle").textContent = "Talebe seçilmedi";

  const card = document.querySelector(".eokul-card");
  card.innerHTML = `
    <nav class="tabs compact-tabs status-tabs">
      <button class="tab" type="button" disabled>Talebe Bilgisi</button>
      <button class="tab active" type="button" disabled>E-Okul</button>
      <button class="tab" type="button" disabled>Test</button>
      <button class="tab" type="button" disabled>Deneme</button>
      <button class="tab" type="button" disabled>Kitap</button>
      <button class="tab" type="button" disabled>Rehberlik</button>
      <button class="tab" type="button" disabled>Yurt Notu</button>
      <button class="tab" type="button" disabled></button>
    </nav>
    <div class="placeholder-card">
      <div class="empty-symbols">📘 📌</div>
      <h2>Talebe Yüklü Değil</h2><p>Lütfen Talebe Ekleyin</p>
    </div>
  `;
}

function saveState() {
  students.forEach(syncStudentCalculatedFields);

  if (window.SPYDataStore?.safeSetStudents) {
    students = window.SPYDataStore.safeSetStudents(students);
    return;
  }
  localStorage.setItem(STUDENT_KEY, JSON.stringify(students));
}

function gradeLevelFromClass(className = "") {
  const match = String(className).match(/[5-8]/);
  return match ? match[0] : "5";
}

function courseListForStudent() {
  const level = gradeLevelFromClass(student?.className);
  return courseLibrary[level] || courseLibrary["5"];
}

function fillCourseOptions() {
  const datalist = $("#courseOptions");
  if (!datalist) return;

  datalist.innerHTML = "";
  const seen = new Set();

  courseListForStudent().forEach(([name]) => {
    if (seen.has(name)) return;
    seen.add(name);
    const option = document.createElement("option");
    option.value = name;
    datalist.appendChild(option);
  });
}

function toNumber(value) {
  const number = Number(String(value).replace(",", "."));
  if (!Number.isFinite(number)) return 0;
  if (number < 0) return 0;
  if (number > 100) return 100;
  return number;
}

function formatNumber(number) {
  const value = Number(number || 0);
  if (!Number.isFinite(value)) return "0,0";
  return value.toFixed(1).replace(".", ",");
}

function hasAnyScore(row = {}) {
  return scoreValues(row).length > 0;
}

function scoreValues(row = {}) {
  const pairs = [
    ["exam1", "s1"],
    ["exam2", "s2"],
    ["activity1", "e1"],
    ["activity2", "e2"],
    ["activity3", "e3"],
    ["project1", "p1"],
    ["project2", "p2"]
  ];

  return pairs
    .map(([primary, legacy]) => {
      const primaryValue = String(row[primary] ?? "").trim();
      const legacyValue = String(row[legacy] ?? "").trim();
      return primaryValue !== "" ? primaryValue : legacyValue;
    })
    .filter((value) => value !== "")
    .map(toNumber)
    .filter((value) => Number.isFinite(value) && value > 0);
}

function courseAverage(row) {
  const values = scoreValues(row);
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function weightedTermAverage(rows = []) {
  const filledRows = rows.filter((row) => rowCourseName(row) && hasAnyScore(row) && rowLessonHour(row) > 0);
  const totalWeight = filledRows.reduce((sum, row) => sum + rowLessonHour(row), 0);

  if (filledRows.length === 0 || totalWeight === 0) return 0;

  const weightedTotal = filledRows.reduce((sum, row) => {
    return sum + (courseAverage(row) * rowLessonHour(row));
  }, 0);

  return weightedTotal / totalWeight;
}

function yearAverage(term1Rows, term2Rows) {
  const term1HasScores = term1Rows.some(hasAnyScore);
  const term2HasScores = term2Rows.some(hasAnyScore);

  if (!term1HasScores || !term2HasScores) return 0;

  const term1 = weightedTermAverage(term1Rows);
  const term2 = weightedTermAverage(term2Rows);

  if (term1 === 0 || term2 === 0) return 0;

  return (term1 + term2) / 2;
}

function weakLimitForCourse(courseName = "") {
  const normalized = normalizedCourseName(courseName);
  // Türkçe 70 altı zayıf; diğer dersler 45 altı zayıf.
  return normalized === "türkçe" ? 70 : 45;
}

function isWeakCourseRow(row = {}) {
  const courseName = rowCourseName(row);
  if (!courseName || !hasAnyScore(row)) return false;
  return courseAverage(row) < weakLimitForCourse(courseName);
}

function weakCourseCount(term1Rows = [], term2Rows = []) {
  // Zayıf hesabı yazılıya göre değil, dersin toplam ortalamasına göre yapılır.
  return [...term1Rows, ...term2Rows].filter(isWeakCourseRow).length;
}

function certificateBaseAverage(term1Rows = [], term2Rows = []) {
  const term1HasScores = term1Rows.some(hasAnyScore);
  const term2HasScores = term2Rows.some(hasAnyScore);
  const term1 = weightedTermAverage(term1Rows);
  const term2 = weightedTermAverage(term2Rows);

  if (term1HasScores && term2HasScores && term1 > 0 && term2 > 0) return (term1 + term2) / 2;
  if (term1HasScores && term1 > 0) return term1;
  if (term2HasScores && term2 > 0) return term2;
  return 0;
}

function weakLimitForCourse(courseName = "") {
  const normalized = normalizedCourseName(courseName);
  return normalized === "türkçe" ? 70 : 45;
}

function isWeakCourseRow(row) {
  if (!row || !row.courseName || !hasAnyScore(row)) return false;
  return courseAverage(row) < weakLimitForCourse(row.courseName);
}

function weakCourseCount(term1Rows = [], term2Rows = []) {
  return [...term1Rows, ...term2Rows].filter((row) => {
    return row.courseName && hasAnyScore(row) && courseAverage(row) < 70;
  }).length;
}

function certificateBaseAverage(term1Rows = [], term2Rows = []) {
  const term1HasScores = term1Rows.some(hasAnyScore);
  const term2HasScores = term2Rows.some(hasAnyScore);
  const term1 = weightedTermAverage(term1Rows);
  const term2 = weightedTermAverage(term2Rows);

  if (term1HasScores && term2HasScores && term1 > 0 && term2 > 0) return (term1 + term2) / 2;
  if (term1HasScores && term1 > 0) return term1;
  if (term2HasScores && term2 > 0) return term2;
  return 0;
}

function certificateText(term1Rows = [], term2Rows = []) {
  const hasScores = term1Rows.some(hasAnyScore) || term2Rows.some(hasAnyScore);

  // Hiç gerçek not yoksa belge durumu kesinlikle boş kalır.
  if (!hasScores) return "";

  const weakCount = weakCourseCount(term1Rows, term2Rows);
  if (weakCount > 0) return `${weakCount} Zayıf`;

  const average = certificateBaseAverage(term1Rows, term2Rows);
  if (average >= 85) return "Takdir";
  if (average >= 70) return "Teşekkür";

  return "Zayıfsız";
}

function statusBadge(row, avg, isWeakTurkish) {
  if (!hasAnyScore(row)) return "";
  if (isWeakTurkish) {
    return `<span class="status-badge status-weak">✖ Zayıf</span>`;
  }
  return `<span class="status-badge status-good">✓ İyi</span>`;
}

function certificateClass(text) {
  if (!text) return "certificate-empty";
  if (text.includes("Takdir")) return "certificate-green";
  if (text.includes("Teşekkür")) return "certificate-blue";
  if (text.includes("Zayıf") && !text.includes("Zayıfsız")) return "certificate-red";
  if (text.includes("Zayıfsız")) return "certificate-orange";
  return "certificate-orange";
}

function certificateIcon(text) {
  if (!text) return "";
  if (text.includes("Takdir")) return "🏆";
  if (text.includes("Teşekkür")) return "🔵";
  if (text.includes("Zayıf") && !text.includes("Zayıfsız")) return "⚠";
  if (text.includes("Zayıfsız")) return "🟠";
  return "🟠";
}

function certificateDisplayHtml(text) {
  if (!text) return "";
  const icon = certificateIcon(text);
  return `<span class="${certificateClass(text)}">${icon ? `${icon} ` : ""}${text}</span>`;
}

function syncStudentCalculatedFields(item) {
  if (!item) return item;

  ensureStudentGrades(item);

  item.firstTerm = weightedTermAverage(item.grades.term1 || []);
  item.secondTerm = weightedTermAverage(item.grades.term2 || []);
  item.yearAverage = yearAverage(item.grades.term1 || [], item.grades.term2 || []);
  item.certificate = certificateText(item.grades.term1 || [], item.grades.term2 || []);

  return item;
}

function makeEmptyRow() {
  return {
    id: globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : String(Date.now() + Math.random()),
    courseName: "",
    lessonHour: "",
    exam1: "",
    exam2: "",
    activity1: "",
    activity2: "",
    activity3: "",
    project1: "",
    project2: ""
  };
}

function inputCell(row, key, period) {
  const value = row[key] ?? "";

  if (key === "courseName") {
    return `<input class="grade-input course-name-input" list="courseOptions" data-period="${period}" data-id="${row.id}" data-key="${key}" type="text" value="${value}" placeholder="Ders seçiniz" autocomplete="off" />`;
  }

  const mode = key === "lessonHour" ? "numeric" : "decimal";
  return `<input class="grade-input numeric-grade-input" inputmode="${mode}" data-period="${period}" data-id="${row.id}" data-key="${key}" type="text" value="${value}" autocomplete="off" />`;
}

function rowByInput(input) {
  const rows = Number(input.dataset.period) === 1 ? student.grades.term1 : student.grades.term2;
  return rows.find((item) => item.id === input.dataset.id);
}

function applyCourseDefaults(row) {
  const courseName = (row.courseName || "").trim().toLocaleLowerCase("tr-TR");
  const found = courseListForStudent().find(([name]) => name.toLocaleLowerCase("tr-TR") === courseName);

  if (!found) return;

  const [, hour] = found;
  if (!row.lessonHour) row.lessonHour = String(hour);
}

function normalizedCourseName(name = "") {
  return String(name).trim().toLocaleLowerCase("tr-TR");
}

function rowCourseName(row = {}) {
  return row.courseName || row.course || row.lessonName || row.name || "";
}

function rowLessonHour(row = {}) {
  return Math.max(1, Number(String(row.lessonHour ?? row.hours ?? "").replace(",", ".")) || 1);
}

function isDuplicateCourse(row, period) {
  const name = normalizedCourseName(row.courseName);
  if (!name) return false;

  const rows = period === 1 ? student.grades.term1 : student.grades.term2;
  return rows.some((item) => item.id !== row.id && normalizedCourseName(item.courseName) === name);
}

function updateGradeRowVisual(row, period) {
  const avg = courseAverage(row);
  const avgCell = document.querySelector(`[data-avg-id="${row.id}"]`);
  const statusCell = document.querySelector(`[data-status-id="${row.id}"]`);
  const isWeakTurkish = isWeakCourseRow(row);

  if (avgCell) {
    avgCell.textContent = formatNumber(avg);
    avgCell.classList.toggle("avg-weak", isWeakCourseRow(row));
    avgCell.classList.toggle("avg-good", hasAnyScore(row) && !isWeakCourseRow(row));
  }

  if (statusCell) {
    statusCell.innerHTML = statusBadge(row, avg, isWeakTurkish);
  }

  renderSummary();
  renderBestGradeStudentBox();
}

function renderRows(period, rows) {
  const tbody = period === 1 ? $("#term1Body") : $("#term2Body");
  tbody.innerHTML = "";

  if (rows.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td colspan="13" class="empty-table-row">
        <div class="empty-grade-actions compact-empty-state eokul-empty-state">
          <div class="eokul-empty-icon">📘</div>
          <p>Henüz ders satırı yok.</p>
          <small>Başlamak için “Dersleri Getir” ile standart dersleri ekleyebilir veya “+ Ekle” ile tek ders oluşturabilirsiniz.</small>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
    return;
  }

  rows.forEach((row, index) => {
    const avg = courseAverage(row);
    const isWeakTurkish = isWeakCourseRow(row);

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="action-cell compact-action-cell">
        <button class="tiny-add action-icon-button" type="button" data-add-row="${period}" title="Satır ekle" aria-label="Satır ekle">Ekle</button>
        <button class="tiny-delete action-icon-button" type="button" data-delete-row="${period}" data-id="${row.id}" title="Satırı sil" aria-label="Satırı sil">Sil</button>
      </td>
      <td>${index + 1}</td>
      <td>${inputCell(row, "courseName", period)}</td>
      <td>${inputCell(row, "lessonHour", period)}</td>
      <td>${inputCell(row, "exam1", period)}</td>
      <td>${inputCell(row, "exam2", period)}</td>
      <td>${inputCell(row, "activity1", period)}</td>
      <td>${inputCell(row, "activity2", period)}</td>
      <td>${inputCell(row, "activity3", period)}</td>
      <td>${inputCell(row, "project1", period)}</td>
      <td>${inputCell(row, "project2", period)}</td>
      <td class="avg-cell ${hasAnyScore(row) ? (isWeakCourseRow(row) ? "avg-weak" : "avg-good") : ""}" data-avg-id="${row.id}">${formatNumber(avg)}</td>
      <td data-status-id="${row.id}">${statusBadge(row, avg, isWeakTurkish)}</td>
    `;
    tbody.appendChild(tr);
  });
}

function ensureStudentGrades(item) {
  if (!item.grades) item.grades = { term1: [], term2: [] };
  if (!Array.isArray(item.grades.term1)) item.grades.term1 = [];
  if (!Array.isArray(item.grades.term2)) item.grades.term2 = [];
}

function studentYearAverage(item) {
  ensureStudentGrades(item);
  return yearAverage(item.grades.term1 || [], item.grades.term2 || []);
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[ch]));
}

function shortLabel(value = "", max = 18) {
  const text = String(value || "-").trim() || "-";
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function miniStatHtml(icon, label, value, title = "") {
  const safeTitle = escapeHtml(title || value || label);
  return `<span class="mini-stat-icon" title="${escapeHtml(label)}">${icon}</span><span class="mini-stat-copy"><em>${escapeHtml(label)}</em><strong title="${safeTitle}">${escapeHtml(value || "-")}</strong></span>`;
}

function bestGradeStudentInfo() {
  const candidates = students
    .map((item) => ({ item, score: studentYearAverage(item) }))
    .filter((entry) => entry.score > 0);

  if (candidates.length === 0) return miniStatHtml("🏆", "En yüksek öğrenci", "-");

  const best = candidates.reduce((top, entry) => entry.score > top.score ? entry : top, candidates[0]);
  const name = best.item.name || best.item.fullName || "Talebe";
  const value = `${shortLabel(name, 13)} ${formatNumber(best.score)}`;
  return miniStatHtml("🏆", "En yüksek öğrenci", value, `${name} • ${formatNumber(best.score)}`);
}

function lowestGradeStudentInfo() {
  const candidates = students
    .map((item) => ({ item, score: studentYearAverage(item) }))
    .filter((entry) => entry.score > 0);

  if (candidates.length === 0) return miniStatHtml("📉", "En düşük öğrenci", "-");

  const lowest = candidates.reduce((bottom, entry) => entry.score < bottom.score ? entry : bottom, candidates[0]);
  const name = lowest.item.name || lowest.item.fullName || "Talebe";
  const value = `${shortLabel(name, 13)} ${formatNumber(lowest.score)}`;
  return miniStatHtml("📉", "En düşük öğrenci", value, `${name} • ${formatNumber(lowest.score)}`);
}

function currentCourseStats() {
  if (!student) return { best: null, lowest: null };
  ensureStudentGrades(student);
  const rows = currentTerm === 2 ? student.grades.term2 : student.grades.term1;
  const candidates = (rows || [])
    .filter((row) => row.courseName && hasAnyScore(row))
    .map((row) => ({ row, score: courseAverage(row) }))
    .filter((entry) => entry.score > 0);

  if (candidates.length === 0) return { best: null, lowest: null };

  return {
    best: candidates.reduce((top, entry) => entry.score > top.score ? entry : top, candidates[0]),
    lowest: candidates.reduce((bottom, entry) => entry.score < bottom.score ? entry : bottom, candidates[0])
  };
}

function bestCourseInfo() {
  const stats = currentCourseStats();
  if (!stats.best) return miniStatHtml("📘", "En yüksek ders", "-");
  const name = stats.best.row.courseName || "Ders";
  const value = `${shortLabel(name, 13)} ${formatNumber(stats.best.score)}`;
  return miniStatHtml("📘", "En yüksek ders", value, `${name} • ${formatNumber(stats.best.score)}`);
}

function lowestCourseInfo() {
  const stats = currentCourseStats();
  if (!stats.lowest) return miniStatHtml("📕", "En düşük ders", "-");
  const name = stats.lowest.row.courseName || "Ders";
  const value = `${shortLabel(name, 13)} ${formatNumber(stats.lowest.score)}`;
  return miniStatHtml("📕", "En düşük ders", value, `${name} • ${formatNumber(stats.lowest.score)}`);
}

function renderBestGradeStudentBox() {
  const bestBox = $("#bestGradeStudentBox");
  const lowestBox = $("#lowestGradeStudentBox");
  const bestCourseBox = $("#bestCourseBox");
  const lowestCourseBox = $("#lowestCourseBox");
  if (bestBox) bestBox.innerHTML = bestGradeStudentInfo();
  if (lowestBox) lowestBox.innerHTML = lowestGradeStudentInfo();
  if (bestCourseBox) bestCourseBox.innerHTML = bestCourseInfo();
  if (lowestCourseBox) lowestCourseBox.innerHTML = lowestCourseInfo();
}

function renderAllStudentsGradeAverages() {
  const term1Body = $("#term1Body");
  const term2Body = $("#term2Body");
  if (!term1Body || !term2Body) return;

  term1Body.innerHTML = "";
  term2Body.innerHTML = "";

  if (students.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="13" class="empty-table-row">Kayıtlı talebe bulunmamaktadır.</td>`;
    term1Body.appendChild(tr);
    return;
  }

  students.forEach((item, index) => {
    ensureStudentGrades(item);
    const term1 = weightedTermAverage(item.grades.term1);
    const term2 = weightedTermAverage(item.grades.term2);
    const year = yearAverage(item.grades.term1, item.grades.term2);

    const tr = document.createElement("tr");
    tr.className = "all-grade-row";
    tr.innerHTML = `
      <td class="all-grade-symbol">👨‍🎓</td>
      <td>${index + 1}</td>
      <td><strong>${item.name || "İsimsiz Talebe"}</strong><small>${item.className || "-"} · ${item.mentor || "-"}</small></td>
      <td colspan="2"><span class="all-grade-chip">① 1. Dönem</span></td>
      <td colspan="2"><strong>${formatNumber(term1)}</strong></td>
      <td colspan="2"><span class="all-grade-chip">② 2. Dönem</span></td>
      <td><strong>${formatNumber(term2)}</strong></td>
      <td><span class="all-grade-chip">📊 Yıl Sonu</span></td>
      <td><strong>${formatNumber(year)}</strong></td>
      <td class="muted-certificate">-</td>
    `;
    term1Body.appendChild(tr);
  });

  $("#term1Section h3").textContent = "TÜM TALEBELER NOT ORTALAMALARI";
  $("#term2Section").classList.add("hidden");
  $("#showTerm1Btn").classList.add("active");
  $("#showTerm2Btn").classList.remove("active");
}

function renderAllStudentsSummary() {
  const term1Values = [];
  const term2Values = [];
  const yearValues = [];

  students.forEach((item) => {
    ensureStudentGrades(item);
    const t1 = weightedTermAverage(item.grades.term1);
    const t2 = weightedTermAverage(item.grades.term2);
    const y = yearAverage(item.grades.term1, item.grades.term2);
    if (t1 > 0) term1Values.push(t1);
    if (t2 > 0) term2Values.push(t2);
    if (y > 0) yearValues.push(y);
  });

  const avg = (list) => list.length ? list.reduce((sum, value) => sum + value, 0) / list.length : 0;

  $("#term1Average").innerHTML = `① ${formatNumber(avg(term1Values))}`;
  $("#term2Average").innerHTML = `② ${formatNumber(avg(term2Values))}`;
  $("#yearAverageDetail").innerHTML = `📊 ${formatNumber(avg(yearValues))}`;
  $("#certificateStatus").innerHTML = "";
}

function weakCourseCountForStudent(item) {
  ensureStudentGrades(item);
  return weakCourseCount(item.grades.term1 || [], item.grades.term2 || []);
}

function renderListNotSummaryStrip() {
  const term1Values = [];
  const term2Values = [];
  const yearValues = [];
  let takdirCount = 0;
  let tesekkurCount = 0;
  let weakCount = 0;

  students.forEach((item) => {
    syncStudentCalculatedFields(item);

    const term1 = item.firstTerm || 0;
    const term2 = item.secondTerm || 0;
    const year = item.yearAverage || 0;
    const cert = item.certificate || "";

    if (term1 > 0) term1Values.push(term1);
    if (term2 > 0) term2Values.push(term2);
    if (year > 0) yearValues.push(year);
    if (cert.includes("Takdir")) takdirCount += 1;
    if (cert.includes("Teşekkür")) tesekkurCount += 1;

    weakCount += weakCourseCount(item.grades.term1 || [], item.grades.term2 || []);
  });

  const averageOf = (list) => list.length ? list.reduce((sum, value) => sum + value, 0) / list.length : 0;

  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  };

  setText("listTerm1Average", formatNumber(averageOf(term1Values)));
  setText("listTerm2Average", formatNumber(averageOf(term2Values)));
  setText("listYearAverage", formatNumber(averageOf(yearValues)));
  setText("listTakdirCount", String(takdirCount));
  setText("listTesekkurCount", String(tesekkurCount));
  setText("listWeakCount", String(weakCount));
}

function renderSummary() {
  syncStudentCalculatedFields(student);

  $("#term1Average").textContent = formatNumber(student.firstTerm || 0);
  $("#term2Average").textContent = formatNumber(student.secondTerm || 0);
  $("#yearAverageDetail").textContent = formatNumber(student.yearAverage || 0);
  $("#certificateStatus").innerHTML = certificateDisplayHtml(student.certificate || "");
}

function showCurrentTerm() {
  $("#term1Section").classList.toggle("hidden", currentTerm !== 1);
  $("#term2Section").classList.toggle("hidden", currentTerm !== 2);
  $("#showTerm1Btn").classList.toggle("active", currentTerm === 1);
  $("#showTerm2Btn").classList.toggle("active", currentTerm === 2);
  updateGradeEntryToolsForTerm();
}

function fillStudentSelect() {
  const select = $("#gradeStudentSelect");
  if (!select) return;

  const currentValue = select.value;
  select.innerHTML = "";

  const allOption = document.createElement("option");
  allOption.value = "";
  allOption.textContent = "Talebe Seçiniz";
  select.appendChild(allOption);

  students.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name || "İsimsiz Talebe";
    select.appendChild(option);
  });

  select.value = student ? student.id : currentValue || "";
}

function switchStudentForGrades(newId) {
  if (!newId) {
    studentId = "";
    student = null;
    renderPage();
    return;
  }

  localStorage.setItem("spy_current_student_id", newId);
  studentId = newId;
  student = students.find((item) => item.id === newId) || null;

  if (student) {
    ensureStudentGrades(student);
    history.replaceState(null, "", `e-okul.html?id=${encodeURIComponent(newId)}`);
    renderPage();
  }
}

function escapeReportHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function reportPeriodLabel() {
  const year = new Date().getFullYear();
  const nextYear = year + 1;
  return `${year}-${nextYear} / ${currentTerm}. Dönem`;
}

function scoreOrDash(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "-";
  return formatNumber(toNumber(raw));
}

function reportStatusText(row) {
  if (!hasAnyScore(row)) return "-";
  const average = courseAverage(row);
  if (isWeakCourseRow(row)) return "Zayıf";
  if (average >= 85) return "Çok İyi";
  if (average >= 70) return "Başarılı";
  return "Gelişiyor";
}

function reportStatusClass(text) {
  if (text === "Zayıf") return "weak";
  if (text === "Çok İyi") return "excellent";
  if (text === "Başarılı") return "good";
  if (text === "Gelişiyor") return "developing";
  return "neutral";
}

function performanceProjectAverage(row) {
  const values = [row.activity1, row.activity2, row.activity3, row.project1, row.project2]
    .filter((value) => String(value ?? "").trim() !== "")
    .map(toNumber);
  if (values.length === 0) return "-";
  const total = values.reduce((sum, value) => sum + value, 0);
  return formatNumber(total / values.length);
}

function currentReportRows() {
  if (!student) return [];
  const rows = currentTerm === 1 ? student.grades.term1 : student.grades.term2;
  return (rows || []).filter((row) => (row.courseName || "").trim() || hasAnyScore(row));
}

function weakRowsForReport(rows) {
  return rows.filter(isWeakCourseRow);
}

function priorityCoursesText(rows) {
  const weakRows = weakRowsForReport(rows)
    .sort((a, b) => courseAverage(a) - courseAverage(b))
    .slice(0, 3)
    .map((row) => row.courseName || "Ders");
  return weakRows.length ? weakRows.join(", ") : "Öncelikli zayıf ders yok";
}

function academicEvaluationText(rows, termAverage, weakCount) {
  if (!rows.length) {
    return "Bu dönem için henüz ders notu girilmemiştir. Notlar girildikten sonra akademik değerlendirme otomatik oluşturulacaktır.";
  }

  const best = rows
    .filter(hasAnyScore)
    .sort((a, b) => courseAverage(b) - courseAverage(a))[0];
  const low = rows
    .filter(hasAnyScore)
    .sort((a, b) => courseAverage(a) - courseAverage(b))[0];

  const bestText = best ? `${best.courseName} dersinde ${formatNumber(courseAverage(best))}` : "not girilen ders bulunmamaktadır";
  const lowText = low ? `${low.courseName} dersinde ${formatNumber(courseAverage(low))}` : "gelişim alanı bulunmamaktadır";

  if (termAverage >= 85) {
    return `Öğrencimizin dönem ortalaması ${formatNumber(termAverage)} olup akademik performansı çok iyi seviyededir. ${bestText} ile güçlü bir başarı görülmektedir. Çalışma düzeninin korunması tavsiye edilir.`;
  }

  if (termAverage >= 70) {
    return `Öğrencimizin dönem ortalaması ${formatNumber(termAverage)} olup genel durumu başarılı seviyededir. ${bestText} dikkat çekmektedir. ${lowText} alanında düzenli tekrar yapılması faydalı olacaktır.`;
  }

  return `Öğrencimizin dönem ortalaması ${formatNumber(termAverage)} olup geliştirilmesi gereken alanlar bulunmaktadır. Zayıf ders sayısı ${weakCount} olarak görülmektedir. likle ${priorityCoursesText(rows)} derslerinde planlı çalışma ve konu tekrarı önerilir.`;
}

function studyRecommendationsHtml(rows) {
  const weakRows = weakRowsForReport(rows).sort((a, b) => courseAverage(a) - courseAverage(b)).slice(0, 3);
  if (!weakRows.length) {
    return `<li>Mevcut çalışma düzeninin korunması</li><li>Haftalık tekrar ve soru çözümünün sürdürülmesi</li><li>Sınav öncesi kısa konu özetleri hazırlanması</li>`;
  }

  return weakRows.map((row) => {
    const name = escapeReportHtml(row.courseName || "Ders");
    return `<li><strong>${name}:</strong> Konu tekrarı, eksik kazanım çalışması ve düzenli soru çözümü</li>`;
  }).join("");
}

function mentorCommentText(rows, termAverage, weakCount) {
  if (!rows.length) return "Öğrencimizin not bilgileri tamamlandığında etüt mesulü değerlendirmesi daha net yapılacaktır.";
  if (weakCount === 0) return "Öğrencimizin akademik takibi olumlu seyretmektedir. Düzenli tekrar ve ödev kontrolüyle başarının devam edeceği değerlendirilmektedir.";
  return "Öğrencimizin özellikle öncelikli derslerde günlük planlı çalışma yapması, etütlerde aktif katılım göstermesi ve eksik konularını düzenli tekrar etmesi tavsiye edilmektedir.";
}

function createPdfReport() {
  if (!student) {
    alert("Rapor oluşturmak için önce bir talebe seçmelisiniz.");
    return;
  }

  const rows = currentReportRows();
  const termRows = currentTerm === 1 ? student.grades.term1 : student.grades.term2;
  const termAverage = weightedTermAverage(termRows);
  const weakRows = weakRowsForReport(rows);
  const weakCount = weakRows.length;
  const certText = certificateText(student.grades.term1, student.grades.term2);
  const reportDate = new Date().toLocaleDateString("tr-TR");
  const logoUrl = new URL("assets/logo-lacivert.png", window.location.href).href;

  const reportRows = rows.slice(0, 18);
  const hiddenCourseCount = Math.max(0, rows.length - reportRows.length);

  const gradeRowsHtml = reportRows.length ? reportRows.map((row) => {
    const average = courseAverage(row);
    const status = reportStatusText(row);
    return `
      <tr>
        <td class="course-name">${escapeReportHtml(row.courseName || "-")}</td>
        <td>${scoreOrDash(row.exam1)}</td>
        <td>${scoreOrDash(row.exam2)}</td>
        <td>${performanceProjectAverage(row)}</td>
        <td><strong>${hasAnyScore(row) ? formatNumber(average) : "-"}</strong></td>
        <td class="status ${reportStatusClass(status)}">${escapeReportHtml(status)}</td>
      </tr>`;
  }).join("") : `
      <tr>
        <td colspan="6" class="empty-report-row">Bu dönem için henüz ders notu girilmemiştir.</td>
      </tr>`;

  const reportWindow = window.open("", "_blank");
  if (!reportWindow) {
    alert("Rapor penceresi açılamadı. Lütfen tarayıcı açılır pencere iznini kontrol edin.");
    return;
  }

  const studentName = escapeReportHtml(student.name || "Talebe");
  const schoolName = escapeReportHtml(student.schoolType || "-");
  const className = escapeReportHtml(student.className || "-");
  const mentorName = escapeReportHtml(student.mentor || "-");
  const priorityText = escapeReportHtml(priorityCoursesText(rows));
  const evaluationText = escapeReportHtml(academicEvaluationText(rows, termAverage, weakCount));
  const mentorComment = escapeReportHtml(mentorCommentText(rows, termAverage, weakCount));

  reportWindow.document.write(`
    <!doctype html>
    <html lang="tr">
    <head>
      <meta charset="utf-8" />
      <title>${studentName} - Veli Bilgilendirme Raporu</title>
      <style>
        @page { size: A4 portrait; margin: 8mm; }
        * { box-sizing: border-box; }
        body {
          margin: 0;
          padding: 0;
          font-family: Arial, Helvetica, sans-serif;
          color: #0b263d;
          background: #eef6fb;
        }
        .report-page {
          width: 194mm;
          min-height: 281mm;
          max-height: 281mm;
          margin: 0 auto;
          background: #fff;
          border: 2px solid #092b49;
          padding: 7mm;
          overflow: hidden;
          position: relative;
        }
        .top-line {
          display: grid;
          grid-template-columns: 1fr 175px;
          gap: 10px;
          align-items: start;
        }
        .brand { display: flex; align-items: center; gap: 8px; }
        .brand img { width: 180px; height: auto; object-fit: contain; }
        .brand-fallback { font-size: 30px; line-height: 1; font-family: Arial, Helvetica, sans-serif; color: #072c4c; }
        .motto { text-align: right; font-style: italic; font-size: 9.5px; color: #38485b; margin-bottom: 6px; }
        .meta-box { display: grid; gap: 5px; justify-content: end; }
        .meta-item { display: grid; grid-template-columns: 22px 1fr; gap: 6px; align-items: center; font-size: 9.5px; font-weight: 700; }
        .circle-icon { width: 21px; height: 21px; border-radius: 50%; display: grid; place-items: center; background: #062f53; color: white; font-size: 10px; }
        .report-title { margin: 6px 0 3px; text-align: left; font-size: 19px; letter-spacing: .8px; color: #08263d; font-weight: 900; }
        .institution-row { display: grid; grid-template-columns: 54px 1fr 54px; align-items: center; gap: 8px; color: #223a52; font-size: 10.5px; margin-bottom: 7px; }
        .institution-row::before, .institution-row::after { content: ""; height: 2px; background: #092b49; border-radius: 999px; }
        .student-info { border: 1px solid #cbd7e2; border-radius: 5px; overflow: hidden; margin-bottom: 7px; }
        .info-row { display: grid; grid-template-columns: 28px 120px 1fr; min-height: 24px; border-bottom: 1px solid #d9e2eb; align-items: center; }
        .info-row:last-child { border-bottom: 0; }
        .info-row .circle-icon { margin-left: 4px; width: 19px; height: 19px; font-size: 8px; }
        .info-row label { font-weight: 800; border-right: 1px solid #d9e2eb; height: 100%; display: flex; align-items: center; padding-left: 7px; font-size: 10px; }
        .info-row strong { padding: 0 9px; font-size: 10.5px; }
        .kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 7px; }
        .kpi-card { border: 1px solid #d7e0e8; border-radius: 5px; padding: 6px 7px; min-height: 44px; display: grid; grid-template-columns: 28px 1fr; gap: 7px; align-items: center; }
        .kpi-card .circle-icon { width: 26px; height: 26px; font-size: 12px; }
        .kpi-card h3 { margin: 0 0 2px; font-size: 10.5px; color: #102d4b; }
        .kpi-card p { margin: 0; font-size: 10px; font-weight: 700; color: #34495e; }
        .report-section { border: 1px solid #cbd7e2; border-radius: 5px; margin-top: 6px; overflow: hidden; }
        .section-header { display: flex; align-items: center; gap: 7px; padding: 5px 7px; font-size: 11.5px; font-weight: 900; color: #102d4b; background: #fff; }
        .section-header .circle-icon { width: 22px; height: 22px; font-size: 10px; }
        table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 8.5px; }
        th { background: #0b3558; color: #fff; padding: 4px 3px; border: 1px solid #95abc0; font-weight: 900; }
        td { padding: 3.5px 3px; border: 1px solid #d7e0e8; text-align: center; line-height: 1.15; }
        tbody tr:nth-child(even) td { background: #f6f8fa; }
        .course-name { text-align: left; font-weight: 800; width: 28%; }
        .status { font-weight: 900; }
        .status.good { color: #07877d; }
        .status.excellent { color: #0b6f53; }
        .status.developing { color: #c58a13; }
        .status.weak { color: #d33b3b; }
        .empty-report-row { text-align: center; color: #60758a; padding: 6px; font-size: 9px; }
        .text-section { display: grid; grid-template-columns: 105px 1fr; gap: 7px; align-items: center; padding: 6px 7px; border-top: 1px solid #d7e0e8; }
        .text-title { display: flex; align-items: center; gap: 6px; font-weight: 900; color: #102d4b; font-size: 9.5px; }
        .text-title .circle-icon { width: 22px; height: 22px; font-size: 10px; flex: 0 0 auto; }
        .text-body { font-size: 9.2px; line-height: 1.23; color: #2d4054; }
        .text-body ul { margin: 0; padding-left: 14px; }
        .text-body li { margin: 1px 0; }
        .signature-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0; border: 1px solid #cbd7e2; border-radius: 5px; margin-top: 6px; overflow: hidden; min-height: 42px; }
        .signature-box { display: grid; grid-template-columns: 28px 1fr; gap: 7px; align-items: center; padding: 7px; }
        .signature-box + .signature-box { border-left: 1px solid #cbd7e2; }
        .signature-label { font-weight: 900; color: #102d4b; font-size: 10px; }
        .signature-name { margin-top: 2px; font-size: 9px; color: #34495e; }
        .print-actions { width: 194mm; text-align: right; margin: 8px auto 0; }
        .print-actions button { height: 30px; padding: 0 14px; border-radius: 8px; border: 0; background: #0b3558; color: white; font-weight: 900; cursor: pointer; }
        @media print {
          body { background: white; padding: 0; }
          .report-page { width: 194mm; min-height: 281mm; max-height: 281mm; border-width: 1px; margin: 0 auto; page-break-after: avoid; }
          .print-actions { display: none; }
        }
      </style>
    </head>
    <body>
      <main class="report-page">
        <div class="top-line">
          <div class="brand">
            <img src="${logoUrl}" alt="Şehitler" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" />
            <div class="brand-fallback" style="display:none;">Şehitler</div>
          </div>
          <div>
            <div class="motto">Değerlerinize değer katıyoruz</div>
            <div class="meta-box">
              <div class="meta-item"><span class="circle-icon">▣</span><span>Dönem: ${escapeReportHtml(reportPeriodLabel())}</span></div>
              <div class="meta-item"><span class="circle-icon">◷</span><span>Tarih: ${escapeReportHtml(reportDate)}</span></div>
            </div>
          </div>
        </div>

        <h1 class="report-title">VELİ BİLGİLENDİRME RAPORU</h1>
        <div class="institution-row">Turgutlu Şehitler Ortaokul Erkek Öğrenci Yurdu</div>

        <section class="student-info">
          <div class="info-row"><span class="circle-icon">●</span><label>Adı Soyadı:</label><strong>${studentName}</strong></div>
          <div class="info-row"><span class="circle-icon">▦</span><label>Okulu:</label><strong>${schoolName}</strong></div>
          <div class="info-row"><span class="circle-icon">◆</span><label>Sınıf / Şube:</label><strong>${className}</strong></div>
          <div class="info-row"><span class="circle-icon">●</span><label>Etüt Mesulü:</label><strong>${mentorName}</strong></div>
        </section>

        <section class="kpi-grid">
          <article class="kpi-card"><span class="circle-icon">▣</span><div><h3>Belge Durumu</h3><p>${escapeReportHtml(certText)}</p></div></article>
          <article class="kpi-card"><span class="circle-icon">▥</span><div><h3>Zayıf Sayısı</h3><p style="font-size:22px;color:#0b3558;">${weakCount}</p></div></article>
          <article class="kpi-card"><span class="circle-icon">▤</span><div><h3>Öncelikli Dersler</h3><p>${priorityText}</p></div></article>
        </section>

        <section class="report-section">
          <div class="section-header"><span class="circle-icon">◆</span> e-Okul Ders Notları</div>
          <table>
            <thead>
              <tr>
                <th>Ders</th>
                <th>1. Sınav</th>
                <th>2. Sınav</th>
                <th>Performans / Proje</th>
                <th>Ortalama</th>
                <th>Durum</th>
              </tr>
            </thead>
            <tbody>${gradeRowsHtml}</tbody>
          </table>
          ${hiddenCourseCount > 0 ? `<div class="empty-report-row">A4 tek sayfaya sığması için ilk ${reportRows.length} ders gösterildi. Toplam ders: ${rows.length}.</div>` : ""}
        </section>

        <section class="report-section">
          <div class="text-section">
            <div class="text-title"><span class="circle-icon">▨</span><span>Akademik<br>Değerlendirme</span></div>
            <div class="text-body">${evaluationText}</div>
          </div>
          <div class="text-section">
            <div class="text-title"><span class="circle-icon">◎</span><span>Çalışması<br>Gereken Dersler</span></div>
            <div class="text-body"><ul>${studyRecommendationsHtml(rows)}</ul></div>
          </div>
          <div class="text-section">
            <div class="text-title"><span class="circle-icon">●</span><span>Etüt Mesulü<br>Yorumu</span></div>
            <div class="text-body">${mentorComment}</div>
          </div>
        </section>

        <section class="signature-row">
          <div class="signature-box"><span class="circle-icon">✎</span><div><div class="signature-label">Etüt Mesulü</div><div class="signature-name">${mentorName}</div></div></div>
          <div class="signature-box"><span class="circle-icon">✎</span><div><div class="signature-label">Veli İmza</div></div></div>
        </section>
      </main>
      <div class="print-actions"><button onclick="window.print()">PDF Olarak Kaydet / Yazdır</button></div>
    </body>
    </html>
  `);

  reportWindow.document.close();
}

function renderEokulStudentList() {
  const body = $("#eokulStudentListBody");
  if (!body) return;

  body.innerHTML = "";

  if (!students.length) {
    body.innerHTML = `<tr><td colspan="7" class="eokul-list-empty">Henüz talebe kaydı yok.</td></tr>`;
    return;
  }

  students.forEach((item, index) => {
    syncStudentCalculatedFields(item);

    const term1 = item.firstTerm || 0;
    const term2 = item.secondTerm || 0;
    const year = item.yearAverage || 0;
    const cert = item.certificate || "";

    const tr = document.createElement("tr");
    tr.dataset.eokulStudentId = item.id || "";
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td class="student-name-cell">${item.name || "İsimsiz Talebe"}</td>
      <td>${item.className || "-"}</td>
      <td>${formatNumber(term1)}</td>
      <td>${formatNumber(term2)}</td>
      <td>${formatNumber(year)}</td>
      <td>${certificateDisplayHtml(cert)}</td>
    `;
    body.appendChild(tr);
  });
}

function updateGradeEntryToolsForTerm() {
  document.querySelectorAll(".grade-entry-tools [data-auto-courses]").forEach((button) => {
    button.dataset.autoCourses = String(currentTerm);
    button.innerHTML = "📚 Dersleri Getir";
  });
  document.querySelectorAll(".grade-entry-tools [data-add-row]").forEach((button) => {
    button.dataset.addRow = String(currentTerm);
    button.innerHTML = "➕ Ekle";
  });
}

function showListMode() {
  document.body.classList.add("eokul-list-mode");
  document.body.classList.remove("eokul-grade-entry-mode");

  $("#studentTitle").textContent = "Talebe Okul Not Bilgileri";
  $("#studentSubTitle").textContent = "E-Okul not, dönem ortalaması ve belge durumları";

  renderEokulStudentList();
  try { renderAllStudentsSummary(); } catch (error) {}
  try { renderListNotSummaryStrip(); } catch (error) {}
}

function showGradeEntryMode() {
  document.body.classList.remove("eokul-list-mode");
  document.body.classList.add("eokul-grade-entry-mode");

  $("#studentTitle").textContent = student.name || "Talebe";
  $("#studentSubTitle").textContent = `${student.className || "-"} · ${student.mentor || "-"}`;

  const entryName = $("#gradeEntryStudentName");
  const entryInfo = $("#gradeEntryStudentInfo");
  if (entryName) entryName.textContent = `${student.name || "Talebe"} - Not Girişi`;
  if (entryInfo) entryInfo.textContent = `${student.className || "-"} · ${student.mentor || "-"}`;

  fillCourseOptions();
  renderRows(1, student.grades.term1);
  renderRows(2, student.grades.term2);
  renderSummary();
  showCurrentTerm();
  updateGradeEntryToolsForTerm();
}

function renderPage() {
  if (students.length === 0) {
    showNoStudentPlaceholder();
    return;
  }

  fillStudentSelect();
  try { renderBestGradeStudentBox(); } catch (error) {}

  if (!student) {
    showListMode();
    return;
  }

  showGradeEntryMode();
}

function cleanNumericInput(value, key) {
  let cleaned = String(value).replace(",", ".").replace(/[^\d.]/g, "");
  const parts = cleaned.split(".");

  if (parts.length > 2) cleaned = `${parts[0]}.${parts.slice(1).join("")}`;

  if (key === "lessonHour") return cleaned.replace(/\D/g, "").slice(0, 2);

  const number = Number(cleaned);
  if (Number.isFinite(number) && number > 100) return "100";

  return cleaned.slice(0, 5);
}

function addRow(period) {
  if (!student) return;
  if (period === 1) student.grades.term1.push(makeEmptyRow());
  if (period === 2) student.grades.term2.push(makeEmptyRow());

  saveState();
  renderPage();
}

function autoCourses(period) {
  if (!student) return;

  const rows = courseListForStudent().map(([courseName, lessonHour]) => ({
    ...makeEmptyRow(),
    courseName,
    lessonHour: String(lessonHour)
  }));

  if (period === 1) student.grades.term1 = rows;
  if (period === 2) student.grades.term2 = rows;

  saveState();
  renderPage();
}

function deleteRow(period, id) {
  if (!student) return;

  if (period === 1) student.grades.term1 = student.grades.term1.filter((row) => row.id !== id);
  if (period === 2) student.grades.term2 = student.grades.term2.filter((row) => row.id !== id);

  saveState();
  renderPage();
}

function saveCalculatedGradesToStudent() {
  if (!student) return;

  const approved = confirm("Not bilgileri kaydedilsin mi?");
  if (!approved) return;

  syncStudentCalculatedFields(student);
  saveState();
  alert("Not bilgileri başarıyla kaydedildi.");
  /* v97.8: kayıt sonrası aynı sayfada kal */
}

document.addEventListener("input", (event) => {
  if (!event.target.classList.contains("grade-input")) return;

  const input = event.target;
  const key = input.dataset.key;
  const row = rowByInput(input);

  if (!row) return;

  if (key !== "courseName") {
    const cleaned = cleanNumericInput(input.value, key);
    input.value = cleaned;
    row[key] = cleaned;
  } else {
    row[key] = input.value;
  }

  saveState();
  updateGradeRowVisual(row, Number(input.dataset.period));
});

document.addEventListener("change", (event) => {
  if (event.target.id === "gradeStudentSelect") {
    switchStudentForGrades(event.target.value);
    return;
  }

  if (!event.target.classList.contains("grade-input")) return;

  const input = event.target;
  const row = rowByInput(input);

  if (!row) return;

  if (input.dataset.key === "courseName") {
    if (isDuplicateCourse(row, Number(input.dataset.period))) {
      row.courseName = "";
      input.value = "";
      saveState();
      alert("Bu ders aynı dönemde daha önce seçildi. Aynı ders iki defa seçilemez.");
      renderPage();
      return;
    }

    applyCourseDefaults(row);
    saveState();
    renderPage();
  }
});

document.addEventListener("focusin", (event) => {
  if (event.target.classList.contains("grade-input")) {
    event.target.select?.();
  }
});

document.addEventListener("keydown", (event) => {
  if (!event.target.classList.contains("grade-input")) return;
  if (event.key !== "Enter") return;

  event.preventDefault();
  const inputs = [...document.querySelectorAll(".grade-input")].filter((input) => !input.disabled);
  const index = inputs.indexOf(event.target);
  if (index >= 0 && inputs[index + 1]) inputs[index + 1].focus();
});

document.documentElement.dataset.tabNextEnabled = "true";

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add-row]");
  const deleteButton = event.target.closest("[data-delete-row]");
  const showTermButton = event.target.closest("[data-show-term]");
  const autoButton = event.target.closest("[data-auto-courses]");

  if (showTermButton) {
    currentTerm = Number(showTermButton.dataset.showTerm);
    showCurrentTerm();
    return;
  }

  if (autoButton) {
    autoCourses(Number(autoButton.dataset.autoCourses));
    return;
  }

  if (addButton) {
    addRow(Number(addButton.dataset.addRow));
    return;
  }

  if (deleteButton) {
    deleteRow(Number(deleteButton.dataset.deleteRow), deleteButton.dataset.id);
  }
});

loadState();

const saveGradesBtn = $("#saveGradesBtn");
const saveGradesTop = $("#saveGradesTop");
const clearGradesBtn = $("#clearGradesBtn");

if (saveGradesBtn) saveGradesBtn.addEventListener("click", saveCalculatedGradesToStudent);
if (saveGradesTop) saveGradesTop.addEventListener("click", saveCalculatedGradesToStudent);
const createPdfReportBtn = $("#createPdfReportBtn");
if (createPdfReportBtn) createPdfReportBtn.addEventListener("click", createPdfReport);

const eokulModalCloseBtn = $("#eokulModalCloseBtn");
if (eokulModalCloseBtn) eokulModalCloseBtn.addEventListener("click", () => {
  studentId = "";
  student = null;
  history.replaceState(null, "", "e-okul.html");
  renderPage();
});

if (clearGradesBtn) {
  clearGradesBtn.addEventListener("click", () => {
    if (!student) return;

    const approved = confirm("Bu talebeye ait tüm E-Okul notları temizlenecek. Emin misiniz?");
    if (!approved) return;

    student.grades = { term1: [], term2: [] };
    student.firstTerm = 0;
    student.secondTerm = 0;
    student.yearAverage = 0;
    student.certificate = "";
    saveState();
    renderPage();
    alert("Not bilgileri temizlendi.");
  });
}

renderPage();

function sanitizeGradeValue(value) {
  let cleaned = String(value ?? "")
    .replace(",", ".")
    .replace(/[^\d.]/g, "");

  const parts = cleaned.split(".");
  if (parts.length > 2) {
    cleaned = `${parts[0]}.${parts.slice(1).join("")}`;
  }

  if (cleaned === "" || cleaned === ".") return "";

  const number = Number(cleaned);
  if (!Number.isFinite(number)) return "";
  if (number < 0) return "0";
  if (number > 100) return "100";

  return cleaned.slice(0, 5);
}

/* final-grade-input-sanitizer */
document.addEventListener("input", (event) => {
  const input = event.target;
  if (!input || !input.matches) return;
  if (!input.matches('input[data-field], input.grade-input, input[type="number"]')) return;

  const field = input.dataset?.field || "";
  const classText = String(input.className || "");
  const isGrade = ["s1","s2","e1","e2","e3","p1","p2","project","performance"].some((key) => field.includes(key) || classText.includes(key));

  if (!isGrade) return;

  const old = input.value;
  const next = sanitizeGradeValue(old);
  if (old !== next) input.value = next;
});

/* E-Okul temiz liste/giriş bağlantıları */
(function bindEokulCleanActions(){
  if (window.__bindEokulCleanActions) return;
  window.__bindEokulCleanActions = true;

  document.addEventListener("click", (event) => {
    const row = event.target.closest("[data-eokul-student-id]");
    if (!row) return;

    const id = row.dataset.eokulStudentId || "";
    if (!id) return;

    event.preventDefault();
    event.stopPropagation();
    switchStudentForGrades(id);
  }, true);

  document.addEventListener("click", (event) => {
    const backButton = event.target.closest("#backToEokulListBtn");
    if (!backButton) return;

    event.preventDefault();
    event.stopPropagation();
    studentId = "";
    student = null;
    history.replaceState(null, "", "e-okul.html");
    renderPage();
  }, true);
})();

/* eokulA5EscClose */
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!document.body.classList.contains("eokul-grade-entry-mode")) return;
  studentId = "";
  student = null;
  history.replaceState(null, "", "e-okul.html");
  renderPage();
});

/* Merkezi Talebe İsim Listesi bağlantısı */
function refreshEokulFromStudentMasterList() {
  try {
    loadState();
    if (studentId && !student) {
      studentId = "";
      history.replaceState(null, "", "e-okul.html");
    }
    renderPage();
  } catch (error) {}
}
window.addEventListener("spy:student-list-changed", refreshEokulFromStudentMasterList);
window.addEventListener("storage", (event) => {
  if (event.key === STUDENT_KEY) refreshEokulFromStudentMasterList();
});
