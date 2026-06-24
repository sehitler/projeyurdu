if (sessionStorage.getItem("adminLoggedIn") !== "true") {
  window.location.href = "index.html";
}

const STUDENT_KEY = "spy_students";
const VISIBLE_MONTHS_KEY = "spy_keyfiyet_visible_months";
const params = new URLSearchParams(window.location.search);
const ALL_STUDENTS_VALUE = "__ALL__";
let currentStudentId = params.get("id") || localStorage.getItem("spy_current_student_id") || "";

const allMonths = ["Ağustos", "Eylül", "Ekim", "Kasım", "Aralık", "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran"];
const criteria = [
  "Namaz Hassasiyeti",
  "İbadet Hassasiyeti",
  "Hürmet Hassasiyeti",
  "Uyum Hassasiyeti",
  "Dini Ders Hassasiyeti",
  "Program Hassasiyeti",
  "Eğitim Hassasiyeti",
  "İzin Dönüş Hassasiyeti",
  "Düzen Tertip Hassasiyeti",
  "Temizlik Hassasiyeti",
  "İsraf Hassasiyeti",
  "Beytülmal Hassasiyeti"
];

const defaultScores = [
  ["", 84, 68, 78, 82, 92, 80, 93, 85, 96, 88],
  ["", 81, 65, 77, 80, 91, 79, 92, 83, 95, 86],
  ["", 70, 55, 66, 76, 81, 78, 82, 80, 90, 79],
  ["", 82, 62, 75, 79, 90, 77, 84, 83, 93, 85],
  ["", 83, 63, 76, 81, 89, 78, 91, 84, 94, 87],
  ["", 69, 50, 64, 72, 83, 75, 81, 78, 88, 81],
  ["", 80, 52, 72, 78, 85, 74, 83, 81, 91, 84],
  ["", 79, 48, 61, 71, 84, 73, 80, 77, 86, 80],
  ["", 85, 67, 77, 82, 90, 80, 93, 85, 95, 88],
  ["", 86, 54, 73, 80, 92, 82, 94, 87, 96, 90],
  ["", 64, 46, 59, 63, 75, 62, 72, 61, 78, 74],
  ["", 67, 49, 60, 71, 78, 69, 76, 73, 82, 76]
];

const $ = (selector) => document.querySelector(selector);

function getStudents() {
  if (window.SPYDataStore?.readStudents) return window.SPYDataStore.readStudents();
  try { return JSON.parse(localStorage.getItem(STUDENT_KEY)) || []; }
  catch { return []; }
}

function saveStudents(students) {
  if (window.SPYDataStore?.safeSetStudents) return window.SPYDataStore.safeSetStudents(students);
  localStorage.setItem(STUDENT_KEY, JSON.stringify(students));
}

function studentName(student) {
  return student?.name || "İsimsiz Talebe";
}

function buildAggregateRows(students) {
  const validStudents = (students || []).filter(Boolean);
  return criteria.map((criterion) => {
    const scores = {};
    allMonths.forEach((month) => {
      const values = validStudents
        .map((student) => {
          ensureKeyfiyetData(student);
          const row = (student.keyfiyetRows || []).find((item) => item.criterion === criterion);
          return toNumber(row?.scores?.[month]);
        })
        .filter((value) => value > 0);

      scores[month] = values.length ? Math.round(average(values)) : "";
    });
    return { criterion, scores };
  });
}

function getVisibleMonths() {
  try {
    const raw = localStorage.getItem(VISIBLE_MONTHS_KEY);
    if (raw === null) return [...allMonths];
    const stored = JSON.parse(raw);
    if (!Array.isArray(stored)) return [...allMonths];
    return stored.filter((m) => allMonths.includes(m));
  } catch {
    return [...allMonths];
  }
}

function saveVisibleMonths(months) {
  localStorage.setItem(VISIBLE_MONTHS_KEY, JSON.stringify(months));
}

