if (sessionStorage.getItem("adminLoggedIn") !== "true") {
  window.location.href = "index.html";
}

const STUDENT_KEY = "spy_students";
const YEARLY_BOOK_TARGET = 24;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const kitapTableWrap = document.getElementById("kitapTableWrap");
const kitapTableBody = document.getElementById("kitapTableBody");
const bookTotalStudents = document.getElementById("bookTotalStudents");
const bookTotalBooks = document.getElementById("bookTotalBooks");
const bookTotalPages = document.getElementById("bookTotalPages");
const bookAverageRate = document.getElementById("bookAverageRate");

const bookModalOverlay = document.getElementById("bookModalOverlay");
const bookModalTitle = document.getElementById("bookModalTitle");
const bookModalSave = document.getElementById("bookModalSave");
const bookModalUpdate = document.getElementById("bookModalUpdate");
const bookModalClose = document.getElementById("bookModalClose");
const bookRecordForm = document.getElementById("bookRecordForm");
const bookRecordName = document.getElementById("bookRecordName");
const bookRecordPageCount = document.getElementById("bookRecordPageCount");
const bookRecordStartDate = document.getElementById("bookRecordStartDate");
const bookRecordEndDate = document.getElementById("bookRecordEndDate");
const bookRecordDayCount = document.getElementById("bookRecordDayCount");
const bookRecordTableBody = document.getElementById("bookRecordTableBody");

let activeStudentId = "";

