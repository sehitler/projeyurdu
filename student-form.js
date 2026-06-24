if (sessionStorage.getItem("adminLoggedIn") !== "true") {
  window.location.href = "index.html";
}

const STUDENT_KEY = "spy_students";
const EXIT_KEY = "spy_exit_students";
const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(window.location.search);
const editId = params.get("id");
let activeEditId = editId || "";
const newMode = params.get("new") === "1";
const listMode = !editId && !newMode;

if (editId) localStorage.setItem("spy_current_student_id", editId);

const fields = {
  tc: $("#tc"),
  studentName: $("#studentName"),
  registrationDate: $("#registrationDate"),
  className: $("#className"),
  branch: $("#branch"),
  schoolType: $("#schoolType"),
  mentor: $("#mentor"),
  fatherName: $("#fatherName"),
  motherName: $("#motherName"),
  fatherPhone: $("#fatherPhone"),
  motherPhone: $("#motherPhone"),
  parentStatus: $("#parentStatus"),
  siblingCount: $("#siblingCount"),
  illnessStatus: $("#illnessStatus"),
  illness: $("#illness"),
  medicineStatus: $("#medicineStatus"),
  medicine: $("#medicine"),
  privateNote: $("#privateNote")
};

const fieldNames = {
  tc: "T.C.",
  studentName: "Talebe Adı Soyadı",
  registrationDate: "Talebe Kayıt Tarihi",
  className: "Sınıfı",
  branch: "Şubesi",
  schoolType: "Okul Adı",
  mentor: "Etüt Mesulü",
  fatherName: "Baba Adı Soyadı",
  motherName: "Anne Adı Soyadı",
  fatherPhone: "Baba İletişim",
  motherPhone: "Anne İletişim",
  parentStatus: "Anne Baba Durumu",
  siblingCount: "Kardeş Sayısı",
  illnessStatus: "Geçirdiği Rahatsızlık",
  illness: "Rahatsızlık Açıklaması",
  medicineStatus: "Sürekli Kullandığı İlaç",
  medicine: "İlaç Açıklaması",
  privateNote: " Not"
};

const fieldOrder = [
  "registrationDate",
  "tc",
  "studentName",
  "className",
  "branch",
  "schoolType",
  "mentor",
  "fatherName",
  "fatherPhone",
  "motherName",
  "motherPhone",
  "parentStatus",
  "siblingCount",
  "illnessStatus",
  "illness",
  "medicineStatus",
  "medicine"
];

const excelOrder = [...fieldOrder, "privateNote"];

const titleCaseFields = [
  "studentName",
  "mentor",
  "fatherName",
  "motherName",
  "illness",
  "medicine",
  "privateNote"
];

const phoneFields = ["fatherPhone", "motherPhone"];
const lockedWhenEditing = Boolean(activeEditId);
let formUnlocked = !lockedWhenEditing;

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
  localStorage.setItem(EXIT_KEY, JSON.stringify(Array.isArray(records) ? records : []));
}

function studentIdentifier(student) {
  return student?.id || student?.tc || student?.name || student?.fullName || "";
}

function studentDisplayName(student) {
  return student?.name || student?.fullName || student?.studentName || student?.adSoyad || student?.adiSoyadi || "-";
}

function normalizeTc(value) {
  return value.replace(/\D/g, "").slice(0, 11);
}

function normalizePhone(value) {
  return String(value || "").replace(/\D/g, "").slice(0, 12);
}

function getValue(key) {
  return fields[key] ? fields[key].value.trim() : "";
}

function setValue(key, value) {
  if (fields[key]) fields[key].value = value || "";
}

function todayISODate() {
  return new Date().toISOString().slice(0, 10);
}

