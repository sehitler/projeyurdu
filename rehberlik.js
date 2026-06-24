if (sessionStorage.getItem("adminLoggedIn") !== "true") {
  window.location.href = "index.html";
}

const STUDENT_KEY = "spy_students";
const PERSONEL_KEY = "spy_personel_list";
const $ = (selector) => document.querySelector(selector);

let students = [];
let selectedStudentId = "";

function readStudents() {
  if (window.SPYDataStore?.readStudents) return window.SPYDataStore.readStudents();
  try {
    const data = JSON.parse(localStorage.getItem(STUDENT_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveStudents(nextStudents) {
  if (window.SPYDataStore?.safeSetStudents) {
    students = window.SPYDataStore.safeSetStudents(nextStudents);
    return;
  }
  localStorage.setItem(STUDENT_KEY, JSON.stringify(nextStudents));
  students = nextStudents;
}

function readPersonelList() {
  try {
    const data = JSON.parse(localStorage.getItem(PERSONEL_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function studentName(student = {}) {
  return student.name || student.fullName || student.studentName || student.adSoyad || student.adiSoyadi || "İsimsiz Talebe";
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));
}

function todayIso() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function ensureGuidance(student) {
  if (!student) return;
  if (!Array.isArray(student.guidanceReports)) student.guidanceReports = [];
}

function formatDate(value) {
  if (!value) return "-";
  const parts = String(value).split("-");
  if (parts.length !== 3) return value;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

function studentEtutMesulu(student = {}) {
  return student.etutMesulu || student.studyTeacher || student.etutTeacher || student.mentor || "-";
}

function latestGuidance(student) {
  ensureGuidance(student);
  if (!student.guidanceReports.length) return null;
  return [...student.guidanceReports].sort((a, b) =>
    String(b.date || b.guidanceDate || "").localeCompare(String(a.date || a.guidanceDate || ""))
  )[0] || null;
}

function latestGuidanceDate(student) {
  const latest = latestGuidance(student);
  return latest?.date || latest?.guidanceDate || "";
}

function latestGuidanceText(student) {
  const latest = latestGuidance(student);
  if (!latest) return "-";
  return latest.summary || latest.note || latest.notes || latest.description || "Rehberlik kaydı var";
}

function personelDuties(item = {}) {
  if (Array.isArray(item.duties) && item.duties.length) return item.duties.filter(Boolean);
  if (item.duty) return [item.duty];
  return [];
}

function fillRehberlikPersonelSelect(selectedValue = "") {
  const select = $("#rehberlikPersonel");
  if (!select) return;

  const list = readPersonelList();
  const options = ['<option value="">Personel seçiniz</option>'];

  list.forEach((item) => {
    const name = String(item.name || "").trim();
    if (!name) return;
    const selected = name === selectedValue ? " selected" : "";
    options.push(`<option value="${escapeHtml(name)}"${selected}>${escapeHtml(name)}</option>`);
  });

  if (selectedValue && !list.some((item) => String(item.name || "").trim() === selectedValue)) {
    options.push(`<option value="${escapeHtml(selectedValue)}" selected>${escapeHtml(selectedValue)}</option>`);
  }

  select.innerHTML = options.join("");
  updateRehberlikPersonelDuty();
}

function getSelectedPersonelInfo() {
  const selectedName = $("#rehberlikPersonel")?.value || "";
  const list = readPersonelList();
  return list.find((item) => String(item.name || "").trim() === selectedName) || null;
}

function updateRehberlikPersonelDuty() {
  const personel = getSelectedPersonelInfo();
  const dutyText = personel ? personelDuties(personel).join(", ") : "";
  const dutyInput = $("#rehberlikPersonelDuty");
  if (dutyInput) dutyInput.value = dutyText;
}

function getSelectedStudent() {
  students = readStudents();
  return students.find((item) => item.id === selectedStudentId);
}

function renderRehberlikList() {
  const body = $("#rehberlikListBody");
  if (!body) return;

  students = readStudents();
  body.innerHTML = "";

  if (!students.length) {
    body.innerHTML = `<tr><td colspan="8" class="rehberlik-empty-row">Henüz talebe kaydı yok.</td></tr>`;
    return;
  }

  students.forEach((student, index) => {
    ensureGuidance(student);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td class="rehberlik-student-name">${escapeHtml(studentName(student))}</td>
      <td>${escapeHtml(student.className || "-")}</td>
      <td>${escapeHtml(studentEtutMesulu(student))}</td>
      <td>${formatDate(latestGuidanceDate(student))}</td>
      <td>
        <span class="${student.guidanceReports.length > 2 ? "rehberlik-count-warning" : "rehberlik-count-normal"}">
          ${student.guidanceReports.length > 2 ? "⚠ " : ""}${student.guidanceReports.length}
        </span>
      </td>
      <td><button class="rehberlik-row-button" type="button" data-rehberlik-view="${escapeHtml(student.id || "")}">Rehberlik Rapor</button></td>
      <td><button class="rehberlik-create-button" type="button" data-rehberlik-create="${escapeHtml(student.id || "")}">Rapor Oluştur</button></td>
    `;
    body.appendChild(tr);
  });
}

function renderRehberlikReports(student) {
  const list = $("#rehberlikReportList");
  if (!list) return;

  ensureGuidance(student);

  $("#rehberlikStudentInfo").textContent = student
    ? `${studentName(student)} · ${student.className || "-"}`
    : "Talebe seçilmedi.";

  if (!student || !student.guidanceReports.length) {
    list.innerHTML = `
      <div class="rehberlik-empty-state">
        <strong>Kayıtlı rehberlik raporu bulunamadı.</strong>
        <span>Bu talebe için henüz rehberlik kaydı yok.</span>
      </div>
    `;
    return;
  }

  const sorted = [...student.guidanceReports].sort((a, b) =>
    String(a.date || a.guidanceDate || "").localeCompare(String(b.date || b.guidanceDate || ""))
  );

  list.innerHTML = sorted.map((report, index) => `
    <article class="rehberlik-report-card">
      <div class="rehberlik-report-date">
        <strong>${index + 1}. Rehberlik Tarihi</strong>
        <span>${formatDate(report.date || report.guidanceDate || "")}</span>
      </div>
      <div class="rehberlik-report-note">
        <strong>Rehberlik Bilgileri</strong>
        <div class="rehberlik-report-meta">
          <span>Personel: ${escapeHtml(report.personel || "-")}</span>
          <span>Görev: ${escapeHtml(report.personelDuty || "-")}</span>
          <span>Görüşme Türü: ${escapeHtml(report.meetingType || "-")}</span>
          <span>Takip: ${escapeHtml(report.followStatus || "-")}</span>
          <span>Risk: ${escapeHtml(report.riskRate || "-")}</span>
          <span>Puan: ${escapeHtml(report.score ?? "0")}</span>
        </div>
        <strong>Görüşme Bilgisi</strong>
        <p>${escapeHtml(report.summary || report.note || report.notes || report.description || "-")}</p>
      </div>
    </article>
  `).join("");
}

function openRehberlikModal(studentId = "") {
  selectedStudentId = studentId || "";
  students = readStudents();
  const student = students.find((item) => item.id === selectedStudentId);
  renderRehberlikReports(student);

  const modal = $("#rehberlikModal");
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("rehberlik-modal-open");
}

function closeRehberlikModal() {
  const modal = $("#rehberlikModal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("rehberlik-modal-open");
  selectedStudentId = "";
}

function clearRehberlikAddForm() {
  const selectedStudent = getSelectedStudent();
  $("#rehberlikDate").value = todayIso();
  fillRehberlikPersonelSelect("");
  updateRehberlikPersonelDuty();
  $("#rehberlikType").value = "Genel Görüşme";
  $("#rehberlikFollowStatus").value = "Genel Takip";
  $("#rehberlikRiskRate").value = "Normal";
  $("#rehberlikScore").value = "0";
  $("#rehberlikNote").value = "";

  $("#rehberlikAddStudentInfo").textContent = selectedStudent
    ? `${studentName(selectedStudent)} · ${selectedStudent.className || "-"}`
    : "Talebe seçilmedi.";
}

function openRehberlikAddModal() {
  const student = getSelectedStudent();
  if (!student) {
    alert("Görüşme eklemek için önce talebe seçiniz.");
    return;
  }

  clearRehberlikAddForm();

  const modal = $("#rehberlikAddModal");
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("rehberlik-add-modal-open");
}

function closeRehberlikAddModal() {
  const modal = $("#rehberlikAddModal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("rehberlik-add-modal-open");
}

function saveRehberlikAddForm() {
  students = readStudents();
  const student = students.find((item) => item.id === selectedStudentId);
  if (!student) {
    alert("Görüşme eklemek için önce talebe seçiniz.");
    return;
  }

  ensureGuidance(student);

  const personelInfo = getSelectedPersonelInfo();
  const personelDutiesText = $("#rehberlikPersonelDuty")?.value.trim() || (personelInfo ? personelDuties(personelInfo).join(", ") : "");
  const scoreRaw = Number($("#rehberlikScore")?.value || 0);
  const score = Math.max(0, Math.min(100, Number.isFinite(scoreRaw) ? scoreRaw : 0));
  const note = $("#rehberlikNote")?.value.trim() || "";

  if (!note) {
    alert("Görüşme bilgisi boş bırakılamaz.");
    return;
  }

  student.guidanceReports.push({
    id: globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : String(Date.now() + Math.random()),
    date: $("#rehberlikDate")?.value || todayIso(),
    personel: $("#rehberlikPersonel")?.value.trim() || "",
    personelDuty: personelDutiesText,
    meetingType: $("#rehberlikType")?.value || "Genel Görüşme",
    followStatus: $("#rehberlikFollowStatus")?.value || "Genel Takip",
    riskRate: $("#rehberlikRiskRate")?.value || "Normal",
    score,
    note,
    createdAt: new Date().toISOString()
  });

  saveStudents(students);
  closeRehberlikAddModal();
  renderRehberlikReports(student);
  renderRehberlikList();
}

document.addEventListener("click", (event) => {
  const createButton = event.target.closest("[data-rehberlik-create]");
  if (createButton) {
    event.preventDefault();
    event.stopPropagation();
    selectedStudentId = createButton.dataset.rehberlikCreate || "";
    openRehberlikModal(selectedStudentId);
    openRehberlikAddModal();
    return;
  }

  const viewButton = event.target.closest("[data-rehberlik-view]");
  if (viewButton) {
    event.preventDefault();
    event.stopPropagation();
    openRehberlikModal(viewButton.dataset.rehberlikView || "");
    return;
  }

  const addButton = event.target.closest("#rehberlikAddBtn");
  if (addButton) {
    event.preventDefault();
    event.stopPropagation();
    openRehberlikAddModal();
    return;
  }

  const closeButton = event.target.closest("#rehberlikCloseBtn");
  if (closeButton) {
    event.preventDefault();
    closeRehberlikModal();
    return;
  }

  const addCloseButton = event.target.closest("#rehberlikAddCloseBtn");
  if (addCloseButton) {
    event.preventDefault();
    closeRehberlikAddModal();
    return;
  }

  const reportBackdrop = event.target.closest("#rehberlikBackdrop");
  if (reportBackdrop) {
    event.preventDefault();
    closeRehberlikModal();
    return;
  }

  const addBackdrop = event.target.closest("#rehberlikAddBackdrop");
  if (addBackdrop) {
    event.preventDefault();
    closeRehberlikAddModal();
    return;
  }

  const clearButton = event.target.closest("#rehberlikClearBtn");
  if (clearButton) {
    event.preventDefault();
    if (confirm("Rehberlik formu temizlensin mi?")) clearRehberlikAddForm();
    return;
  }

  const saveButton = event.target.closest("#rehberlikSaveBtn");
  if (saveButton) {
    event.preventDefault();
    saveRehberlikAddForm();
  }
});

document.addEventListener("change", (event) => {
  const personelSelect = event.target.closest("#rehberlikPersonel");
  if (personelSelect) updateRehberlikPersonelDuty();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  const addModal = $("#rehberlikAddModal");
  if (addModal && !addModal.classList.contains("hidden")) {
    closeRehberlikAddModal();
    return;
  }

  const modal = $("#rehberlikModal");
  if (modal && !modal.classList.contains("hidden")) {
    closeRehberlikModal();
  }
});

document.addEventListener("DOMContentLoaded", renderRehberlikList);
renderRehberlikList();

/* Merkezi Talebe İsim Listesi bağlantısı */
function refreshRehberlikFromStudentMasterList() {
  try { renderRehberlikList(); } catch (error) {}
}
window.addEventListener("spy:student-list-changed", refreshRehberlikFromStudentMasterList);
window.addEventListener("storage", (event) => {
  if (event.key === STUDENT_KEY) refreshRehberlikFromStudentMasterList();
});
