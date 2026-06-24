if (sessionStorage.getItem("adminLoggedIn") !== "true") {
  window.location.href = "index.html";
}

const STUDENT_KEY = "spy_students";
const EXIT_KEY = "spy_exit_students";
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

function getExitRecords() {
  try { return JSON.parse(localStorage.getItem(EXIT_KEY)) || []; }
  catch { return []; }
}

function saveExitRecords(records) {
  localStorage.setItem(EXIT_KEY, JSON.stringify(records));
}

function fillStudents() {
  const select = $("#exitStudent");
  const students = getStudents();

  if (!select) return;
  select.innerHTML = '<option value="">Talebe seçiniz</option>';

  students.forEach((student) => {
    const option = document.createElement("option");
    option.value = student.id;
    option.textContent = student.name || "İsimsiz Talebe";
    select.appendChild(option);
  });

  if (students.length === 0) {
    const warning = $("#exitWarning");
    if (warning) warning.textContent = "Kayıtlı talebe bulunmamaktadır.";
  }
}

const exitForm = $("#exitForm");
if (exitForm) exitForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const studentId = $("#exitStudent").value;
  const exitDate = $("#exitDate").value;
  const exitNote = $("#exitNote")?.value.trim() || "";
  const staffOpinion = $("#staffOpinion")?.value.trim() || "";

  if (!studentId || !exitDate) {
    const warning = $("#exitWarning");
    if (warning) warning.textContent = "Talebe ve tarih seçiniz.";
    return;
  }

  const students = getStudents();
  const student = students.find((item) => item.id === studentId);

  if (!student) {
    const warning = $("#exitWarning");
    if (warning) warning.textContent = "Talebe bulunamadı.";
    return;
  }

  const records = getExitRecords();
  records.push({
    ...student,
    exitDate,
    exitNote,
    staffOpinion,
    exitedAt: new Date().toISOString()
  });

  const activeStudents = students.filter((item) => item.id !== studentId);

  saveExitRecords(records);
  window.SPYDataStore?.markStudentsDeleted?.([studentId]);
  saveStudents(activeStudents);

  const currentId = localStorage.getItem("spy_current_student_id");
  if (currentId === studentId) localStorage.removeItem("spy_current_student_id");
  /* v97.8: kayıt sonrası aynı sayfada kal */
});

fillStudents();

/* Personel Görüşü alanı destek kodu */
document.addEventListener("DOMContentLoaded", function () {
  const form = document.querySelector("form");
  if (!form) return;

  form.addEventListener("submit", function () {
    const staffOpinionInput = document.getElementById("staffOpinion");
    if (!staffOpinionInput) return;

    window.__lastStaffOpinion = staffOpinionInput.value.trim();
  }, true);
});

/* ayrilisStaffOpinionFinalPatch - Personel Görüşü kayda eklensin */
document.addEventListener("DOMContentLoaded", function () {
  const form = document.querySelector("form");
  const staffOpinionInput = document.getElementById("staffOpinion");
  if (!form || !staffOpinionInput) return;

  form.addEventListener("submit", function () {
    const staffOpinion = staffOpinionInput.value.trim();

    setTimeout(function () {
      const possibleKeys = [
        "studentDepartures",
        "departures",
        "departureRecords",
        "studentExitRecords",
        "ayrilisKayitlari"
      ];

      possibleKeys.forEach(function (key) {
        try {
          const raw = localStorage.getItem(key);
          if (!raw) return;

          const data = JSON.parse(raw);
          if (!Array.isArray(data) || !data.length) return;

          const last = data[data.length - 1];
          if (last && typeof last === "object" && !Object.prototype.hasOwnProperty.call(last, "staffOpinion")) {
            last.staffOpinion = staffOpinion;
            localStorage.setItem(key, JSON.stringify(data));
          }
        } catch (error) {}
      });
    }, 50);
  }, true);
});

/* Merkezi Talebe İsim Listesi bağlantısı */
function refreshExitStudentList() {
  try { fillStudents(); } catch (error) {}
}
window.addEventListener("spy:student-list-changed", refreshExitStudentList);
window.addEventListener("storage", (event) => {
  if (event.key === STUDENT_KEY) refreshExitStudentList();
});