function normalizeDateOnly(value) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function calculateRegisteredDays(value) {
  const normalized = normalizeDateOnly(value);
  if (!normalized) return 0;

  const start = new Date(`${normalized}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diff = today.getTime() - start.getTime();
  if (!Number.isFinite(diff)) return 0;
  return Math.max(0, Math.floor(diff / 86400000));
}

function updateRegisteredDays() {
  const output = $("#registeredDays");
  if (!output) return;
  const days = calculateRegisteredDays(getValue("registrationDate"));
  output.value = `${days} Gün`;
}

function defaultRegistrationDate(existing = {}) {
  return normalizeDateOnly(existing.registrationDate || existing.createdAt) || todayISODate();
}

function formatDisplayDate(value) {
  const normalized = normalizeDateOnly(value);
  if (!normalized) return "-";
  const [year, month, day] = normalized.split("-");
  return `${day}.${month}.${year}`;
}

function getStudentRegistrationDate(student = {}) {
  return normalizeDateOnly(student.registrationDate || student.createdAt) || todayISODate();
}

function applyStudentListModeTitle() {
  if (!listMode) return;

  const panelTitle = document.querySelector("#studentInfoListPanel h2");
  const panelDesc = document.querySelector("#studentInfoListPanel p");

  if (panelTitle) panelTitle.textContent = "Talebe Listesi";
  if (panelDesc) panelDesc.textContent = "";
}

function applyStudentAddModeTitle() {
  if (!newMode) return;

  const title = document.querySelector("#studentInfoForm .form-title h2");
  const desc = document.querySelector("#studentInfoForm .form-title p");

  if (title) title.textContent = "Talebe Kayıt Formu";
  if (desc) desc.textContent = "Yeni talebe kaydı için istenilen verileri doldurunuz.";
}

function studentDurationTier(index, total) {
  if (total <= 1) return "high";
  if (total === 2) return index === 0 ? "high" : "mid";
  if (total === 3) return ["high", "mid", "low"][index] || "low";
  const ratio = index / Math.max(1, total - 1);
  if (ratio <= 0.33) return "high";
  if (ratio <= 0.66) return "mid";
  return "low";
}

function ensureStudentSheetOverlay() {
  let overlay = document.querySelector("#studentFormSheetOverlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "studentFormSheetOverlay";
    overlay.className = "student-form-sheet-overlay hidden";
    document.body.appendChild(overlay);
    overlay.addEventListener("click", closeStudentFormSheet);
  }
  return overlay;
}

function resetStudentFormForNew() {
  const form = $("#studentInfoForm");
  form?.reset();
  if (fields.registrationDate) fields.registrationDate.value = todayISODate();
  applyConditionalFields();
  updateRegisteredDays();
  formUnlocked = true;
  setFormLocked(false);
  $("#enableEditBtn")?.classList.add("hidden");
  $("#topEnableEditBtn")?.classList.add("hidden");
  $("#bottomEnableEditBtn")?.classList.add("hidden");
  const title = document.querySelector("#studentInfoForm .form-title h2");
  const desc = document.querySelector("#studentInfoForm .form-title p");
  if (title) title.textContent = "Talebe Bilgi Formu";
  if (desc) desc.textContent = "Yeni talebe kaydı için istenilen verileri doldurunuz.";
  showWarning("");
  fields.tc?.focus();
}

function showStudentFormSheet() {
  const form = $("#studentInfoForm");
  if (!form) return false;

  ensureStudentSheetOverlay().classList.remove("hidden");
  form.classList.remove("hidden");
  document.body.classList.add("student-sheet-open");
  $("#studentSheetCloseBtn")?.classList.remove("hidden");
  return true;
}

function openStudentFormSheet() {
  if (!listMode) {
    window.location.href = "talebe-form.html?new=1";
    return;
  }

  activeEditId = "";
  if (!showStudentFormSheet()) return;
  resetStudentFormForNew();
}

function openStudentEditMenu(studentId) {
  if (!studentId) return;

  if (!listMode) {
    window.location.href = `talebe-form.html?id=${encodeURIComponent(studentId)}`;
    return;
  }

  activeEditId = studentId;
  if (!showStudentFormSheet()) return;

  formUnlocked = false;
  fillFormForEdit(studentId);
  setFormLocked(true);

  $("#enableEditBtn")?.classList.remove("hidden");
  $("#topEnableEditBtn")?.classList.remove("hidden");
  $("#bottomEnableEditBtn")?.classList.remove("hidden");
  $("#studentSheetCloseBtn")?.classList.remove("hidden");

  const title = document.querySelector("#studentInfoForm .form-title h2");
  const desc = document.querySelector("#studentInfoForm .form-title p");
  const student = getStudents().find((item) => item.id === studentId);

  if (title) title.textContent = "Talebe Bilgi Menüsü";
  if (desc) desc.textContent = student ? `${student.name || "Talebe"} bilgileri` : "Talebe bilgileri";

  showWarning("Talebe bilgisi açılır menüde açıldı.");
}

function closeStudentFormSheet() {
  if (!listMode) return;
  const form = $("#studentInfoForm");
  ensureStudentSheetOverlay().classList.add("hidden");
  document.body.classList.remove("student-sheet-open");
  $("#studentSheetCloseBtn")?.classList.add("hidden");
  $("#topEnableEditBtn")?.classList.add("hidden");
  $("#bottomEnableEditBtn")?.classList.add("hidden");
  form?.classList.add("hidden");
  activeEditId = "";
  formUnlocked = true;
}

function parentNameForList(student = {}) {
  const father = student.fatherName || "";
  const mother = student.motherName || "";
  const status = student.parentStatus || "";

  if (status.includes("Baba Vefat")) return mother || father || "-";
  if (status.includes("Anne Vefat")) return father || mother || "-";
  if (father && mother) return `${father} / ${mother}`;
  return father || mother || "-";
}

function renderStudentInfoList() {
  const panel = $("#studentInfoListPanel");
  const form = $("#studentInfoForm");
  if (!panel || !form) return;

  panel.classList.toggle("hidden", !listMode);
  form.classList.toggle("hidden", listMode && !document.body.classList.contains("student-sheet-open"));

  if (!listMode) return;

  const body = $("#studentInfoListBody");
  const empty = $("#studentInfoEmpty");
  const students = getStudents()
    .map((student) => {
      const registrationDate = getStudentRegistrationDate(student);
      const days = calculateRegisteredDays(registrationDate);
      return { ...student, __registrationDate: registrationDate, __days: days };
    })
    .sort((a, b) => (b.__days - a.__days) || String(a.name || "").localeCompare(String(b.name || ""), "tr"));

  body.innerHTML = "";
  empty?.classList.toggle("hidden", students.length > 0);

  students.forEach((student, index) => {
    const days = student.__days;
    const tier = studentDurationTier(index, students.length);

    const tr = document.createElement("tr");
    tr.className = `student-info-click-row duration-tier-${tier}`;
    tr.tabIndex = 0;
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td><button class="student-info-name-button" type="button">${student.name || "-"}</button></td>
      <td>${student.className || "-"}</td>
      <td>${parentNameForList(student)}</td>
      <td>${student.mentor || "-"}</td>
      <td>${formatDisplayDate(student.__registrationDate)}</td>
      <td><span class="registration-day-pill registration-day-pill-${tier}">${days} Gün</span></td>
    `;

    const open = () => {
      openStudentEditMenu(student.id);
    };

    tr.addEventListener("click", open);
    tr.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });

    body.appendChild(tr);
  });
}

