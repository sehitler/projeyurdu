if (sessionStorage.getItem("adminLoggedIn") !== "true") {
  window.location.href = "index.html";
}

const STUDENT_KEY = "spy_students";
const EXIT_KEY = "spy_exit_students";
const $ = (selector) => document.querySelector(selector);

const tableWrap = $("#tableWrap");
const emptyState = $("#emptyState");
const studentTable = $("#studentTable");

function getStudents() {
  if (window.SPYDataStore?.readStudents) return window.SPYDataStore.readStudents();
  try { return JSON.parse(localStorage.getItem(STUDENT_KEY)) || []; }
  catch { return []; }
}

function saveStudents(students) {
  if (window.SPYDataStore?.safeSetStudents) return window.SPYDataStore.safeSetStudents(students);
  localStorage.setItem(STUDENT_KEY, JSON.stringify(students));
}

function getExitRecords() {
  try { return JSON.parse(localStorage.getItem(EXIT_KEY)) || []; }
  catch { return []; }
}

function saveExitRecords(records) {
  localStorage.setItem(EXIT_KEY, JSON.stringify(records));
}

function toNumber(value) {
  const number = Number(String(value ?? "").replace(",", "."));
  if (!Number.isFinite(number)) return 0;
  if (number < 0) return 0;
  if (number > 100) return 100;
  return number;
}

function normalizedCourseName(name = "") {
  return String(name || "").trim().toLocaleLowerCase("tr-TR");
}

