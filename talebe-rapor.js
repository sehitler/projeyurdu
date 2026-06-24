if (sessionStorage.getItem("adminLoggedIn") !== "true") {
  window.location.href = "index.html";
}

const STUDENT_KEY = "spy_students";
const $ = (selector) => document.querySelector(selector);

let students = [];
let selectedStudentId = "";
let activeEditReportIndex = -1;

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

function studentName(student = {}) {
  return student.name || student.fullName || student.studentName || student.adSoyad || student.adiSoyadi || "İsimsiz Talebe";
}

function ensureReports(student) {
  if (!student) return;
  if (!Array.isArray(student.reports)) student.reports = [];
}

function todayIso() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatDate(value) {
  if (!value) return "-";
  const parts = String(value).split("-");
  if (parts.length !== 3) return value;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

function latestReportDate(student) {
  ensureReports(student);
  if (!student.reports.length) return "";
  const sorted = [...student.reports].sort((a, b) => String(b.meetingDate || "").localeCompare(String(a.meetingDate || "")));
  return sorted[0]?.meetingDate || "";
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

function readPersonelList() {
  try {
    const data = JSON.parse(localStorage.getItem("spy_personel_list") || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function personelDuties(item = {}) {
  if (Array.isArray(item.duties) && item.duties.length) return item.duties.filter(Boolean);
  if (item.duty) return [item.duty];
  return [];
}

function personelMatchesDuty(item, dutyName) {
  return personelDuties(item).some((duty) => String(duty).trim() === dutyName);
}

function fillPersonelSelect(selector, dutyName, selectedValue = "") {
  const select = $(selector);
  if (!select) return;

  const personelList = readPersonelList();
  const matched = personelList.filter((item) => personelMatchesDuty(item, dutyName));

  const options = ['<option value="">Personel seçiniz</option>'];

  matched.forEach((item) => {
    const name = String(item.name || "").trim();
    if (!name) return;
    const selected = name === selectedValue ? " selected" : "";
    options.push(`<option value="${escapeHtml(name)}"${selected}>${escapeHtml(name)}</option>`);
  });

  // Eski kayıtta seçili kişi artık listede yoksa yine de göster.
  if (selectedValue && !matched.some((item) => String(item.name || "").trim() === selectedValue)) {
    options.push(`<option value="${escapeHtml(selectedValue)}" selected>${escapeHtml(selectedValue)}</option>`);
  }

  select.innerHTML = options.join("");
}

function fillReportPersonelSelects(report = {}) {
  fillPersonelSelect("#newReportPerson1", "Yurt Eğitim Mesulü", report.person1 || report.staffName || "");
  fillPersonelSelect("#newReportPerson2", "Dahili Ders Mesulü", report.person2 || "");
  fillPersonelSelect("#newReportPerson3", "Etüt Mesulü", report.person3 || "");
  fillPersonelSelect("#newReportPerson4", "Yurt Mesulü", report.person4 || "");
}

function reportNotes(report = {}) {
  const notes = [];
  for (let index = 1; index <= 5; index += 1) {
    const note = String(report[`reason${index}`] || "").trim();
    if (note) notes.push(note);
  }
  if (notes.length === 0 && report.note) notes.push(String(report.note).trim());
  if (notes.length === 0 && report.notes) notes.push(String(report.notes).trim());
  return notes;
}

function renderList() {
  const body = $("#talebeReportListBody");
  if (!body) return;

  students = readStudents();
  body.innerHTML = "";

  if (!students.length) {
    body.innerHTML = `<tr><td colspan="6" class="report-empty-row">Henüz talebe kaydı yok.</td></tr>`;
    return;
  }

  students.forEach((student, index) => {
    ensureReports(student);
    const reportCount = student.reports.length;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td class="report-student-name">${escapeHtml(studentName(student))}</td>
      <td>${escapeHtml(student.className || "-")}</td>
      <td>${formatDate(latestReportDate(student))}</td>
      <td>
        <span class="${reportCount > 2 ? "report-count-warning" : "report-count-normal"}">
          ${reportCount > 2 ? "⚠ " : ""}${reportCount}
        </span>
      </td>
      <td><button class="report-row-add" type="button" data-report-view="${escapeHtml(student.id || "")}">Rapor Görüntüle</button></td>
    `;
    body.appendChild(tr);
  });
}

function setReportFormMode(isActive) {
  const panel = document.querySelector(".report-viewer-panel");
  if (!panel) return;
  panel.classList.toggle("report-form-mode", !!isActive);
}

function getSelectedStudent() {
  students = readStudents();
  return students.find((item) => item.id === selectedStudentId);
}

function hideReportAddForm() {
  $("#reportAddFormShell")?.classList.add("hidden");
  $("#reportViewerList")?.classList.remove("hidden");
  setReportFormMode(false);
  activeEditReportIndex = -1;
}

function renderReportViewer(student) {
  const list = $("#reportViewerList");
  if (!list) return;

  ensureReports(student);

  $("#reportViewerStudentInfo").textContent = student
    ? `${studentName(student)} · ${student.className || "-"}`
    : "Talebe seçilmedi.";

  if (!student || !student.reports.length) {
    list.innerHTML = `
      <div class="report-viewer-empty">
        <strong>Kayıtlı rapor bulunamadı.</strong>
        <span>Bu talebe için henüz görüşme raporu yazılmamış.</span>
      </div>
    `;
    return;
  }

  const sortedReports = student.reports
    .map((report, originalIndex) => ({ report, originalIndex }))
    .sort((a, b) => String(a.report.meetingDate || "").localeCompare(String(b.report.meetingDate || "")));

  list.innerHTML = sortedReports.map(({ report, originalIndex }, index) => {
    const notes = reportNotes(report);
    const notesHtml = notes.length
      ? notes.map((note, noteIndex) => `
          <div class="report-viewer-note-item">
            <strong>Görüşme Notu ${noteIndex + 1}</strong>
            <p>${escapeHtml(note)}</p>
          </div>
        `).join("")
      : `<div class="report-viewer-note-empty">Görüşme notu bulunamadı.</div>`;

    return `
      <article class="report-viewer-row">
        <div class="report-viewer-date">
          <strong>${index + 1}. Rapor Tarihi</strong>
          <span>${formatDate(report.meetingDate)}</span>
        </div>
        <div class="report-viewer-notes">
          <div class="report-viewer-notes-head">
            <strong>Görüşme Notları</strong>
            <div class="report-viewer-row-actions">
              <button class="report-viewer-update" type="button" data-edit-report-index="${originalIndex}">Güncelle</button>
              <button class="report-viewer-delete" type="button" data-delete-report-index="${originalIndex}">Sil</button>
            </div>
          </div>
          ${notesHtml}
        </div>
      </article>
    `;
  }).join("");
}

function renderNewReportNotes(count = 1, values = []) {
  const list = $("#newReportReasonList");
  if (!list) return;

  const safeCount = Math.max(1, Math.min(5, count));
  list.innerHTML = "";

  for (let index = 1; index <= safeCount; index += 1) {
    const row = document.createElement("div");
    row.className = "new-report-note-row";
    row.innerHTML = `
      <label class="report-add-field full">
        <span>Görüşme Notu ${index}</span>
        <textarea id="newReportReason${index}" class="new-report-note-input" rows="3" placeholder="Görüşme notu ${index} yazınız..."></textarea>
      </label>
    `;
    list.appendChild(row);
    row.querySelector("textarea").value = values[index - 1] || "";
  }

  const addButton = $("#newReportAddNoteBtn");
  if (addButton) {
    addButton.disabled = safeCount >= 5;
    addButton.textContent = safeCount >= 5 ? "Maksimum 5" : "Görüşme Notu Ekle";
  }
}

function getNewReportNoteValues() {
  return Array.from(document.querySelectorAll(".new-report-note-input")).map((field) => field.value.trim());
}

function clearNewReportForm() {
  $("#newReportMeetingDate").value = todayIso();
  $("#newReportRiskStatus").value = "Normal";
  fillReportPersonelSelects({});
  renderNewReportNotes(1, [""]);
}

function openReportFormForNew() {
  activeEditReportIndex = -1;
  $("#reportAddFormTitle").textContent = "Yeni Rapor Ekle";
  $("#newReportSaveBtn").textContent = "Kaydet";
  $("#reportAddFormShell")?.classList.remove("hidden");
  $("#reportViewerList")?.classList.add("hidden");
  setReportFormMode(true);
  clearNewReportForm();
  $("#newReportReason1")?.focus();
}

function openReportFormForEdit(reportIndex) {
  const student = getSelectedStudent();
  if (!student) return;
  ensureReports(student);

  if (reportIndex < 0 || reportIndex >= student.reports.length) return;
  const report = student.reports[reportIndex];
  if (!report) return;

  activeEditReportIndex = Number(reportIndex);
  $("#reportAddFormTitle").textContent = "Rapor Güncelle";
  $("#newReportSaveBtn").textContent = "Güncelle";
  $("#reportAddFormShell")?.classList.remove("hidden");
  $("#reportViewerList")?.classList.add("hidden");
  setReportFormMode(true);

  $("#newReportMeetingDate").value = report.meetingDate || todayIso();
  $("#newReportRiskStatus").value = report.riskStatus || "Normal";
  fillReportPersonelSelects(report);
  const notes = reportNotes(report);
  renderNewReportNotes(notes.length || 1, notes.length ? notes : [""]);
  $("#newReportReason1")?.focus();
}

function saveReportForm() {
  students = readStudents();
  const student = students.find((item) => item.id === selectedStudentId);
  if (!student) {
    alert("Rapor eklemek için önce talebe seçiniz.");
    return;
  }

  ensureReports(student);

  const noteValues = getNewReportNoteValues().filter(Boolean).slice(0, 5);
  const personValues = [
    $("#newReportPerson1")?.value.trim() || "",
    $("#newReportPerson2")?.value.trim() || "",
    $("#newReportPerson3")?.value.trim() || "",
    $("#newReportPerson4")?.value.trim() || ""
  ];
  const hasAnyReportContent = noteValues.length > 0 || personValues.some(Boolean);
  if (!hasAnyReportContent) {
    alert("Rapor kaydı için en az bir görüşme notu veya personel seçimi giriniz.");
    return;
  }

  const reportData = {
    meetingDate: $("#newReportMeetingDate").value || todayIso(),
    riskStatus: $("#newReportRiskStatus").value || "Normal",
    person1: personValues[0],
    person2: personValues[1],
    person3: personValues[2],
    person4: personValues[3]
  };

  for (let index = 1; index <= 5; index += 1) {
    reportData[`reason${index}`] = noteValues[index - 1] || "";
  }

  if (activeEditReportIndex >= 0 && student.reports[activeEditReportIndex]) {
    Object.assign(student.reports[activeEditReportIndex], reportData, {
      updatedAt: new Date().toISOString()
    });
    alert("Rapor güncellendi.");
  } else {
    student.reports.push({
      id: globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : String(Date.now() + Math.random()),
      createdAt: new Date().toISOString(),
      ...reportData
    });
    alert("Rapor kaydedildi.");
  }

  saveStudents(students);
  hideReportAddForm();
  renderReportViewer(student);
  renderList();
}

function deleteReportByIndex(reportIndex) {
  students = readStudents();
  const student = students.find((item) => item.id === selectedStudentId);
  if (!student) return;

  ensureReports(student);

  if (reportIndex < 0 || reportIndex >= student.reports.length) return;

  const approved = confirm(`${reportIndex + 1}. rapor silinsin mi?`);
  if (!approved) return;

  student.reports.splice(reportIndex, 1);
  saveStudents(students);

  hideReportAddForm();
  renderReportViewer(student);
  renderList();
}

function openReportViewer(studentId = "") {
  selectedStudentId = studentId || "";
  const student = getSelectedStudent();

  hideReportAddForm();
  renderReportViewer(student);

  const modal = $("#reportA4Modal");
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("report-modal-open");
}

function closeReportViewer() {
  const modal = $("#reportA4Modal");
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("report-modal-open");
  hideReportAddForm();
  selectedStudentId = "";
}

document.addEventListener("click", (event) => {
  const saveButton = event.target.closest("#newReportSaveBtn");
  if (saveButton) {
    event.preventDefault();
    event.stopPropagation();
    saveReportForm();
    return;
  }

  const clearButton = event.target.closest("#newReportClearBtn");
  if (clearButton) {
    event.preventDefault();
    event.stopPropagation();
    if (confirm("Rapor formu temizlensin mi?")) clearNewReportForm();
    return;
  }

  const cancelButton = event.target.closest("#newReportCancelBtn");
  if (cancelButton) {
    event.preventDefault();
    event.stopPropagation();
    hideReportAddForm();
    const student = getSelectedStudent();
    renderReportViewer(student);
    return;
  }

  const addNoteButton = event.target.closest("#newReportAddNoteBtn");
  if (addNoteButton) {
    event.preventDefault();
    event.stopPropagation();
    const values = getNewReportNoteValues();
    renderNewReportNotes(values.length + 1, values);
    return;
  }

  const addReportButton = event.target.closest("#reportViewerAddBtn");
  if (addReportButton) {
    event.preventDefault();
    event.stopPropagation();
    if (!selectedStudentId) {
      alert("Rapor eklemek için önce talebe seçiniz.");
      return;
    }
    openReportFormForNew();
    return;
  }

  const editButton = event.target.closest("[data-edit-report-index]");
  if (editButton) {
    event.preventDefault();
    event.stopPropagation();
    openReportFormForEdit(Number(editButton.dataset.editReportIndex || -1));
    return;
  }

  const deleteButton = event.target.closest("[data-delete-report-index]");
  if (deleteButton) {
    event.preventDefault();
    event.stopPropagation();
    deleteReportByIndex(Number(deleteButton.dataset.deleteReportIndex || -1));
    return;
  }

  const viewButton = event.target.closest("[data-report-view]");
  if (viewButton) {
    event.preventDefault();
    event.stopPropagation();
    openReportViewer(viewButton.dataset.reportView || "");
    return;
  }

});

$("#reportViewerCloseBtn")?.addEventListener("click", closeReportViewer);
$("#reportA4Backdrop")?.addEventListener("click", closeReportViewer);

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if ($("#reportA4Modal")?.classList.contains("hidden")) return;
  closeReportViewer();
});

students = readStudents();
renderList();

/* Merkezi Talebe İsim Listesi bağlantısı */
function refreshReportFromStudentMasterList() {
  try { renderList(); } catch (error) {}
}
window.addEventListener("spy:student-list-changed", refreshReportFromStudentMasterList);
window.addEventListener("storage", (event) => {
  if (event.key === STUDENT_KEY) refreshReportFromStudentMasterList();
});