function deleteStudentFromListButtonClick() {
  if (!listMode) return;
  openStudentDeleteModalFromList();
}

function makeId() {
  return globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : String(Date.now());
}

function hasLetter(text) {
  return /[A-Za-zÇĞİÖŞÜçğıöşü]/.test(text);
}

function wordToTitle(word) {
  if (!hasLetter(word)) return word;

  const firstIndex = word.search(/[A-Za-zÇĞİÖŞÜçğıöşü]/);
  if (firstIndex < 0) return word;

  const before = word.slice(0, firstIndex);
  const first = word.charAt(firstIndex).toLocaleUpperCase("tr-TR");
  const after = word.slice(firstIndex + 1).toLocaleLowerCase("tr-TR");

  return before + first + after;
}

function toTitleCaseText(text) {
  return text
    .split(/(\s+)/)
    .map((part) => /\s+/.test(part) ? part : wordToTitle(part))
    .join("");
}

function isTitleCaseText(text) {
  if (!hasLetter(text)) return true;
  return text === toTitleCaseText(text);
}

function showWarning(message) {
  let toast = document.querySelector("#formInlineWarning");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "formInlineWarning";
    toast.className = "form-inline-warning";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");

  const warning = $("#formWarning");
  if (warning) warning.textContent = "";

  clearTimeout(window.__formWarningTimer);
  window.__formWarningTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

function activeOrder() {
  const order = [...fieldOrder];

  if (getValue("illnessStatus") !== "Var") {
    const index = order.indexOf("illness");
    if (index >= 0) order.splice(index, 1);
  }

  if (getValue("medicineStatus") !== "Var") {
    const index = order.indexOf("medicine");
    if (index >= 0) order.splice(index, 1);
  }

  return order;
}

function previousEmptyKey(currentKey) {
  const order = activeOrder();
  const currentIndex = order.indexOf(currentKey);
  if (currentIndex <= 0) return "";

  for (let i = 0; i < currentIndex; i++) {
    const key = order[i];
    if (!getValue(key)) return key;
  }

  return "";
}

function applyConditionalFields() {
  const illnessIsVisible = getValue("illnessStatus") === "Var";
  const medicineIsVisible = getValue("medicineStatus") === "Var";

  $("#illnessDetailBox").classList.toggle("hidden", !illnessIsVisible);
  $("#medicineDetailBox").classList.toggle("hidden", !medicineIsVisible);

  fields.illness.required = illnessIsVisible;
  fields.medicine.required = medicineIsVisible;

  if (!illnessIsVisible) fields.illness.value = "";
  if (!medicineIsVisible) fields.medicine.value = "";
}

function fillFormForEdit(targetId = activeEditId) {
  if (!targetId) return;

  const student = getStudents().find((item) => item.id === targetId);
  if (!student) return;

  activeEditId = targetId;
  localStorage.setItem("spy_current_student_id", targetId);

  setValue("tc", student.tc);
  setValue("studentName", student.name);
  setValue("registrationDate", defaultRegistrationDate(student));
  updateRegisteredDays();
  setValue("className", student.className);
  setValue("branch", student.branch);
  setValue("schoolType", student.schoolType);
  setValue("mentor", student.mentor);
  setValue("fatherName", student.fatherName);
  setValue("motherName", student.motherName);
  setValue("fatherPhone", student.fatherPhone);
  setValue("motherPhone", student.motherPhone);
  setValue("parentStatus", student.parentStatus);
  setValue("siblingCount", student.siblingCount);

  const hasIllness = student.illnessStatus || (student.illness ? "Var" : "Yok");
  const hasMedicine = student.medicineStatus || (student.medicine ? "Var" : "Yok");

  setValue("illnessStatus", hasIllness);
  setValue("illness", student.illness);
  setValue("medicineStatus", hasMedicine);
  setValue("medicine", student.medicine);
  setValue("privateNote", student.privateNote);

  applyConditionalFields();
}

function setFormLocked(locked) {
  Object.values(fields).forEach((field) => {
    if (field) field.disabled = locked;
  });

  const saveButton = document.querySelector(".save-button");
  const clearButton = $("#clearBtn");

  if (saveButton) {
    saveButton.disabled = false;
    saveButton.removeAttribute("disabled");
  }
  if (clearButton) {
    clearButton.disabled = false;
    clearButton.removeAttribute("disabled");
  }

  document.body.classList.toggle("form-locked", locked);
}

function validateRequiredFields() {
  for (const key of activeOrder()) {
    const value = getValue(key);
    if (!value) return `${fieldNames[key]} Girmediniz.`;
  }

  if (getValue("tc").length !== 11) {
    return "T.C. 11 Haneli Olmalıdır.";
  }

  for (const key of phoneFields) {
    const digits = getValue(key).replace(/\D/g, "");
    if (!/^90\d{10}$/.test(digits)) {
      fields[key].value = "";
      return `${fieldNames[key]} İçin Lütfen 9 Rakamıyla Ve 0 Kullanarak Telefon Numarası Giriniz.`;
    }
  }

  return "";
}

function validateTitleCase() {
  for (const key of titleCaseFields) {
    const value = getValue(key);
    if (!value) continue;

    if (!isTitleCaseText(value)) {
      return `${fieldNames[key]} İçin Lütfen İlk Harf Büyük, Sonraki Harfler Küçük Olacak Şekilde Yazınız.`;
    }
  }

  return "";
}

function collectStudent(existing = {}) {
  const tc = normalizeTc(fields.tc.value);

  return {
    ...existing,
    id: existing.id || makeId(),
    tc,
    name: getValue("studentName"),
    registrationDate: normalizeDateOnly(getValue("registrationDate")) || todayISODate(),
    registeredDays: calculateRegisteredDays(getValue("registrationDate")),
    className: getValue("className"),
    branch: getValue("branch"),
    schoolType: getValue("schoolType"),
    mentor: getValue("mentor"),
    fatherName: getValue("fatherName"),
    motherName: getValue("motherName"),
    fatherPhone: getValue("fatherPhone"),
    motherPhone: getValue("motherPhone"),
    parentStatus: getValue("parentStatus"),
    siblingCount: getValue("siblingCount"),
    illnessStatus: getValue("illnessStatus"),
    illness: getValue("illness"),
    medicineStatus: getValue("medicineStatus"),
    medicine: getValue("medicine"),
    privateNote: getValue("privateNote"),

    firstTerm: existing.firstTerm ?? 0,
    secondTerm: existing.secondTerm ?? 0,
    yearAverage: existing.yearAverage ?? 0,
    grades: existing.grades || { term1: [], term2: [] },

    parentUsername: tc,
    parentPassword: "123456",
    studentUsername: `t${tc}`,
    studentPassword: tc.slice(-6),
    createdAt: existing.createdAt || `${normalizeDateOnly(getValue("registrationDate")) || todayISODate()}T00:00:00.000Z`,
    updatedAt: new Date().toISOString()
  };
}

function csvEscape(value) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

function csvHeaders() {
  return excelOrder.map((key) => fieldNames[key]);
}

function createCsvFromForm() {
  const values = excelOrder.map((key) => getValue(key));
  return "\ufeff" + csvHeaders().map(csvEscape).join(";") + "\n" + values.map(csvEscape).join(";");
}

function downloadFile(filename, content) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function parseCsvLine(line) {
  const result = [];
  let value = "";
  let inside = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"' && inside && next === '"') {
      value += '"';
      i++;
    } else if (char === '"') {
      inside = !inside;
    } else if ((char === ";" || char === ",") && !inside) {
      result.push(value);
      value = "";
    } else {
      value += char;
    }
  }

  result.push(value);
  return result;
}

