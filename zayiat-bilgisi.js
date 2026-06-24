if (sessionStorage.getItem("adminLoggedIn") !== "true") {
  window.location.href = "index.html";
}

const EXIT_KEY = "spy_exit_students";
const STUDENT_KEY = "spy_students";
const DELETED_KEY = "spy_deleted_student_ids";
const $ = (selector) => document.querySelector(selector);

function parseArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key)) || [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function idOf(student) {
  if (window.SPYDataStore?.idOf) return window.SPYDataStore.idOf(student);
  if (!student || typeof student !== "object") return "";
  return String(student.id || student.tc || student.studentId || student._id || "").trim();
}

function getExitRecords() {
  return parseArray(EXIT_KEY);
}

function getActiveStudents() {
  if (window.SPYDataStore?.readStudents) return window.SPYDataStore.readStudents();
  return parseArray(STUDENT_KEY);
}

function saveStudents(students) {
  if (window.SPYDataStore?.safeSetStudents) return window.SPYDataStore.safeSetStudents(students);
  localStorage.setItem(STUDENT_KEY, JSON.stringify(students));
  return students;
}

function saveExitRecords(records) {
  localStorage.setItem(EXIT_KEY, JSON.stringify(records));
}

function removeFromDeletedStudents(ids) {
  const restoreIds = new Set((Array.isArray(ids) ? ids : [ids]).map(String).filter(Boolean));
  if (restoreIds.size === 0) return;

  const deletedIds = parseArray(DELETED_KEY).map(String);
  const nextDeletedIds = deletedIds.filter((id) => !restoreIds.has(id));
  localStorage.setItem(DELETED_KEY, JSON.stringify([...new Set(nextDeletedIds)]));
}

function cleanRestoredStudent(record) {
  const restored = { ...record };
  delete restored.exitDate;
  delete restored.exitReason;
  delete restored.exitNote;
  delete restored.staffOpinion;
  delete restored.exitedAt;
  return restored;
}

function formatDate(date) {
  if (!date || !date.includes("-")) return date || "-";
  const [year, month, day] = date.split("-");
  return `${day}.${month}.${year}`;
}

function formatPercent(value) {
  return Number(value || 0).toLocaleString("tr-TR", {
    minimumFractionDigits: value > 0 && value < 10 ? 1 : 0,
    maximumFractionDigits: 1
  });
}

function ratioTone(ratio) {
  if (ratio <= 10) return "good";
  if (ratio <= 25) return "mid";
  return "bad";
}

function renderLossSummary(records) {
  const activeStudents = getActiveStudents();
  const activeCount = activeStudents.length;
  const lossCount = records.length;
  const total = activeCount + lossCount;
  const ratio = total > 0 ? (lossCount / total) * 100 : 0;
  const tone = ratioTone(ratio);

  const lossRatio = $("#lossRatio");
  const lossRatioNote = $("#lossRatioNote");
  const lossCountEl = $("#lossCount");
  const activeStudentCount = $("#activeStudentCount");
  const totalTrackedCount = $("#totalTrackedCount");
  const ratioCard = document.querySelector(".loss-ratio-card");

  if (lossRatio) lossRatio.textContent = `%${formatPercent(ratio)}`;
  if (lossRatioNote) lossRatioNote.textContent = `${lossCount} ayrılan / ${total} toplam`;
  if (lossCountEl) lossCountEl.textContent = String(lossCount);
  if (activeStudentCount) activeStudentCount.textContent = String(activeCount);
  if (totalTrackedCount) totalTrackedCount.textContent = String(total);

  if (ratioCard) {
    ratioCard.classList.remove("loss-good", "loss-mid", "loss-bad");
    ratioCard.classList.add(`loss-${tone}`);
  }
}

function renderLossRecords() {
  const records = getExitRecords();
  const empty = $("#lossEmpty");
  const wrap = $("#lossTableWrap");
  const body = $("#lossBody");
  const restoreButton = $("#restoreLossBtn");

  renderLossSummary(records);

  if (!body || !empty || !wrap) return;
  body.innerHTML = "";

  if (restoreButton) restoreButton.disabled = records.length === 0;

  if (records.length === 0) {
    empty.classList.remove("hidden");
    wrap.classList.add("hidden");
    return;
  }

  empty.classList.add("hidden");
  wrap.classList.remove("hidden");

  records.forEach((student, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${student.tc || "-"}</td>
      <td>${student.name || "-"}</td>
      <td>${student.className || "-"}</td>
      <td>${student.branch || "-"}</td>
      <td>${student.mentor || "-"}</td>
      <td>${formatDate(student.exitDate)}</td>
      <td>${student.exitReason || student.exitNote || "-"}</td>
      <td>${student.staffOpinion || "-"}</td>
    `;
    body.appendChild(tr);
  });
}

function restoreLossRecords() {
  const records = getExitRecords();

  if (records.length === 0) {
    alert("Geri yüklenecek ayrılan talebe kaydı yok.");
    return;
  }

  const confirmed = confirm("Ayrılan talebe kayıtları talebe isim listesine geri yüklensin mi?");
  if (!confirmed) return;

  const activeStudents = getActiveStudents();
  const activeIds = new Set(activeStudents.map(idOf).filter(Boolean));
  const restoreIds = records.map(idOf).filter(Boolean);
  const restoredStudents = [];

  records.forEach((record) => {
    const id = idOf(record);
    if (!id || activeIds.has(id)) return;
    restoredStudents.push(cleanRestoredStudent(record));
    activeIds.add(id);
  });

  removeFromDeletedStudents(restoreIds);
  saveStudents([...activeStudents, ...restoredStudents]);
  saveExitRecords([]);
  renderLossRecords();

  const message = restoredStudents.length > 0
    ? `${restoredStudents.length} talebe talebe isim listesine geri yüklendi.`
    : "Seçili kayıtlar zaten talebe isim listesinde bulunduğu için zayiat listesinden kaldırıldı.";
  alert(message);
}

const restoreButton = $("#restoreLossBtn");
if (restoreButton) restoreButton.addEventListener("click", restoreLossRecords);

renderLossRecords();

/* Merkezi Talebe İsim Listesi bağlantısı */
function refreshLossFromStudentMasterList() {
  try { renderLossRecords(); } catch (error) {}
}
window.addEventListener("spy:student-list-changed", refreshLossFromStudentMasterList);
window.addEventListener("storage", (event) => {
  if (event.key === STUDENT_KEY || event.key === EXIT_KEY) refreshLossFromStudentMasterList();
});