function getSelectedStudent() {
  const students = getStudents();
  if (!currentStudentId && students.length) currentStudentId = students[0].id;
  return students.find((student) => student.id === currentStudentId) || students[0] || null;
}

function makeDefaultRows() {
  return criteria.map((criterion, rowIndex) => ({
    criterion,
    scores: Object.fromEntries(allMonths.map((month, monthIndex) => [month, defaultScores[rowIndex]?.[monthIndex] ?? ""]))
  }));
}

function ensureKeyfiyetData(student) {
  if (!student) return;
  if (!Array.isArray(student.keyfiyetRows) || !student.keyfiyetRows.length) {
    student.keyfiyetRows = makeDefaultRows();
  }

  criteria.forEach((criterion, rowIndex) => {
    let row = student.keyfiyetRows.find((item) => item.criterion === criterion);
    if (!row) {
      row = { criterion, scores: {} };
      student.keyfiyetRows.push(row);
    }
    if (!row.scores) row.scores = {};
    allMonths.forEach((month, monthIndex) => {
      if (row.scores[month] === undefined) {
        row.scores[month] = defaultScores[rowIndex]?.[monthIndex] ?? "";
      }
    });
  });
}

function sanitizeScore(value) {
  let cleaned = String(value ?? "").replace(/\D/g, "").slice(0, 3);
  if (cleaned === "") return "";
  if (Number(cleaned) > 100) cleaned = "100";
  return cleaned;
}

function toNumber(value) {
  const number = Number(String(value ?? "").replace(",", "."));
  return Number.isFinite(number) ? number : 0;
}

function average(values) {
  const nums = values.map(toNumber).filter((value) => value > 0);
  if (!nums.length) return 0;
  return nums.reduce((sum, value) => sum + value, 0) / nums.length;
}

function rowAverage(row, visibleMonths = getVisibleMonths()) {
  return average(visibleMonths.map((month) => row.scores?.[month]));
}

function monthAverage(rows, month) {
  return average(rows.map((row) => row.scores?.[month]));
}

function renderStudents() {
  const select = $("#keyfiyetStudentSelect");
  const students = getStudents();
  select.innerHTML = "";

  if (students.length) {
    const allOption = document.createElement("option");
    allOption.value = ALL_STUDENTS_VALUE;
    allOption.textContent = "Talebe Seçiniz";
    select.appendChild(allOption);
  }

  students.forEach((student) => {
    const option = document.createElement("option");
    option.value = student.id;
    option.textContent = studentName(student);
    select.appendChild(option);
  });

  if (!students.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "Talebe Yok";
    select.appendChild(option);
    currentStudentId = "";
  } else if (!currentStudentId || (currentStudentId !== ALL_STUDENTS_VALUE && !students.some((student) => student.id === currentStudentId))) {
    currentStudentId = ALL_STUDENTS_VALUE;
  }

  select.value = currentStudentId;
}

function setHeader(student) {
  $("#keyfiyetStudentTitle").textContent = student ? studentName(student) : "Yurt Keyfiyet";
  $("#keyfiyetStudentSubTitle").textContent = student
    ? `${student.className || student.class || "-"} • ${student.mentor || student.responsible || "Tahir Sezer"}`
    : "Talebe seçimi";
  if (student?.id) localStorage.setItem("spy_current_student_id", student.id);
}

function renderMonthControls() {
  const visibleMonths = getVisibleMonths();
  const addSelect = $("#keyfiyetAddMonthSelect");
  const removeSelect = $("#keyfiyetRemoveMonthSelect");
  const hiddenMonths = allMonths.filter((month) => !visibleMonths.includes(month));

  addSelect.innerHTML = `<option value="__ALL__">Tüm Aylar</option>` + (
    hiddenMonths.length
      ? hiddenMonths.map((month) => `<option value="${month}">${month}</option>`).join("")
      : `<option value="">Eklenecek ay yok</option>`
  );

  removeSelect.innerHTML = `<option value="__ALL__">Tüm Aylar</option>` + (
    visibleMonths.length
      ? visibleMonths.map((month) => `<option value="${month}">${month}</option>`).join("")
      : `<option value="">Silinecek ay yok</option>`
  );

  $("#keyfiyetAddMonthBtn").disabled = !hiddenMonths.length && visibleMonths.length === allMonths.length;
  $("#keyfiyetRemoveMonthBtn").disabled = !visibleMonths.length;
}