function importCsvText(text) {
  const lines = text.replace(/^\ufeff/, "").split(/\r?\n/).filter(Boolean);

  if (lines.length < 2) {
    showWarning("Excel Dosyasında Veri Bulunamadı.");
    return;
  }

  const values = parseCsvLine(lines[1]);
  excelOrder.forEach((key, index) => setValue(key, values[index] || ""));
  if (!getValue("registrationDate")) setValue("registrationDate", todayISODate());
  updateRegisteredDays();
  applyConditionalFields();
  showWarning("Excel Verisi Forma Aktarıldı.");
}

function setupExcelButtons() {
  // Excel butonları kaldırıldı.
}

$("#newStudentFromListBtn")?.addEventListener("click", openStudentFormSheet);

/* Talebe Sil: sağdan açılan menü */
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

function openStudentDeleteModalFromList() {
  if (!listMode) return;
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

function closeStudentDeleteModalFromList() {
  if (!studentDeleteModal) return;
  studentDeleteModal.classList.add("hidden");
  studentDeleteModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

if (closeStudentDeleteModalBtn) closeStudentDeleteModalBtn.addEventListener("click", closeStudentDeleteModalFromList);
if (clearStudentDeleteModalBtn) clearStudentDeleteModalBtn.addEventListener("click", clearStudentDeleteModalForm);
if (studentDeleteModalBackdrop) studentDeleteModalBackdrop.addEventListener("click", closeStudentDeleteModalFromList);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && studentDeleteModal && !studentDeleteModal.classList.contains("hidden")) {
    closeStudentDeleteModalFromList();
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
    closeStudentDeleteModalFromList();
    renderStudentInfoList();
    showWarning("Talebe zayiat sistemine aktarıldı.");
  });
}