function gradeValue(row = {}) {
  const pairs = [
    ["exam1", "s1"],
    ["exam2", "s2"],
    ["activity1", "e1"],
    ["activity2", "e2"],
    ["activity3", "e3"],
    ["project1", "p1"],
    ["project2", "p2"]
  ];

  const values = pairs
    .map(([primary, legacy]) => {
      const primaryValue = String(row[primary] ?? "").trim();
      const legacyValue = String(row[legacy] ?? "").trim();
      return primaryValue !== "" ? primaryValue : legacyValue;
    })
    .filter((value) => value !== "")
    .map(toNumber)
    .filter((value) => Number.isFinite(value) && value > 0);

  if (values.length === 0) return 0;

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function rowLessonHour(row = {}) {
  return Math.max(1, Number(String(row.lessonHour ?? row.hours ?? "").replace(",", ".")) || 1);
}

function weightedTermAverage(rows = []) {
  const filledRows = rows.filter((row) => rowCourseName(row) && hasAnyScore(row) && rowLessonHour(row) > 0);
  const totalWeight = filledRows.reduce((sum, row) => sum + rowLessonHour(row), 0);

  if (filledRows.length === 0 || totalWeight === 0) return 0;

  const weightedTotal = filledRows.reduce((sum, row) => {
    return sum + (gradeValue(row) * rowLessonHour(row));
  }, 0);

  return weightedTotal / totalWeight;
}

function hasAnyScore(row = {}) {
  return gradeValue(row) > 0;
}

function weakLimitForCourse(courseName = "") {
  const normalized = normalizedCourseName(courseName);
  // Türkçe 70 altı zayıf; diğer dersler 45 altı zayıf.
  return normalized === "türkçe" ? 70 : 45;
}

function rowCourseName(row = {}) {
  return row.courseName || row.course || row.lessonName || row.name || "";
}

function isWeakCourseRow(row = {}) {
  const courseName = rowCourseName(row);
  if (!courseName || !hasAnyScore(row)) return false;
  return gradeValue(row) < weakLimitForCourse(courseName);
}

function weakCourseCount(term1Rows = [], term2Rows = []) {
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

function studentCertificateText(student = {}) {
  const term1 = Array.isArray(student.grades?.term1) ? student.grades.term1 : [];
  const term2 = Array.isArray(student.grades?.term2) ? student.grades.term2 : [];
  return certificateText(term1, term2);
}

function certificateClass(text = "") {
  if (!text) return "certificate-empty";
  if (text.includes("Takdir")) return "certificate-green";
  if (text.includes("Teşekkür")) return "certificate-blue";
  if (text.includes("Zayıf") && !text.includes("Zayıfsız")) return "certificate-red";
  if (text.includes("Zayıfsız")) return "certificate-orange";
  return "certificate-orange";
}

function certificateDisplayHtml(text = "") {
  if (!text) return "";
  return `<span class="${certificateClass(text)}">${escapeHtml(text)}</span>`;
}

function getStudentTermAverage(student, term) {
  const rows = term === 1 ? student.grades?.term1 : student.grades?.term2;
  if (Array.isArray(rows) && rows.some(hasAnyScore)) return weightedTermAverage(rows);

  return term === 1 ? toNumber(student.firstTerm) : toNumber(student.secondTerm);
}

function formatNumber(number) {
  const value = Number(number || 0);
  if (!Number.isFinite(value)) return "0,0";
  return value.toFixed(1).replace(".", ",");
}

function studentYearAverage(student) {
  const term1 = Array.isArray(student.grades?.term1) ? student.grades.term1 : [];
  const term2 = Array.isArray(student.grades?.term2) ? student.grades.term2 : [];
  return yearAverageForTerms(term1, term2);
}

function yearAverageForTerms(term1Rows = [], term2Rows = []) {
  const term1HasScores = term1Rows.some(hasAnyScore);
  const term2HasScores = term2Rows.some(hasAnyScore);

  if (!term1HasScores || !term2HasScores) return 0;

  const term1 = weightedTermAverage(term1Rows);
  const term2 = weightedTermAverage(term2Rows);

  if (term1 === 0 || term2 === 0) return 0;

  return (term1 + term2) / 2;
}

function studentRisk(student) {
  const rows = Array.isArray(student?.guidanceRows) ? student.guidanceRows : [];
  if (!rows.length) return null;
  const scoreMap = {
    "Çok Düşük": 0,
    "Düşük": 25,
    "Orta": 50,
    "Yüksek": 75,
    "Çok Yüksek": 100
  };
  const values = rows
    .map((row) => scoreMap[row?.risk])
    .filter((value) => Number.isFinite(value));
  if (!values.length) return null;
  return Math.round((values.reduce((sum, v) => sum + v, 0) / values.length) * 10) / 10;
}

function riskLabel(risk) {
  if (risk === null || risk === undefined || risk === "") {
    return { text: "Boş", icon: "○", level: "neutral" };
  }
  if (risk >= 85) return { text: "Çok Yüksek", icon: "🚨", level: "bad" };
  if (risk >= 65) return { text: "Yüksek", icon: "❗", level: "bad" };
  if (risk >= 40) return { text: "Orta", icon: "⚠️", level: "mid" };
  if (risk >= 15) return { text: "Düşük", icon: "✅", level: "good" };
  if (risk >= 0) return { text: "Çok Düşük", icon: "🌿", level: "good" };
  return { text: "Veri Yok", icon: "○", level: "neutral" };
}

function riskToneClass(risk) {
  if (risk === null || risk === undefined || risk === "") return "neutral";
  if (risk >= 85) return "very-high";
  if (risk >= 65) return "high";
  if (risk >= 40) return "mid";
  if (risk >= 15) return "low";
  if (risk >= 0) return "very-low";
  return "neutral";
}

function scoreClass(score) {
  if (!score || score <= 0) return "neutral";
  if (score < 60) return "high";
  if (score < 75) return "mid";
  return "low";
}

function uniqueOptions(students, field) {
  return [...new Set(students.map((s) => s[field]).filter(Boolean))].sort();
}

function fillFilters(students) {
  const classFilter = $("#classFilter");
  const mentorFilter = $("#mentorFilter");
  const currentClass = classFilter.value;
  const currentMentor = mentorFilter.value;

  classFilter.innerHTML = `<option value="">Sınıf Seçiniz</option>`;
  mentorFilter.innerHTML = `<option value="">Tüm mesuller</option>`;

  uniqueOptions(students, "className").forEach((value) => {
    classFilter.innerHTML += `<option value="${value}">${value}</option>`;
  });

  uniqueOptions(students, "mentor").forEach((value) => {
    mentorFilter.innerHTML += `<option value="${value}">${value}</option>`;
  });

  classFilter.value = currentClass;
  mentorFilter.value = currentMentor;
}

function getFilteredStudents() {
  const query = $("#searchInput").value.trim().toLowerCase();
  const selectedClass = $("#classFilter").value;
  const selectedMentor = $("#mentorFilter").value;

  return getStudents().filter((student) => {
    const name = student.name || "";
    const className = student.className || "";
    const mentor = student.mentor || "";

    const matchesQuery =
      !query ||
      name.toLowerCase().includes(query) ||
      className.toLowerCase().includes(query) ||
      mentor.toLowerCase().includes(query);

    const matchesClass = !selectedClass || className === selectedClass;
    const matchesMentor = !selectedMentor || mentor === selectedMentor;

    return matchesQuery && matchesClass && matchesMentor;
  });
}

function statToneForScore(value) {
  const number = Number(value) || 0;
  if (number >= 85) return "stat-excellent";
  if (number >= 70) return "stat-good";
  if (number > 0) return "stat-weak";
  return "stat-empty";
}

function statToneForRisk(value) {
  const number = Number(value) || 0;
  if (number >= 60) return "stat-risk-high";
  if (number >= 30) return "stat-risk-mid";
  if (number > 0) return "stat-risk-low";
  return "stat-empty";
}

function setStatTone(id, tone) {
  const value = document.querySelector(id);
  const card = value ? value.closest(".stat-card") : null;
  if (!card) return;

  card.classList.remove(
    "stat-excellent",
    "stat-good",
    "stat-weak",
    "stat-empty",
    "stat-risk-high",
    "stat-risk-mid",
    "stat-risk-low"
  );
  card.classList.add(tone);
}

function renderStats(students) {
  const total = students.length;

  const firstValues = students.map((s) => getStudentTermAverage(s, 1)).filter((value) => value > 0);
  const secondValues = students.map((s) => getStudentTermAverage(s, 2)).filter((value) => value > 0);
  const yearValues = students.map((s) => studentYearAverage(s)).filter((value) => value > 0);

  const averageOf = (list) => list.length ? list.reduce((sum, value) => sum + value, 0) / list.length : 0;

  const firstAvg = averageOf(firstValues);
  const secondAvg = averageOf(secondValues);
  const yearAvg = averageOf(yearValues);
  const riskEntries = students
    .map((student) => ({ student, risk: studentRisk(student) }))
    .filter((entry) => entry.risk !== null && entry.risk !== undefined && entry.risk !== "");
  const riskValues = riskEntries.map((entry) => entry.risk);
  const riskAvg = riskValues.length ? riskValues.reduce((sum, value) => sum + value, 0) / riskValues.length : null;
  const highestRiskEntry = riskEntries.length
    ? riskEntries.reduce((max, entry) => entry.risk > max.risk ? entry : max, riskEntries[0])
    : null;

  $("#totalStudents").textContent = total;
  $("#firstAverage").textContent = formatNumber(firstAvg);
  $("#secondAverage").textContent = formatNumber(secondAvg);
  $("#yearAverage").textContent = formatNumber(yearAvg);
  const riskAverage = $("#riskAverage");
  const riskAverageNote = $("#riskAverageNote");
  if (riskAvg === null) {
    riskAverage.textContent = "Veri Yok";
    if (riskAverageNote) riskAverageNote.textContent = "";
  } else {
    riskAverage.textContent = `%${formatNumber(riskAvg)}`;
    if (riskAverageNote) riskAverageNote.textContent = "";
  }

  const highestRiskCard = $("#highestRiskCard");
  const highestRiskIcon = $("#highestRiskIcon");
  const highestRiskTitle = $("#highestRiskTitle");
  const highestRiskValue = $("#highestRiskValue");
  const highestRiskNote = $("#highestRiskNote");
  if (highestRiskCard) {
    highestRiskCard.classList.remove("stat-empty", "stat-risk-low", "stat-risk-mid", "stat-risk-high");
  }
  if (highestRiskEntry) {
    const highestLabel = riskLabel(highestRiskEntry.risk);
    const toneClass = statToneForRisk(highestRiskEntry.risk);
    if (highestRiskTitle) highestRiskTitle.textContent = "Talebe Risk Oranı";
    if (highestRiskValue) highestRiskValue.innerHTML = riskNameHtml(studentDisplayName(highestRiskEntry.student));
    if (highestRiskNote) highestRiskNote.textContent = `%${Math.round(highestRiskEntry.risk)} ${highestLabel.text}`;
    if (highestRiskIcon) highestRiskIcon.textContent = highestLabel.icon || "⚠️";
    if (highestRiskCard) highestRiskCard.classList.add(toneClass);
  } else {
    if (highestRiskTitle) highestRiskTitle.textContent = "Talebe Risk Oranı";
    if (highestRiskValue) highestRiskValue.textContent = "Risk Yok";
    if (highestRiskNote) highestRiskNote.textContent = "";
    if (highestRiskIcon) highestRiskIcon.textContent = "🛡️";
    if (highestRiskCard) highestRiskCard.classList.add("stat-empty");
  }

  setStatTone("#totalStudents", total > 0 ? "stat-good" : "stat-empty");
  setStatTone("#firstAverage", statToneForScore(firstAvg));
  setStatTone("#secondAverage", statToneForScore(secondAvg));
  setStatTone("#yearAverage", statToneForScore(yearAvg));
  setStatTone("#riskAverage", riskAvg === null ? "stat-empty" : statToneForRisk(riskAvg));
}

function studentIdentifier(student) {
  return student.id || student.tc || student.name || student.fullName || "";
}

function studentDisplayName(student) {
  return student.name || student.fullName || student.studentName || student.adSoyad || student.adiSoyadi || "-";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function riskNameHtml(name) {
  const parts = String(name || "-").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 3) {
    return `<span class="risk-name-line">${escapeHtml(parts.slice(0, 2).join(" "))}</span><span class="risk-name-line">${escapeHtml(parts.slice(2).join(" "))}</span>`;
  }
  return `<span class="risk-name-line">${escapeHtml(parts.join(" ") || "-")}</span>`;
}

function setResultCount(filteredCount, totalCount) {
  const resultCount = document.getElementById("resultCount");
  if (!resultCount) return;

  if (totalCount === 0) {
    resultCount.textContent = "Henüz talebe kaydı yok";
    return;
  }

  resultCount.textContent = filteredCount === totalCount
    ? `${totalCount} talebe listeleniyor`
    : `${filteredCount} / ${totalCount} talebe listeleniyor`;
}

function editStudent(id) {
  if (!id) return;
  localStorage.setItem("spy_current_student_id", id);
  window.location.href = `talebe-form.html?id=${encodeURIComponent(id)}`;
}

function deleteStudentById(id) {
  if (!id) return;
  const students = getStudents();
  const target = students.find((student) => studentIdentifier(student) === id);
  if (!target) return;

  const name = studentDisplayName(target);
  const confirmed = confirm(`${name} isimli talebe silinsin mi?`);
  if (!confirmed) return;

  window.SPYDataStore?.markStudentsDeleted?.([id]);
  saveStudents(students.filter((student) => studentIdentifier(student) !== id));
  localStorage.removeItem("spy_current_student_id");
  renderTable();
}

function renderTable() {
  const allStudents = getStudents();
  const filteredStudents = getFilteredStudents();

  renderStats(allStudents);
  fillFilters(allStudents);
  studentTable.innerHTML = "";

  setResultCount(filteredStudents.length, allStudents.length);

  if (allStudents.length === 0) {
    tableWrap.classList.add("hidden");
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  tableWrap.classList.remove("hidden");

  filteredStudents.forEach((student, index) => {
    const first = getStudentTermAverage(student, 1);
    const second = getStudentTermAverage(student, 2);
    const year = studentYearAverage(student);
    const certificate = studentCertificateText(student);
    const risk = studentRisk(student);
    const label = riskLabel(risk);
    const row = document.createElement("tr");
    const id = studentIdentifier(student);
    const riskTone = riskToneClass(risk);
    row.dataset.studentId = id;
    row.classList.add(`risk-row-${riskTone}`);
    if (risk >= 65) row.classList.add("risk-row-alert");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td><span class="student-name">${studentDisplayName(student)}</span></td>
      <td>${student.className || "-"}</td>
      <td>${student.mentor || "-"}</td>
      <td class="${scoreClass(first)}">${formatNumber(first)}</td>
      <td class="${scoreClass(second)}">${formatNumber(second)}</td>
      <td><span class="pill ${scoreClass(year)}">${formatNumber(year)}</span></td>
      <td>${certificateDisplayHtml(certificate)}</td>
      <td><span class="pill risk-pill ${label.level} risk-${riskTone}">${risk === null || risk === undefined || risk === "" ? "Risk Yok" : `%${formatNumber(risk)} ${label.text}`}</span></td>
    `;

    studentTable.appendChild(row);
  });
}

function deleteSelected() {
  const students = getStudents();

  if (students.length === 0) {
    renderTable();
    return;
  }

  const name = prompt("Silinecek talebenin adını veya TC kimlik numarasını yazınız:");
  if (!name) return;

  const query = name.trim().toLowerCase();

  const deletedIds = students
    .filter((student) => student.name.toLowerCase() === query || student.tc === query)
    .map((student) => studentIdentifier(student));

  const nextStudents = students.filter((student) => {
    return student.name.toLowerCase() !== query && student.tc !== query;
  });

  window.SPYDataStore?.markStudentsDeleted?.(deletedIds);
  saveStudents(nextStudents);
  localStorage.removeItem("spy_current_student_id");
  renderTable();
}

function openDetail(id) {
  localStorage.setItem("spy_current_student_id", id);
  window.location.href = `e-okul.html?id=${encodeURIComponent(id)}`;
}

const openAddStudentBtn = $("#openAddStudentBtn");
if (openAddStudentBtn) {
  openAddStudentBtn.addEventListener("click", () => {
    if (typeof window.openStudentAddModalFinal === "function") {
      window.openStudentAddModalFinal();
    } else if (typeof openStudentAddModal === "function") {
      openStudentAddModal();
    } else {
      window.location.href = "talebe-form.html?new=1";
    }
  });
}

const deleteSelectedBtn = $("#deleteSelectedBtn");
if (deleteSelectedBtn) {
  deleteSelectedBtn.addEventListener("click", () => {
    if (typeof window.openStudentDeleteModalFinal === "function") {
      window.openStudentDeleteModalFinal();
    } else if (typeof openStudentDeleteModal === "function") {
      openStudentDeleteModal();
    }
  });
}

const logoutBtn = $("#logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem("adminLoggedIn");
    window.location.href = "index.html";
  });
}

$("#searchInput").addEventListener("input", renderTable);
$("#classFilter").addEventListener("change", renderTable);
$("#mentorFilter").addEventListener("change", renderTable);

$("#closeDetailBtn").addEventListener("click", () => {
  $("#detailDrawer").classList.add("hidden");
});

renderTable();

/* Talebe Ekle artık yeni sayfa açmaz; aynı sayfada açılır pencere olarak çalışır. */
const studentAddModal = document.getElementById("studentAddModal");
const studentAddMiniForm = document.getElementById("studentAddMiniForm");
const closeStudentAddModalBtn = document.getElementById("closeStudentAddModalBtn");
const cancelStudentAddModalBtn = document.getElementById("cancelStudentAddModalBtn");
const studentAddModalBackdrop = document.getElementById("studentAddModalBackdrop");

function generateModalStudentId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return "student-" + Date.now() + "-" + Math.random().toString(16).slice(2);
}

function todayForModalInput() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function openStudentAddModal() {
  if (!studentAddModal) return;
  studentAddModal.classList.remove("hidden");
  studentAddModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  const dateInput = document.getElementById("modalRegistrationDate");
  if (dateInput && !dateInput.value) dateInput.value = todayForModalInput();

  setTimeout(() => {
    const firstInput = document.getElementById("modalTc");
    if (firstInput) firstInput.focus();
  }, 50);
}

function closeStudentAddModal() {
  if (!studentAddModal) return;
  studentAddModal.classList.add("hidden");
  studentAddModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function refreshAdminTableView() {
  if (typeof renderTable === "function") {
    renderTable();
    return;
  }

  const students = getStudents();
  if (typeof renderStats === "function") renderStats(students);
  if (typeof fillFilters === "function") fillFilters(students);
}

function readStudentsForModal() {
  if (window.SPYDataStore?.readStudents) return window.SPYDataStore.readStudents();
  try {
    return JSON.parse(localStorage.getItem(STUDENT_KEY) || "[]");
  } catch {
    return [];
  }
}

function writeStudentsForModal(students) {
  if (window.SPYDataStore?.safeSetStudents) return window.SPYDataStore.safeSetStudents(students);
  localStorage.setItem(STUDENT_KEY, JSON.stringify(students));
}

function collectModalStudentData() {
  return {
    id: generateModalStudentId(),
    registrationDate: document.getElementById("modalRegistrationDate")?.value || "",
    tc: document.getElementById("modalTc")?.value.trim() || "",
    studentName: document.getElementById("modalStudentName")?.value.trim() || "",
    name: document.getElementById("modalStudentName")?.value.trim() || "",
    className: document.getElementById("modalClassName")?.value || "",
    branch: document.getElementById("modalBranch")?.value || "",
    schoolType: document.getElementById("modalSchoolType")?.value.trim() || "",
    mentor: document.getElementById("modalMentor")?.value.trim() || "",
    fatherName: document.getElementById("modalFatherName")?.value.trim() || "",
    fatherPhone: document.getElementById("modalFatherPhone")?.value.trim() || "",
    motherName: document.getElementById("modalMotherName")?.value.trim() || "",
    motherPhone: document.getElementById("modalMotherPhone")?.value.trim() || "",
    parentStatus: document.getElementById("modalParentStatus")?.value || "",
    siblingCount: document.getElementById("modalSiblingCount")?.value || "",
    illnessStatus: document.getElementById("modalIllnessStatus")?.value || "",
    illness: "",
    medicineStatus: document.getElementById("modalMedicineStatus")?.value || "",
    medicine: "",
    privateNote: document.getElementById("modalPrivateNote")?.value.trim() || "",
    firstAverage: 0,
    secondAverage: 0,
    yearAverage: 0,
    riskRate: 0,
    createdAt: new Date().toISOString()
  };
}

if (closeStudentAddModalBtn) closeStudentAddModalBtn.addEventListener("click", closeStudentAddModal);
if (cancelStudentAddModalBtn) cancelStudentAddModalBtn.addEventListener("click", closeStudentAddModal);
if (studentAddModalBackdrop) studentAddModalBackdrop.addEventListener("click", closeStudentAddModal);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && studentAddModal && !studentAddModal.classList.contains("hidden")) {
    closeStudentAddModal();
  }
});

if (studentAddMiniForm) {
  studentAddMiniForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const student = collectModalStudentData();
    const students = readStudentsForModal();

    const sameTc = students.some((item) => String(item.tc || "").trim() === student.tc && student.tc);
    if (sameTc) {
      alert("Bu T.C. ile kayıtlı bir talebe zaten var.");
      return;
    }

    students.push(student);
    writeStudentsForModal(students);

    studentAddMiniForm.reset();
    closeStudentAddModal();

    refreshAdminTableView();

    alert("Talebe kaydı eklendi.");
  });
}

/* FINAL FIX - Anasayfa Talebe Ekle butonu kesin olarak açılır pencereyi açsın */
(function () {
  function $(id) {
    return document.getElementById(id);
  }

  function getStudentsFinal() {
    if (window.SPYDataStore?.readStudents) return window.SPYDataStore.readStudents();
    try {
      return JSON.parse(localStorage.getItem(STUDENT_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function setStudentsFinal(students) {
    if (window.SPYDataStore?.safeSetStudents) return window.SPYDataStore.safeSetStudents(students);
    localStorage.setItem(STUDENT_KEY, JSON.stringify(students));
  }

  function newIdFinal() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "student-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  function todayFinal() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  window.openStudentAddModalFinal = function () {
    const modal = $("studentAddModal");
    if (!modal) {
      alert("Talebe ekleme penceresi bulunamadı.");
      return;
    }

    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    const dateInput = $("modalRegistrationDate");
    if (dateInput && !dateInput.value) dateInput.value = todayFinal();

    setTimeout(function () {
      const first = $("modalTc") || $("modalStudentName");
      if (first) first.focus();
    }, 80);
  };

  window.closeStudentAddModalFinal = function () {
    const modal = $("studentAddModal");
    if (!modal) return;

    modal.classList.add("hidden");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  };

  function refreshAdminAfterAdd() {
    refreshAdminTableView();

    // Bazı sürümlerde fonksiyon isimleri farklı olabiliyor; en garanti yenileme:
    setTimeout(function () {
      window.location.reload();
    }, 250);
  }

  document.addEventListener("DOMContentLoaded", function () {
    const addBtn = $("openAddStudentBtn");
    const modal = $("studentAddModal");
    const form = $("studentAddMiniForm");

    if (addBtn) {
      addBtn.onclick = function (event) {
        event.preventDefault();
        event.stopPropagation();
        if (typeof window.openStudentAddModalFinal === "function") {
          window.openStudentAddModalFinal();
        } else if (typeof openStudentAddModal === "function") {
          openStudentAddModal();
        } else {
          window.location.href = "talebe-form.html?new=1";
        }
        return false;
      };
    }

    const closeBtn = $("closeStudentAddModalBtn");
    const cancelBtn = $("cancelStudentAddModalBtn");
    const backdrop = $("studentAddModalBackdrop");

    if (closeBtn) closeBtn.onclick = window.closeStudentAddModalFinal;
    if (cancelBtn) cancelBtn.onclick = window.closeStudentAddModalFinal;
    if (backdrop) backdrop.onclick = window.closeStudentAddModalFinal;

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && modal && !modal.classList.contains("hidden")) {
        window.closeStudentAddModalFinal();
      }
    });

    if (form) {
      form.onsubmit = function (event) {
        event.preventDefault();

        if (!form.checkValidity()) {
          form.reportValidity();
          return false;
        }

        const student = {
          id: newIdFinal(),
          registrationDate: $("modalRegistrationDate")?.value || "",
          tc: $("modalTc")?.value.trim() || "",
          studentName: $("modalStudentName")?.value.trim() || "",
          name: $("modalStudentName")?.value.trim() || "",
          className: $("modalClassName")?.value || "",
          branch: $("modalBranch")?.value || "",
          schoolType: $("modalSchoolType")?.value.trim() || "",
          mentor: $("modalMentor")?.value.trim() || "",
          fatherName: $("modalFatherName")?.value.trim() || "",
          fatherPhone: $("modalFatherPhone")?.value.trim() || "",
          motherName: $("modalMotherName")?.value.trim() || "",
          motherPhone: $("modalMotherPhone")?.value.trim() || "",
          parentStatus: $("modalParentStatus")?.value || "",
          siblingCount: $("modalSiblingCount")?.value || "",
          illnessStatus: $("modalIllnessStatus")?.value || "",
          illness: "",
          medicineStatus: $("modalMedicineStatus")?.value || "",
          medicine: "",
          privateNote: $("modalPrivateNote")?.value.trim() || "",
          firstAverage: 0,
          secondAverage: 0,
          yearAverage: 0,
          riskRate: 0,
          createdAt: new Date().toISOString()
        };

        const students = getStudentsFinal();

        if (student.tc && students.some(function (s) { return String(s.tc || "").trim() === student.tc; })) {
          alert("Bu T.C. ile kayıtlı bir talebe zaten var.");
          return false;
        }

        students.push(student);
        setStudentsFinal(students);
        localStorage.setItem("spy_current_student_id", student.id);

        form.reset();
        window.closeStudentAddModalFinal();
        alert("Talebe kaydı eklendi.");
        refreshAdminAfterAdd();
        return false;
      };
    }
  });
})();

/* Talebe Sil artık açılır pencere olarak çalışır ve veriler Zayiat sistemine düşer. */
const studentDeleteModal = document.getElementById("studentDeleteModal");
const studentDeleteMiniForm = document.getElementById("studentDeleteMiniForm");
const closeStudentDeleteModalBtn = document.getElementById("closeStudentDeleteModalBtn");
const clearStudentDeleteModalBtn = document.getElementById("clearStudentDeleteModalBtn");
const studentDeleteModalBackdrop = document.getElementById("studentDeleteModalBackdrop");

function todayForDeleteModalInput() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function fillDeleteStudentOptions() {
  const select = document.getElementById("deleteExitStudent");
  const warning = document.getElementById("deleteExitWarning");
  if (!select) return;

  const students = getStudents();
  select.innerHTML = '<option value="">Talebe seçiniz</option>';

  students.forEach((student) => {
    const option = document.createElement("option");
    option.value = String(studentIdentifier(student) || student.id || student.tc || "");
    option.textContent = studentDisplayName(student);
    select.appendChild(option);
  });

  if (warning) {
    warning.textContent = students.length === 0 ? "Kayıtlı talebe bulunmamaktadır." : "";
  }
}

function clearStudentDeleteModalForm() {
  const form = document.getElementById("studentDeleteMiniForm");
  const dateInput = document.getElementById("deleteExitDate");
  const warning = document.getElementById("deleteExitWarning");
  if (form) form.reset();
  if (dateInput) dateInput.value = todayForDeleteModalInput();
  if (warning) warning.textContent = "";
  fillDeleteStudentOptions();
}

function openStudentDeleteModal() {
  if (!studentDeleteModal) return;
  fillDeleteStudentOptions();
  studentDeleteModal.classList.remove("hidden");
  studentDeleteModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  const dateInput = document.getElementById("deleteExitDate");
  if (dateInput && !dateInput.value) dateInput.value = todayForDeleteModalInput();

  setTimeout(() => {
    const firstInput = document.getElementById("deleteExitStudent") || document.getElementById("deleteExitDate");
    if (firstInput) firstInput.focus();
  }, 40);
}

function closeStudentDeleteModal() {
  if (!studentDeleteModal) return;
  studentDeleteModal.classList.add("hidden");
  studentDeleteModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

if (closeStudentDeleteModalBtn) closeStudentDeleteModalBtn.addEventListener("click", closeStudentDeleteModal);
if (clearStudentDeleteModalBtn) clearStudentDeleteModalBtn.addEventListener("click", clearStudentDeleteModalForm);
if (studentDeleteModalBackdrop) studentDeleteModalBackdrop.addEventListener("click", closeStudentDeleteModal);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && studentDeleteModal && !studentDeleteModal.classList.contains("hidden")) {
    closeStudentDeleteModal();
  }
});

if (studentDeleteMiniForm) {
  studentDeleteMiniForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const warning = document.getElementById("deleteExitWarning");
    const studentId = document.getElementById("deleteExitStudent")?.value || "";
    const exitDate = document.getElementById("deleteExitDate")?.value || "";
    const exitReason = document.getElementById("deleteExitReason")?.value.trim() || "";
    const staffOpinion = document.getElementById("deleteStaffOpinion")?.value.trim() || "";

    if (!studentId || !exitDate) {
      if (warning) warning.textContent = "Talebe adı ve ayrılma tarihi zorunludur.";
      return;
    }

    const students = getStudents();
    const student = students.find((item) => String(studentIdentifier(item) || item.id || item.tc || "") === String(studentId));

    if (!student) {
      if (warning) warning.textContent = "Talebe bulunamadı.";
      return;
    }

    const records = getExitRecords();
    records.push({
      ...student,
      name: studentDisplayName(student),
      exitDate,
      exitReason,
      exitNote: exitReason,
      staffOpinion,
      exitedAt: new Date().toISOString()
    });

    const activeStudents = students.filter((item) => String(studentIdentifier(item) || item.id || item.tc || "") !== String(studentId));
    saveExitRecords(records);
    window.SPYDataStore?.markStudentsDeleted?.([student.id || studentId]);
    saveStudents(activeStudents);

    const currentId = localStorage.getItem("spy_current_student_id");
    if (String(currentId || "") === String(student.id || studentId)) {
      localStorage.removeItem("spy_current_student_id");
    }

    if (warning) warning.textContent = "";
    clearStudentDeleteModalForm();
    closeStudentDeleteModal();
    renderTable();
    alert("Talebe zayiat sistemine aktarıldı.");
  });
}

window.openStudentDeleteModalFinal = openStudentDeleteModal;
window.closeStudentDeleteModalFinal = closeStudentDeleteModal;

/* Merkezi Talebe İsim Listesi bağlantısı */
function refreshAdminStudentLinkedViews() {
  try { renderTable(); } catch (error) {}
  try { fillDeleteStudentOptions(); } catch (error) {}
}
window.addEventListener("spy:student-list-changed", refreshAdminStudentLinkedViews);
window.addEventListener("storage", (event) => {
  if (event.key === STUDENT_KEY) refreshAdminStudentLinkedViews();
});