function renderHead(rows) {
  const head = $("#keyfiyetHead");
  const visibleMonths = getVisibleMonths();
  head.innerHTML = `
    <tr>
      <th>Değerlendirme Kriteri</th>
      ${visibleMonths.map((month) => `
        <th>
          <span class="month-label">${month}</span>
          <span class="month-average">Ort: ${formatRankAverage(monthAverage(rows, month))}</span>
        </th>
      `).join("")}
      <th>Ortalama</th>
    </tr>
  `;
}

function renderTable(rows, editable = true) {
  const body = $("#keyfiyetBody");
  const visibleMonths = getVisibleMonths();

  renderHead(rows);

  body.innerHTML = rows.map((row, rowIndex) => {
    const avg = rowAverage(row, visibleMonths);
    const levelClass = getScoreLevel(avg);
    return `
      <tr class="${levelClass}">
        <td>${rowIndex + 1}.&nbsp;&nbsp; ${row.criterion}</td>
        ${visibleMonths.map((month) => {
          const value = row.scores?.[month] ?? "";
          return `
            <td>
              <span class="k-score only-score">
                <input class="keyfiyet-score-input" type="text" inputmode="numeric" maxlength="3"
                  value="${value}" data-row="${rowIndex}" data-month="${month}" ${editable ? "" : "disabled"} />
              </span>
            </td>
          `;
        }).join("")}
        <td class="avg">
          <div class="keyfiyet-avg-progress ${levelClass}">
            <div class="keyfiyet-avg-track"><i style="width:${Math.max(0, Math.min(100, avg))}%"></i></div>
            <strong>${formatRankAverage(avg)}</strong>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function formatRankAverage(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "-";
  return number.toLocaleString("tr-TR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });
}

function getScoreLevel(value) {
  const number = Number(value) || 0;
  if (number >= 75) return "score-good";
  if (number >= 50) return "score-mid";
  if (number > 0) return "score-low";
  return "score-empty";
}

function renderInsights(rows) {
  const target = $("#keyfiyetInsightList");
  if (!target) return;
  const visibleMonths = getVisibleMonths();
  const rowAverages = (rows || []).map((row) => ({
    criterion: row.criterion,
    avg: rowAverage(row, visibleMonths)
  })).filter((item) => item.avg > 0);

  if (!rowAverages.length) {
    target.innerHTML = `<span class="keyfiyet-note neutral">Henüz yorumlanacak veri yok.</span>`;
    return;
  }

  const sorted = [...rowAverages].sort((a, b) => b.avg - a.avg);
  const best = sorted[0];
  const weak = sorted[sorted.length - 1];
  const general = average(rowAverages.map((item) => item.avg));
  const notes = [];

  notes.push(`<span class="keyfiyet-note good">Güçlü alan: <b>${best.criterion}</b> (${formatRankAverage(best.avg)})</span>`);
  notes.push(`<span class="keyfiyet-note ${weak.avg < 50 ? 'danger' : 'warn'}">Takip alanı: <b>${weak.criterion}</b> (${formatRankAverage(weak.avg)})</span>`);
  notes.push(`<span class="keyfiyet-note ${general >= 75 ? 'good' : general >= 50 ? 'warn' : 'danger'}">Genel seviye: <b>${formatRankAverage(general)}</b></span>`);

  target.innerHTML = notes.join("");
}

function studentKeyfiyetAverage(student) {
  ensureKeyfiyetData(student);
  const visibleMonths = getVisibleMonths();
  const values = (student.keyfiyetRows || []).flatMap((row) =>
    visibleMonths.map((month) => toNumber(row.scores?.[month])).filter((value) => value > 0)
  );
  return average(values);
}

function renderStudentRankSummary() {
  const students = getStudents();
  students.forEach(ensureKeyfiyetData);

  const ranked = students
    .map((student) => ({
      student,
      avg: studentKeyfiyetAverage(student)
    }))
    .filter((item) => item.avg > 0)
    .sort((a, b) => b.avg - a.avg);

  const best = ranked[0];
  const weak = ranked.length ? ranked[ranked.length - 1] : null;

  const bestName = $("#keyfiyetBestStudent");
  const bestAvg = $("#keyfiyetBestStudentAvg");
  const weakName = $("#keyfiyetWeakStudent");
  const weakAvg = $("#keyfiyetWeakStudentAvg");

  if (bestName) bestName.textContent = best ? `${studentName(best.student)} - ${formatRankAverage(best.avg)}` : "-";
  if (bestAvg) bestAvg.textContent = "";
  if (weakName) weakName.textContent = weak ? `${studentName(weak.student)} - ${formatRankAverage(weak.avg)}` : "-";
  if (weakAvg) weakAvg.textContent = "";
}

function renderSummary(rows) {
  const visibleMonths = getVisibleMonths();
  const rowValues = rows.flatMap((row) => visibleMonths.map((month) => toNumber(row.scores?.[month])).filter((value) => value > 0));
  const generalAverage = average(rowValues);
  const monthly = visibleMonths.map((month) => ({ month, value: monthAverage(rows, month) })).filter((item) => item.value > 0);
  const sorted = [...monthly].sort((a, b) => b.value - a.value);
  const excellentRate = rowValues.length ? (rowValues.filter((value) => value >= 90).length / rowValues.length) * 100 : 0;

  $("#keyfiyetGeneralAverage").textContent = formatRankAverage(generalAverage);
  $("#keyfiyetBestMonth").textContent = sorted[0]?.month || "-";
  $("#keyfiyetWeakMonth").textContent = sorted.length ? sorted[sorted.length - 1].month : "-";
  $("#keyfiyetExcellentRate").textContent = `%${formatRankAverage(excellentRate)}`;
  renderStudentRankSummary();
  renderInsights(rows);
}

function refreshActiveCalculations(rows, rowIndex = null) {
  renderHead(rows);
  renderSummary(rows);

  if (rowIndex !== null && rows[rowIndex]) {
    const visibleMonths = getVisibleMonths();
    const avg = rowAverage(rows[rowIndex], visibleMonths);
    const rowElement = document.querySelector(`#keyfiyetBody tr:nth-child(${rowIndex + 1})`);
    const avgCell = rowElement?.querySelector(".avg");
    if (avgCell) {
      const levelClass = getScoreLevel(avg);
      const rowElement = document.querySelector(`#keyfiyetBody tr:nth-child(${rowIndex + 1})`);
      if (rowElement) rowElement.className = levelClass;
      avgCell.innerHTML = `
        <div class="keyfiyet-avg-progress ${levelClass}">
          <div class="keyfiyet-avg-track"><i style="width:${Math.max(0, Math.min(100, avg))}%"></i></div>
          <strong>${formatRankAverage(avg)}</strong>
        </div>
      `;
    }
  }
}

function renderPage() {
  const students = getStudents();
  students.forEach(ensureKeyfiyetData);
  saveStudents(students);

  renderStudents();
  renderMonthControls();

  const student = getSelectedStudent();
  setHeader(student);

  if (!student && currentStudentId !== ALL_STUDENTS_VALUE) {
    $("#keyfiyetHead").innerHTML = `<tr><th>Değerlendirme Kriteri</th><th>Ortalama</th></tr>`;
    $("#keyfiyetBody").innerHTML = `<tr><td colspan="2" class="empty-table-row">Henüz talebe yok.</td></tr>`;
    renderSummary([]);
    return;
  }

  if (currentStudentId === ALL_STUDENTS_VALUE) {
    const rows = buildAggregateRows(students);
    renderTable(rows, false);
    renderSummary(rows);
    return;
  }

  ensureKeyfiyetData(student);
  renderTable(student.keyfiyetRows, true);
  renderSummary(student.keyfiyetRows);
}

$("#keyfiyetStudentSelect")?.addEventListener("change", () => {
  currentStudentId = $("#keyfiyetStudentSelect").value;
  renderPage();
});

$("#keyfiyetAddMonthBtn")?.addEventListener("click", () => {
  const selected = $("#keyfiyetAddMonthSelect").value;
  if (!selected) return;

  if (selected === "__ALL__") {
    saveVisibleMonths([...allMonths]);
    renderPage();
    return;
  }

  const visibleMonths = getVisibleMonths();
  if (!visibleMonths.includes(selected)) {
    visibleMonths.push(selected);
    visibleMonths.sort((a, b) => allMonths.indexOf(a) - allMonths.indexOf(b));
    saveVisibleMonths(visibleMonths);
  }
  renderPage();
});

$("#keyfiyetRemoveMonthBtn")?.addEventListener("click", () => {
  const selected = $("#keyfiyetRemoveMonthSelect").value;
  if (!selected) return;

  if (selected === "__ALL__") {
    saveVisibleMonths([]);
    renderPage();
    return;
  }

  const visibleMonths = getVisibleMonths().filter((month) => month !== selected);
  saveVisibleMonths(visibleMonths);
  renderPage();
});

$("#keyfiyetBody")?.addEventListener("input", (event) => {
  const input = event.target.closest(".keyfiyet-score-input");
  if (!input) return;
  if (currentStudentId === ALL_STUDENTS_VALUE) return;

  const clean = sanitizeScore(input.value);
  if (input.value !== clean) input.value = clean;

  const students = getStudents();
  const student = students.find((item) => item.id === currentStudentId);
  if (!student) return;

  ensureKeyfiyetData(student);
  const rowIndex = Number(input.dataset.row);
  const month = input.dataset.month;
  student.keyfiyetRows[rowIndex].scores[month] = input.value;
  saveStudents(students);
  refreshActiveCalculations(student.keyfiyetRows, rowIndex);
});

$("#keyfiyetClearBtn")?.addEventListener("click", () => {
  const students = getStudents();
  const student = students.find((item) => item.id === currentStudentId);
  if (!student) return;

  student.keyfiyetRows = makeDefaultRows().map((row) => ({
    ...row,
    scores: Object.fromEntries(allMonths.map((month) => [month, ""]))
  }));
  saveStudents(students);
  renderPage();
});

$("#keyfiyetSaveBtn")?.addEventListener("click", () => {
  saveStudents(getStudents());
  const btn = $("#keyfiyetSaveBtn");
  const oldText = btn.textContent;
  btn.textContent = "Kaydedildi";
  btn.disabled = true;
  setTimeout(() => {
    btn.textContent = oldText;
    btn.disabled = false;
  }, 1100);
});

$("#keyfiyetRefreshBtn")?.addEventListener("click", renderPage);

function goToKeyfiyetHome() {
  window.location.href = "admin.html";
}

$("#keyfiyetUpdateBtn")?.addEventListener("click", goToKeyfiyetHome);
$("#keyfiyetUpdateBtnExtra")?.addEventListener("click", goToKeyfiyetHome);

renderPage();

/* Merkezi Talebe İsim Listesi bağlantısı */
function refreshKeyfiyetFromStudentMasterList() {
  try { renderPage(); } catch (error) {}
}
window.addEventListener("spy:student-list-changed", refreshKeyfiyetFromStudentMasterList);
window.addEventListener("storage", (event) => {
  if (event.key === STUDENT_KEY) refreshKeyfiyetFromStudentMasterList();
});