window.openStudentDeleteModalFromList = openStudentDeleteModalFromList;
window.closeStudentDeleteModalFromList = closeStudentDeleteModalFromList;

$("#deleteStudentFromListBtn")?.addEventListener("click", deleteStudentFromListButtonClick);
$("#studentSheetCloseBtn")?.addEventListener("click", closeStudentFormSheet);

fields.tc.addEventListener("input", () => {
  fields.tc.value = normalizeTc(fields.tc.value);
});

fields.registrationDate?.addEventListener("change", updateRegisteredDays);
fields.registrationDate?.addEventListener("input", updateRegisteredDays);

phoneFields.forEach((key) => {
  fields[key].addEventListener("input", () => {
    fields[key].value = normalizePhone(fields[key].value);
  });
});

["illnessStatus", "medicineStatus"].forEach((key) => {
  fields[key].addEventListener("change", applyConditionalFields);
});

[...activeOrder(), "privateNote"].forEach((key) => {
  const field = fields[key];
  if (!field) return;

  field.addEventListener("focus", () => {
    if (!formUnlocked) return;

    const prev = previousEmptyKey(key);
    if (prev) {
      showWarning(`${fieldNames[prev]} Doldurmadan Bu Kısmı Dolduramazsınız.`);
      fields[prev].focus();
    }
  });

  field.addEventListener("input", () => {
    if (!formUnlocked) return;

    const prev = previousEmptyKey(key);
    if (prev) {
      showWarning(`${fieldNames[prev]} Doldurmadan Bu Kısmı Dolduramazsınız.`);
      field.value = "";
      fields[prev].focus();
    }
  });
});