function getStudents() {
  if (window.SPYDataStore?.readStudents) return window.SPYDataStore.readStudents();
  try {
    const parsed = JSON.parse(localStorage.getItem(STUDENT_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStudents(students = []) {
  if (window.SPYDataStore?.safeSetStudents) {
    window.SPYDataStore.safeSetStudents(students);
  } else {
    localStorage.setItem(STUDENT_KEY, JSON.stringify(students));
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatInteger(value) {
  return new Intl.NumberFormat("tr-TR").format(Number(value) || 0);
}

function studentIdOf(student = {}, index = 0) {
  const safeId = window.SPYDataStore?.idOf?.(student) || student.id || student.tc || student.studentId || student._id;
  return String(safeId || `index_${index}`);
}

function studentDisplayName(student = {}) {
  const combinedName = [student.firstName, student.lastName].filter(Boolean).join(" ").trim();
  return student.name || student.fullName || student.studentName || student.adSoyad || student.adiSoyadi || student.ad || combinedName || "-";
}

function studentStudyName(student = {}) {
  return student.etut || student.etutName || student.study || student.studyName || student.studyGroup || student.etutGrubu || student.etud || "-";
}

function isFilledBookRow(row = {}) {
  return Boolean(row.bookName || row.publisher || row.startDate || row.endDate || row.pageCount || row.dayCount || row.comment);
}

function bookPageCount(row = {}) {
  const number = Number(String(row.pageCount ?? "").replace(/[^0-9]/g, ""));
  return Number.isFinite(number) && number > 0 ? number : 0;
}

function normalizeBookDate(value = "") {
  const text = String(value || "").trim();
  if (!text) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;

  const trMatch = text.match(/^(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{4})$/);
  if (trMatch) {
    const [, day, month, year] = trMatch;
    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  return "";
}

function bookDateTime(value = "") {
  const normalized = normalizeBookDate(value);
  if (!normalized) return 0;
  const time = new Date(`${normalized}T00:00:00`).getTime();
  return Number.isFinite(time) ? time : 0;
}

function formatBookDate(value = "") {
  const normalized = normalizeBookDate(value);
  if (!normalized) return "-";
  const [year, month, day] = normalized.split("-");
  return `${day}.${month}.${year}`;
}

function calculateDayCount(startDate = "", endDate = "") {
  const start = bookDateTime(startDate);
  const end = bookDateTime(endDate);
  if (!start || !end || end < start) return 0;
  return Math.floor((end - start) / ONE_DAY_MS) + 1;
}

function getBookRecordDayCount(row = {}) {
  const calculated = calculateDayCount(row.startDate, row.endDate);
  const saved = Number(row.dayCount || 0);
  return calculated || (Number.isFinite(saved) && saved > 0 ? saved : 0);
}

function normalizeBookRecord(row = {}) {
  const startDate = normalizeBookDate(row.startDate);
  const endDate = normalizeBookDate(row.endDate);
  const pageCount = bookPageCount(row);

  return {
    ...row,
    bookName: String(row.bookName || "").trim(),
    pageCount,
    startDate,
    endDate,
    dayCount: calculateDayCount(startDate, endDate) || Number(row.dayCount || 0) || ""
  };
}

function getBookRecords(student = {}) {
  return Array.isArray(student.bookRecords)
    ? student.bookRecords.filter(isFilledBookRow).map(normalizeBookRecord)
    : [];
}

function getStudentBookStats(student = {}) {
  const rows = getBookRecords(student);
  const pageCount = rows.reduce((sum, row) => sum + bookPageCount(row), 0);
  const datedRows = rows
    .slice()
    .filter((row) => bookDateTime(row.endDate || row.startDate) > 0);
  const firstRow = datedRows
    .slice()
    .sort((a, b) => bookDateTime(a.startDate || a.endDate) - bookDateTime(b.startDate || b.endDate))[0];
  const latestRow = datedRows
    .slice()
    .sort((a, b) => bookDateTime(b.endDate || b.startDate) - bookDateTime(a.endDate || a.startDate))[0];
  const firstDate = firstRow ? normalizeBookDate(firstRow.startDate || firstRow.endDate) : "";
  const latestDate = latestRow ? normalizeBookDate(latestRow.endDate || latestRow.startDate) : "";
  const bookCount = rows.length;
  const rate = Math.round((bookCount / YEARLY_BOOK_TARGET) * 100);

  return {
    firstDate,
    latestDate,
    bookCount,
    baseBookCount: YEARLY_BOOK_TARGET,
    pageCount,
    rate
  };
}

function readingRateClass(rate) {
  if (rate >= 80) return "good";
  if (rate >= 40) return "mid";
  return "neutral";
}

function setSummary(students = []) {
  const stats = students.map(getStudentBookStats);
  const totalBooks = stats.reduce((sum, item) => sum + item.bookCount, 0);
  const totalPages = stats.reduce((sum, item) => sum + item.pageCount, 0);
  const averageRate = students.length ? Math.round(stats.reduce((sum, item) => sum + item.rate, 0) / students.length) : 0;

  if (bookTotalStudents) bookTotalStudents.textContent = formatInteger(students.length);
  if (bookTotalBooks) bookTotalBooks.textContent = formatInteger(totalBooks);
  if (bookTotalPages) bookTotalPages.textContent = formatInteger(totalPages);
  if (bookAverageRate) bookAverageRate.textContent = `%${formatInteger(averageRate)}`;
}

function findActiveStudent(students = getStudents()) {
  return students.find((student, index) => studentIdOf(student, index) === activeStudentId) || null;
}

function resetBookForm() {
  if (!bookRecordForm) return;
  bookRecordForm.reset();
  updateDayCountInput();
  bookRecordName?.focus();
}

function updateDayCountInput() {
  if (!bookRecordDayCount) return;
  const dayCount = calculateDayCount(bookRecordStartDate?.value, bookRecordEndDate?.value);
  bookRecordDayCount.value = dayCount ? String(dayCount) : "";
}

function renderBookRecords(student = findActiveStudent()) {
  if (!bookRecordTableBody) return;

  const records = getBookRecords(student || {});

  if (!records.length) {
    bookRecordTableBody.innerHTML = `
      <tr class="book-record-empty">
        <td colspan="6">Henüz kitap kaydı yok.</td>
      </tr>
    `;
    return;
  }

  bookRecordTableBody.innerHTML = records.map((row, index) => `
    <tr>
      <td>${escapeHtml(row.bookName || "-")}</td>
      <td>${formatInteger(row.pageCount)}</td>
      <td>${formatBookDate(row.startDate)}</td>
      <td>${formatBookDate(row.endDate)}</td>
      <td>${formatInteger(getBookRecordDayCount(row))}</td>
      <td><button class="book-modal-delete" type="button" data-book-delete-index="${index}">Sil</button></td>
    </tr>
  `).join("");
}

function openBookModal(studentId) {
  activeStudentId = String(studentId || "");
  const student = findActiveStudent();
  if (!student || !bookModalOverlay) return;

  if (bookModalTitle) bookModalTitle.textContent = `${studentDisplayName(student)} - Kitap Kayıtları`;
  bookModalOverlay.hidden = false;
  document.body.style.overflow = "hidden";
  renderBookRecords(student);
  resetBookForm();
}

function closeBookModal() {
  if (!bookModalOverlay) return;
  bookModalOverlay.hidden = true;
  document.body.style.overflow = "";
  activeStudentId = "";
}

function saveBookModal() {
  const students = getStudents();
  saveStudents(students);
  renderKitapList();
  closeBookModal();
}

function updateBookModal() {
  const currentStudentId = activeStudentId;
  const students = getStudents();
  renderKitapList();
  activeStudentId = currentStudentId;
  renderBookRecords(findActiveStudent(students));
  updateDayCountInput();
}

function addBookRecord(event) {
  event.preventDefault();

  const bookName = String(bookRecordName?.value || "").trim();
  const pageCount = Number(bookRecordPageCount?.value || 0);
  const startDate = normalizeBookDate(bookRecordStartDate?.value);
  const endDate = normalizeBookDate(bookRecordEndDate?.value);
  const dayCount = calculateDayCount(startDate, endDate);

  if (!bookName || !pageCount || !startDate || !endDate || !dayCount) {
    alert("Lütfen kitap adı, sayfa adedi, başlama tarihi ve bitirme tarihini doğru giriniz.");
    return;
  }

  const students = getStudents();
  const studentIndex = students.findIndex((student, index) => studentIdOf(student, index) === activeStudentId);
  if (studentIndex < 0) return;

  const records = getBookRecords(students[studentIndex]);
  records.push({
    id: `book_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    bookName,
    pageCount,
    startDate,
    endDate,
    dayCount
  });

  students[studentIndex] = {
    ...students[studentIndex],
    bookRecords: records
  };

  saveStudents(students);
  renderKitapList();
  activeStudentId = studentIdOf(students[studentIndex], studentIndex);
  renderBookRecords(students[studentIndex]);
  resetBookForm();
}

function deleteBookRecord(recordIndex) {
  const students = getStudents();
  const studentIndex = students.findIndex((student, index) => studentIdOf(student, index) === activeStudentId);
  if (studentIndex < 0) return;

  const records = getBookRecords(students[studentIndex]);
  records.splice(recordIndex, 1);

  students[studentIndex] = {
    ...students[studentIndex],
    bookRecords: records
  };

  saveStudents(students);
  renderKitapList();
  activeStudentId = studentIdOf(students[studentIndex], studentIndex);
  renderBookRecords(students[studentIndex]);
}

function renderKitapList() {
  const students = getStudents();

  if (!kitapTableBody || !kitapTableWrap) return;

  setSummary(students);
  kitapTableBody.innerHTML = "";

  if (!students.length) {
    kitapTableBody.innerHTML = `<tr class="empty-row"><td colspan="9">Kayıt eklenecek.</td></tr>`;
    return;
  }

  students.forEach((student, index) => {
    const stats = getStudentBookStats(student);
    const studentId = studentIdOf(student, index);
    const row = document.createElement("tr");
    row.innerHTML = `
      <td class="sno-col book-number-cell">${index + 1}</td>
      <td class="name-col"><button class="book-name-button" type="button" data-student-id="${escapeHtml(studentId)}"><span class="book-name-text">${escapeHtml(studentDisplayName(student))}</span></button></td>
      <td class="class-col">${escapeHtml(student.className || "-")}</td>
      <td class="school-col">${escapeHtml(student.schoolType || "-")}</td>
      <td class="mentor-col">${escapeHtml(student.mentor || studentStudyName(student) || "-")}</td>
      <td class="date-col">${formatBookDate(stats.latestDate)}</td>
      <td class="book-count-col book-number-cell">${formatInteger(stats.bookCount)}</td>
      <td class="page-col book-number-cell">${formatInteger(stats.pageCount)}</td>
      <td class="rate-col"><span class="book-rate-pill ${readingRateClass(stats.rate)}">%${formatInteger(stats.rate)}</span></td>
    `;
    kitapTableBody.appendChild(row);
  });
}

kitapTableBody?.addEventListener("click", (event) => {
  const nameButton = event.target.closest("[data-student-id]");
  if (!nameButton) return;
  openBookModal(nameButton.dataset.studentId);
});

bookRecordForm?.addEventListener("submit", addBookRecord);
bookRecordStartDate?.addEventListener("input", updateDayCountInput);
bookRecordEndDate?.addEventListener("input", updateDayCountInput);
bookModalSave?.addEventListener("click", saveBookModal);
bookModalUpdate?.addEventListener("click", updateBookModal);
bookModalClose?.addEventListener("click", closeBookModal);
bookModalOverlay?.addEventListener("click", (event) => {
  if (event.target === bookModalOverlay) closeBookModal();
});
bookRecordTableBody?.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-book-delete-index]");
  if (!deleteButton) return;
  deleteBookRecord(Number(deleteButton.dataset.bookDeleteIndex));
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && bookModalOverlay && !bookModalOverlay.hidden) closeBookModal();
});

renderKitapList();
window.addEventListener("spy:student-list-changed", renderKitapList);
window.addEventListener("storage", (event) => {
  if (event.key === STUDENT_KEY) renderKitapList();
});