titleCaseFields.forEach((key) => {
  const field = fields[key];
  if (!field) return;

  field.addEventListener("blur", () => {
    const value = field.value.trim();

    if (value && !isTitleCaseText(value)) {
      field.value = "";
      showWarning("Lütfen İlk Harf Büyük, Sonraki Harfler Küçük Olacak Şekilde Yazınız.");
      field.focus();
    }
  });

  field.addEventListener("change", () => {
    const value = field.value.trim();
    if (value && !isTitleCaseText(value)) {
      field.value = "";
      showWarning("Lütfen İlk Harf Büyük, Sonraki Harfler Küçük Olacak Şekilde Yazınız.");
      field.focus();
    }
  });
});

/* title-case-change-clear */

const enableButton = $("#enableEditBtn");
const topEnableButton = $("#topEnableEditBtn");
const bottomEnableButton = $("#bottomEnableEditBtn");

const unlockStudentFormForEdit = () => {
  formUnlocked = true;
  setFormLocked(false);
  enableButton?.classList.add("hidden");
  topEnableButton?.classList.add("hidden");
  bottomEnableButton?.classList.add("hidden");
  showWarning("Form güncellemeye açıldı.");
  fields.studentName?.focus();
};

if (enableButton) {
  enableButton.classList.toggle("hidden", !activeEditId);
  enableButton.addEventListener("click", unlockStudentFormForEdit);
}

if (topEnableButton) {
  topEnableButton.classList.toggle("hidden", !activeEditId);
  topEnableButton.addEventListener("click", unlockStudentFormForEdit);
}

if (bottomEnableButton) {
  bottomEnableButton.classList.toggle("hidden", !activeEditId);
  bottomEnableButton.addEventListener("click", unlockStudentFormForEdit);
}

const clearBtn = $("#clearBtn");
if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    if (!formUnlocked) {
      showWarning("Güncelleme Butonuna Basmadan Temizleme Yapılamaz.");
      return;
    }
    $("#studentInfoForm").reset();
    applyConditionalFields();
    showWarning("");
  });
}

$("#studentInfoForm").addEventListener("submit", (event) => {
  event.preventDefault();

  if (!formUnlocked) {
    showWarning("Güncelleme Butonuna Basmadan Değişiklik Yapılamaz.");
    return;
  }

  fields.tc.value = normalizeTc(fields.tc.value);

  const requiredError = validateRequiredFields();
  if (requiredError) {
    showWarning(requiredError);
    return;
  }

  const titleError = validateTitleCase();
  if (titleError) {
    showWarning(titleError);
    return;
  }

  const tc = normalizeTc(fields.tc.value);
  const students = getStudents();
  const duplicate = students.some((student) => student.tc === tc && student.id !== activeEditId);

  if (duplicate) {
    showWarning("Bu T.C. İle Kayıt Bulunmaktadır.");
    return;
  }

  const existingIndex = students.findIndex((student) => student.id === activeEditId);
  const existing = existingIndex >= 0 ? students[existingIndex] : {};
  const savedStudent = collectStudent(existing);

  if (existingIndex >= 0) students[existingIndex] = savedStudent;
  else students.push(savedStudent);

  saveStudents(students);
  localStorage.setItem("spy_current_student_id", savedStudent.id);
  if (listMode) {
    closeStudentFormSheet();
    renderStudentInfoList();
  }
  /* v97.8: kayıt sonrası aynı sayfada kal */
});

fillFormForEdit(activeEditId);
if (!editId && fields.registrationDate && !fields.registrationDate.value) {
  fields.registrationDate.value = "";
}
updateRegisteredDays();
applyConditionalFields();
renderStudentInfoList();
applyStudentListModeTitle();
applyStudentAddModeTitle();
setFormLocked(lockedWhenEditing);
setupExcelButtons();

/* v28 Talebe Ekle Hero Butonu */
document.querySelector("#heroAddStudentBtn")?.addEventListener("click", () => {
  if (listMode) openStudentFormSheet();
  else window.location.href = "talebe-form.html?new=1";
});

/* v97.8 Kayıt sonrası aynı sayfada kalındığını gösteren küçük bildirim */
function showSaveStayNotice(message = "Kayıt edildi.") {
  let notice = document.querySelector("#saveStayNotice");
  if (!notice) {
    notice = document.createElement("div");
    notice.id = "saveStayNotice";
    notice.textContent = message;
    notice.style.position = "fixed";
    notice.style.right = "18px";
    notice.style.bottom = "18px";
    notice.style.zIndex = "9999";
    notice.style.background = "#0f9f8f";
    notice.style.color = "#fff";
    notice.style.padding = "10px 14px";
    notice.style.borderRadius = "12px";
    notice.style.fontWeight = "800";
    notice.style.boxShadow = "none";
    document.body.appendChild(notice);
  }
  notice.textContent = message;
  notice.style.display = "block";
  clearTimeout(window.__saveStayNoticeTimer);
  window.__saveStayNoticeTimer = setTimeout(() => {
    notice.style.display = "none";
  }, 1600);
}

/* Merkezi Talebe İsim Listesi bağlantısı */
function refreshStudentFormMasterList() {
  try {
    if (listMode) renderStudentInfoList();
  } catch (error) {}
}
window.addEventListener("spy:student-list-changed", refreshStudentFormMasterList);
window.addEventListener("storage", (event) => {
  if (event.key === STUDENT_KEY) refreshStudentFormMasterList();
});
