if (sessionStorage.getItem("adminLoggedIn") !== "true") {
  window.location.href = "index.html";
}

const STUDENT_KEY = "spy_students";
const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(window.location.search);
const isDenemeModalFrame = false;
const isDenemeDetailView = false;
let studentId = "";
let denemeDetailModalOpenId = "";
const denemeDetailTemplate = document.querySelector(".trial-card")?.innerHTML || "";

let students = [];
let student = null;

const subjects = [
  ["turkish", "Türkçe"],
  ["social", "Sosyal"],
  ["religion", "Din Kültürü"],
  ["language", "Yabancı Dil"],
  ["math", "Matematik"],
  ["science", "Fen Bilimleri"]
];

const SUBJECT_MAX_NET = {
  turkish: 20,
  social: 10,
  religion: 10,
  language: 10,
  math: 20,
  science: 20
};

function maxNetForSubject(key) {
  return SUBJECT_MAX_NET[key] || 20;
}

function boundedNet(row, key) {
  return Math.min(toNumber(row?.[key]), maxNetForSubject(key));
}

function formatTrialDate(value) {
  if (!value) return "-";
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return value;
  return `${match[3]}.${match[2]}.${match[1]}`;
}

function getStudents() {
  if (window.SPYDataStore?.readStudents) return window.SPYDataStore.readStudents();
  try { return JSON.parse(localStorage.getItem(STUDENT_KEY)) || []; }
  catch { return []; }
}

function saveStudents() {
  if (window.SPYDataStore?.safeSetStudents) {
    students = window.SPYDataStore.safeSetStudents(students);
    return;
  }
  localStorage.setItem(STUDENT_KEY, JSON.stringify(students));
}

function loadState() {
  students = getStudents();
  student = studentId ? students.find((item) => item.id === studentId) || null : null;

  students.forEach((item) => {
    if (!Array.isArray(item.trialRows)) item.trialRows = [];
  });

  if (student) {
    localStorage.setItem("spy_current_student_id", student.id);
    if (!Array.isArray(student.trialRows)) student.trialRows = [];
  }
}

function makeEmptyRow() {
  const row = {
    id: globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : String(Date.now() + Math.random()),
    date: "",
    examName: ""
  };

  subjects.forEach(([key]) => {
    row[key] = "";
  });

  row.score = "";
  return row;
}

function toNumber(value) {
  const number = Number(String(value).replace(",", "."));
  if (!Number.isFinite(number) || number < 0) return 0;
  return number;
}

function formatNumber(value, digits = 1) {
  const number = Number(value || 0);
  if (!Number.isFinite(number)) return "0,0";
  return number.toFixed(1).replace(".", ",");
}

function formatScore(value) {
  const number = Number(value || 0);
  if (!Number.isFinite(number)) return "0,0";
  return number.toFixed(1).replace(".", ",");
}

function rowNet(row) {
  return subjects.reduce((sum, [key]) => sum + boundedNet(row, key), 0);
}

function classLevel() {
  const match = String(student?.className || "").match(/[5-8]/);
  return match ? match[0] : "8";
}

function rowScore(row) {
  const level = classLevel();

  /*
    Yaklaşık deneme puanı hesabı:
    - Resmî LGS puanı standart sapma ve Türkiye ortalamalarıyla değişir.
    - Bu panelde girilen değerler net olduğu için okul içi takip amacıyla sabit ölçekli hesaplama yapılır.
    - 8. sınıf LGS ağırlığı baz alınır: Türkçe, Matematik, Fen = 4; Sosyal/İnkılap, Din, Yabancı Dil = 1.
    - Kullanıcının istediği alt taban doğrultusunda en düşük puan 196 alınır.
    - Tam net 500 puana ölçeklenir.
  */
  const baseScore = 196;
  const maxScore = 500;
  const scoreRange = maxScore - baseScore;

  const coefficientsByClass = {
    "5": { turkish: 4, social: 1, religion: 1, language: 1, math: 4, science: 4 },
    "6": { turkish: 4, social: 1, religion: 1, language: 1, math: 4, science: 4 },
    "7": { turkish: 4, social: 1, religion: 1, language: 1, math: 4, science: 4 },
    "8": { turkish: 4, social: 1, religion: 1, language: 1, math: 4, science: 4 }
  };

  const maxNetByClass = {
    "5": { ...SUBJECT_MAX_NET },
    "6": { ...SUBJECT_MAX_NET },
    "7": { ...SUBJECT_MAX_NET },
    "8": { ...SUBJECT_MAX_NET }
  };

  const coefficients = coefficientsByClass[level] || coefficientsByClass["8"];
  const maxNet = maxNetByClass[level] || maxNetByClass["8"];

  const weightedNet =
    Math.min(toNumber(row.turkish), maxNet.turkish) * coefficients.turkish +
    Math.min(toNumber(row.social), maxNet.social) * coefficients.social +
    Math.min(toNumber(row.religion), maxNet.religion) * coefficients.religion +
    Math.min(toNumber(row.language), maxNet.language) * coefficients.language +
    Math.min(toNumber(row.math), maxNet.math) * coefficients.math +
    Math.min(toNumber(row.science), maxNet.science) * coefficients.science;

  const maxWeightedNet =
    maxNet.turkish * coefficients.turkish +
    maxNet.social * coefficients.social +
    maxNet.religion * coefficients.religion +
    maxNet.language * coefficients.language +
    maxNet.math * coefficients.math +
    maxNet.science * coefficients.science;

  if (weightedNet <= 0) return 0;

  return Math.round((baseScore + ((weightedNet / maxWeightedNet) * scoreRange)) * 100) / 100;
}

function rowScoreForStudent(item, row) {
  const levelMatch = String(item?.className || "").match(/[5-8]/);
  const level = levelMatch ? levelMatch[0] : "8";

  const baseScore = 196;
  const maxScore = 500;
  const scoreRange = maxScore - baseScore;

  const coefficientsByClass = {
    "5": { turkish: 4, social: 1, religion: 1, language: 1, math: 4, science: 4 },
    "6": { turkish: 4, social: 1, religion: 1, language: 1, math: 4, science: 4 },
    "7": { turkish: 4, social: 1, religion: 1, language: 1, math: 4, science: 4 },
    "8": { turkish: 4, social: 1, religion: 1, language: 1, math: 4, science: 4 }
  };

  const maxNetByClass = {
    "5": { ...SUBJECT_MAX_NET },
    "6": { ...SUBJECT_MAX_NET },
    "7": { ...SUBJECT_MAX_NET },
    "8": { ...SUBJECT_MAX_NET }
  };

  const coefficients = coefficientsByClass[level] || coefficientsByClass["8"];
  const maxNet = maxNetByClass[level] || maxNetByClass["8"];

  const weightedNet =
    Math.min(toNumber(row.turkish), maxNet.turkish) * coefficients.turkish +
    Math.min(toNumber(row.social), maxNet.social) * coefficients.social +
    Math.min(toNumber(row.religion), maxNet.religion) * coefficients.religion +
    Math.min(toNumber(row.language), maxNet.language) * coefficients.language +
    Math.min(toNumber(row.math), maxNet.math) * coefficients.math +
    Math.min(toNumber(row.science), maxNet.science) * coefficients.science;

  const maxWeightedNet =
    maxNet.turkish * coefficients.turkish +
    maxNet.social * coefficients.social +
    maxNet.religion * coefficients.religion +
    maxNet.language * coefficients.language +
    maxNet.math * coefficients.math +
    maxNet.science * coefficients.science;

  if (weightedNet <= 0) return 0;

  return Math.round((baseScore + ((weightedNet / maxWeightedNet) * scoreRange)) * 100) / 100;
}

function bestTrialStudentSummary() {
  const results = students.map((item) => {
    const rows = Array.isArray(item.trialRows) ? item.trialRows : [];
    const filledRows = rows.filter((row) => subjects.some(([key]) => toNumber(row[key]) > 0) || toNumber(row.score) > 0);

    if (!filledRows.length) {
      return { student: item, averageNet: 0, averageScore: 0, count: 0 };
    }

    const totalNet = filledRows.reduce((sum, row) => sum + rowNet(row), 0);
    const totalScore = filledRows.reduce((sum, row) => sum + rowScoreForStudent(item, row), 0);

    return {
      student: item,
      averageNet: totalNet / filledRows.length,
      averageScore: totalScore / filledRows.length,
      count: filledRows.length
    };
  }).filter((item) => item.count > 0 && item.averageScore > 0);

  results.sort((a, b) => {
    if (b.averageScore !== a.averageScore) return b.averageScore - a.averageScore;
    return b.averageNet - a.averageNet;
  });

  return results[0] || null;
}

function weakTrialStudentSummary() {
  const results = students.map((item) => {
    const rows = Array.isArray(item.trialRows) ? item.trialRows : [];
    const filledRows = rows.filter((row) => subjects.some(([key]) => toNumber(row[key]) > 0) || toNumber(row.score) > 0);

    if (!filledRows.length) {
      return { student: item, averageNet: 0, averageScore: 0, count: 0 };
    }

    const totalNet = filledRows.reduce((sum, row) => sum + rowNet(row), 0);
    const totalScore = filledRows.reduce((sum, row) => sum + rowScoreForStudent(item, row), 0);

    return {
      student: item,
      averageNet: totalNet / filledRows.length,
      averageScore: totalScore / filledRows.length,
      count: filledRows.length
    };
  }).filter((item) => item.count > 0 && item.averageScore > 0);

  results.sort((a, b) => {
    if (a.averageScore !== b.averageScore) return a.averageScore - b.averageScore;
    return a.averageNet - b.averageNet;
  });

  return results[0] || null;
}

function updateBestTrialStudentCard() {
  const best = bestTrialStudentSummary();
  const weak = weakTrialStudentSummary();

  const nameEl = $("#trialBestStudentName");
  const infoEl = $("#trialBestStudentInfo");
  const weakNameEl = $("#trialWeakStudentName");
  const weakInfoEl = $("#trialWeakStudentInfo");

  if (nameEl && infoEl) {
    if (!best) {
      nameEl.textContent = "-";
      infoEl.textContent = "Net: 0 • Puan: 0 / 500";
    } else {
      nameEl.textContent = best.student?.name || "İsimsiz Talebe";
      infoEl.textContent = `🏅 Net: ${formatNumber(best.averageNet, 2)} • Puan: ${formatScore(best.averageScore)} / 500`;
    }
  }

  if (weakNameEl && weakInfoEl) {
    if (!weak) {
      weakNameEl.textContent = "-";
      weakInfoEl.textContent = "Net: 0 • Puan: 0 / 500";
    } else {
      weakNameEl.textContent = weak.student?.name || "İsimsiz Talebe";
      weakInfoEl.textContent = `📉 Net: ${formatNumber(weak.averageNet, 2)} • Puan: ${formatScore(weak.averageScore)} / 500`;
    }
  }
}

function scoreColor(value) {
  if (value >= 430) return "trial-score-high";
  if (value >= 360) return "trial-score-mid";
  if (value >= 320) return "trial-score-orange";
  return "trial-score-low";
}

function trialPublisherOptions() {
  return [
    "Hepsi",
    "3D Yayınları",
    "Açı Yayınları",
    "Aday Yayınları",
    "Adrenalin Yayınları",
    "Alan Yayınları",
    "Algoritma Yayınları",
    "Altın Karma Yayınları",
    "Altınküre Yayınları",
    "An Yayınları",
    "Analiz Yayınları",
    "Ankara Yayınları",
    "Arı Yayınları",
    "Artı Zeka Yayınları",
    "Ata Yayınları",
    "Atom Yayınları",
    "Av Yayınları",
    "Ay Serisi Yayınevi",
    "Aydın Yayınları",
    "Bahçeşehir Yayınları",
    "Benim Hocam Yayınları",
    "Berkay Yayınları",
    "Beş Yayınları İşler",
    "Beş Yıldız Yayınları",
    "Beyin Takımı",
    "Bilal Işıklı",
    "Bilfen",
    "Bilim Anahtarı Yayınları",
    "Böf Yayınları",
    "Birey Eğitim Yayınları",
    "Bursa Modern Akademi",
    "CRF Yayınları",
    "Çağlar Sayhan Akademi",
    "Çanta Yayınları",
    "Çözüm Yayınları",
    "Doğan Akademi",
    "Doğru Tahmin",
    "Edebiyat Sokağı Yayınları",
    "Edu Yayınları",
    "Efor Yayınevi",
    "Efsane Yayınları",
    "Eis Yayınları",
    "Eksen Yayınları",
    "Elit Yayınları",
    "Ephesus",
    "Etap Yayınları",
    "Etkili Matematik",
    "Fatih Ay Yayınları",
    "Fen Bilimleri",
    "Fenomen Okul",
    "Fenomen Yayınları",
    "Fi Yayınları",
    "Final Yayınları",
    "Fit Yayınları",
    "Full Yayınları",
    "Fuzem Yayınları",
    "Gezegen Yayıncılık",
    "Gizli Yayınları",
    "Günay Yayınları",
    "Gür Yayınları",
    "Hacettepe Yayınları",
    "Helyum Yayınları",
    "Hız Yayınları",
    "Hızlı Ve Akıllı Yayınları",
    "Hiper Zeka Yayınları",
    "IQ Yayınları",
    "İkon Yayınları",
    "İksir",
    "İpucu Yayınları",
    "İsem Yayınları",
    "İşleyen Zeka",
    "Kafa Dengi Yayınları",
    "Kanguru Yayınları",
    "Karekök Yayınları",
    "Klasman Yayınları",
    "KR Akademi",
    "Krallar Karması",
    "Kurumsal Yayınları",
    "Kurumsal",
    "Kültür Yayınları",
    "LGS",
    "Lider Eğitim Kurumları",
    "Limit Yayınları",
    "Madalyon Yayıncılık",
    "Magma Yayınları",
    "Maraton Yayınları",
    "MEB",
    "Metin Yayınları",
    "Miray Yayınları",
    "Mirror Yayınları",
    "Mobese Yayınevi",
    "Model Yayınları",
    "Motivasyon Yayınları",
    "Mozaik Yayınları",
    "Muba Yayınları",
    "Nartest Yayınları",
    "Neon Yayınları",
    "Netiz Yayınları",
    "Newton Yayınları",
    "NFT Yayınları",
    "Nitelik Yayınları",
    "Oksijen Yayınları",
    "Okulistik",
    "Okyanus Yayınları",
    "Omage Yayınları",
    "Özkurbir Yayınları",
    "Palme Yayınevi",
    "Paraf Yayınları",
    "Paylaşım Yayınları",
    "Pesa Yayınları",
    "Pi Kanguru",
    "Pisagor Yayınları",
    "Pruva Yayınları",
    "Puan Yayınları",
    "Radikal Yayınevi",
    "Retro Yayınları",
    "Rota Akademi Yayınları",
    "Sebit Yayınevi",
    "Sevinç Yayınları",
    "Sınav Yayınları",
    "Simya Yayınları",
    "Sinan Kuzucu Yayınları",
    "Son Viraj İşler",
    "Süreç Yayınları",
    "Şeker Portakalı Yayınları",
    "Tam Puan Yayınları",
    "Tammat Yayınları",
    "Tandem Yayınları",
    "Ted Koleji Yayınları",
    "Teorem Yayınları",
    "Tesla Yayınları",
    "Test Grup",
    "Test Vakti",
    "Tonguç",
    "Töder Yayınları",
    "Tözok Yayınları",
    "Uğur Yayınları",
    "Ulti Yayınları",
    "ÜçDörtBeş",
    "Ünlüler Yayınları",
    "Vip Elit Karma Denemeleri",
    "Vip Yayınları",
    "Workwin Yayınları",
    "X Yayınları",
    "Yanıt Yayınları",
    "Yargı Yayınları",
    "Yıldızlar Ligi",
    "Yok Yok Yayınları",
    "Zafer Yayınları",
    "Zeka Küpü Yayınları",
    "Derslig",
    "Gama Okul Yayınları",
    "Kida Yayınları",
    "Kırmızı Beyaz Yayınları",
    "Koza Yayınları",
    "Mavi Deniz Yayınları",
    "Sadık Uygun Yayınları",
    "Tudem Yayınları",
    "Üçgen Akademi",
    "Deneme 1",
    "Deneme 2",
    "Deneme 3",
    "Deneme 4",
    "Deneme 5",
    "Genel Deneme",
    "Kurumsal Deneme",
    "LGS Prova Denemesi",
    "Kazanım Değerlendirme",
    "Diğer"
  ];
}

function escapeHtmlAttr(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function publisherSelect(row) {
  const value = row.examName || "";
  const options = ['<option value="">Seçiniz</option>']
    .concat(trialPublisherOptions().map((name) => {
      const safeName = escapeHtmlAttr(name);
      return `<option value="${safeName}" ${value === name ? "selected" : ""}>${safeName}</option>`;
    }));

  return `<select class="trial-input trial-publisher-select" data-id="${escapeHtmlAttr(row.id)}" data-key="examName">${options.join("")}</select>`;
}

function inputCell(row, key, type = "text") {
  const value = row[key] ?? "";
  const inputmode = key === "date" ? "" : ' inputmode="decimal"';
  return `<input class="trial-input" data-id="${row.id}" data-key="${key}" type="${type}" value="${value}"${inputmode} autocomplete="off" />`;
}

function subjectCell(row, key) {
  if (student) return inputCell(row, key);
  return `<span class="trial-readonly-net">${formatNumber(boundedNet(row, key), 2)}</span>`;
}

function fillTrialStudentSelect() {
  const select = $("#trialStudentSelect");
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

function fillTrialPublisherList() {
  const list = document.querySelector("#trialPublisherList");
  if (!list) return;

  list.innerHTML = trialPublisherOptions()
    .filter((name) => name && name !== "Hepsi")
    .map((name) => `<option value="${escapeHtmlAttr(name)}"></option>`)
    .join("");
}

function syncDenemeTopControls() {
  const classInfo = document.querySelector("#trialClassInfo");
  const addButton = document.querySelector("#trialTopAddRowBtn");

  if (classInfo) {
    const selectedClass = student ? (student.className || "") : "";
    classInfo.disabled = false;
    classInfo.value = selectedClass || "";
    classInfo.title = student ? "Talebenin sınıfını seç" : "Sınıf Seçiniz seçiliyken tüm sınıflar gösterilir";
  }

  if (addButton) {
    addButton.disabled = !student;
    addButton.title = student ? "Seçili öğrenci için net hesaplama satırı ekle" : "Deneme eklemek için önce öğrenci seçin";
  }

  const dateInput = document.querySelector("#trialGlobalDate");
  if (dateInput && !dateInput.value) {
    dateInput.value = "";
  }
}

function switchStudentForTrial(newId) {
  if (!newId) return;
  const selected = students.find((item) => item.id === newId) || null;
  if (!selected) return;

  studentId = newId;
  student = selected;
  denemeDetailModalOpenId = newId;
  localStorage.setItem("spy_current_student_id", selected.id);
  if (!Array.isArray(student.trialRows)) student.trialRows = [];

  fillTrialStudentSelect();
  fillTrialPublisherList();
  syncDenemeTopControls();
  renderRows();
  renderSummary();
  updateBestTrialStudentCard();
  updateReportButtonState();
}

function getActiveStudentsForTrial() {
  if (student) return [student];
  return students;
}

function getTrialRowsForStudent(item) {
  if (!Array.isArray(item.trialRows)) item.trialRows = [];
  return item.trialRows;
}

function activeTrialRows() {
  if (student) return student.trialRows;

  return getActiveStudentsForTrial().flatMap((item) =>
    getTrialRowsForStudent(item).map((row, index) => ({
      ...row,
      __studentId: item.id,
      __studentName: item.name || "İsimsiz Talebe",
      __className: item.className || "-",
      __mentor: item.mentor || "-",
      __trialIndex: index + 1
    }))
  );
}

function renderRows() {
  const tbody = $("#trialBody");
  tbody.innerHTML = "";

  const rowsToRender = activeTrialRows();

  if (rowsToRender.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td colspan="11" class="empty-table-row deneme-empty-row">
        <div class="deneme-empty-state">
          <div class="deneme-empty-icon">📝</div>
          <strong>Henüz deneme kaydı yok.</strong>
          <p>Başlamak için üstteki öğrenci, tarih ve deneme adını seçip “Net Hesapla” butonuna bas.</p>
          <button class="row-add-button" type="button" data-add-trial-row>Ekle</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
    renderTrialSubjectHeaderTotals();
    return;
  }

  rowsToRender.forEach((row, index) => {
    const totalNet = rowNet(row);
    const ownerStudent = row.__studentId ? students.find((item) => item.id === row.__studentId) : student;
    const score = ownerStudent ? rowScoreForStudent(ownerStudent, row) : rowScore(row);
    const previousScore = student && index > 0 ? rowScore(student.trialRows[index - 1]) : 0;

    const tr = document.createElement("tr");
    if (index > 0 && score < previousScore) tr.classList.add("trial-row-down");
    tr.innerHTML = `
      <td class="action-cell">
        ${student ? `<button class="tiny-add action-add-row" type="button" data-add-trial-row>+ Ekle</button>
        <button class="tiny-delete action-delete-row" type="button" data-delete-trial-row="${row.id}">Sil</button>` : `<button class="tiny-delete action-delete-row" type="button" data-delete-trial-row="${row.id}" data-delete-trial-student="${row.__studentId || ''}">Sil</button>`}
      </td>
      <td>${student ? inputCell(row, "date", "date") : `<div class="all-student-row-name">${formatTrialDate(row.date)}</div>`}</td>
      <td>${student ? publisherSelect(row) : `<div class="all-student-row-name">${row.examName || "-"}</div><small>${row.__studentName || "-"} • ${row.__className || "-"}</small>`}</td>
      <td>${subjectCell(row, "turkish")}</td>
      <td>${subjectCell(row, "social")}</td>
      <td>${subjectCell(row, "religion")}</td>
      <td>${subjectCell(row, "language")}</td>
      <td>${subjectCell(row, "math")}</td>
      <td>${subjectCell(row, "science")}</td>
      <td class="trial-net" data-trial-net="${row.id}">${formatNumber(totalNet, 2)}</td>
      <td>
        <div class="trial-score-wrap" data-trial-score="${row.id}">
          <span class="trial-score-bar"><span class="${scoreColor(score)}" style="width:${Math.min(100, Math.max(0, ((score - 196) / 304) * 100))}%"></span></span>
          <strong class="${scoreColor(score)}-text">${formatScore(score)} / 500</strong>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function summary() {
  const rows = activeTrialRows();
  const count = rows.length;

  if (count === 0) {
    return {
      averageNet: 0,
      averageScore: 0,
      lowestSubject: "-",
      lowestSubjectAverage: 0,
      highestSubject: "-",
      highestSubjectAverage: 0,
      bestTrial: "-",
      bestTrialInfo: "0 / 500"
    };
  }

  const averageNet = rows.reduce((sum, row) => sum + rowNet(row), 0) / count;
  const averageScore = rows.reduce((sum, row) => sum + rowScore(row), 0) / count;

  const subjectAverages = subjects.map(([key, label]) => {
    const avg = rows.reduce((sum, row) => sum + boundedNet(row, key), 0) / count;
    return { key, label, avg };
  });

  const lowest = subjectAverages.reduce((min, item) => item.avg < min.avg ? item : min, subjectAverages[0]);
  const highest = subjectAverages.reduce((max, item) => item.avg > max.avg ? item : max, subjectAverages[0]);

  let bestIndex = 0;
  let bestScore = rowScore(rows[0]);

  rows.forEach((row, index) => {
    const score = rowScore(row);
    if (score > bestScore) {
      bestScore = score;
      bestIndex = index;
    }
  });

  const bestRow = rows[bestIndex];

  return {
    averageNet,
    averageScore,
    lowestSubject: lowest.label,
    lowestSubjectAverage: lowest.avg,
    highestSubject: highest.label,
    highestSubjectAverage: highest.avg,
    bestTrial: `${bestIndex + 1}. Deneme`,
    bestTrialInfo: `${bestRow.date || "-"} · ${formatScore(bestScore)} / 500`
  };
}

function refreshTrialRow(row) {
  const netCell = document.querySelector(`[data-trial-net="${row.id}"]`);
  const scoreWrap = document.querySelector(`[data-trial-score="${row.id}"]`);
  const score = rowScore(row);

  if (netCell) netCell.textContent = formatNumber(rowNet(row), 2);

  if (scoreWrap) {
    scoreWrap.innerHTML = `
      <span class="trial-score-bar"><span class="${scoreColor(score)}" style="width:${Math.min(100, Math.max(0, ((score - 196) / 304) * 100))}%"></span></span>
      <strong class="${scoreColor(score)}-text">${formatScore(score)} / 500</strong>
    `;
  }

  const rowIndex = student.trialRows.findIndex((item) => item.id === row.id);
  const tr = scoreWrap ? scoreWrap.closest("tr") : null;
  if (tr && rowIndex > 0) {
    const previousScore = rowScore(student.trialRows[rowIndex - 1]);
    tr.classList.toggle("trial-row-down", score < previousScore);
  }
}

function renderTrialSubjectHeaderTotals() {
  const rows = activeTrialRows();
  const headerMap = {
    turkish: "Türkçe",
    social: "Sosyal",
    religion: "Din Kültürü",
    language: "Yabancı Dil",
    math: "Matematik",
    science: "Fen Bilimleri"
  };

  subjects.forEach(([key]) => {
    const header = document.querySelector(`[data-trial-subject-head="${key}"]`);
    if (!header) return;

    const totalNet = rows.reduce((sum, row) => sum + boundedNet(row, key), 0);
    header.innerHTML = `<span class="trial-head-label">${headerMap[key]}</span><span class="trial-head-value">${formatNumber(totalNet, 1)}</span>`;
  });

  const totalNetHead = document.querySelector('[data-trial-total-net-head="true"]');
  if (totalNetHead) {
    const allTotalNet = rows.reduce((sum, row) => sum + rowNet(row), 0);
    totalNetHead.innerHTML = `<span class="trial-head-label">Toplam Net</span><span class="trial-head-value">${formatNumber(allTotalNet, 1)}</span>`;
  }

  const scoreHead = document.querySelector('[data-trial-score-head="true"]');
  if (scoreHead) {
    const values = rows.map((row) => rowScore(row)).filter((value) => value > 0);
    const avgScore = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
    scoreHead.innerHTML = `<span class="trial-head-label">Puan</span><span class="trial-head-value">${formatScore(avgScore)}</span>`;
  }
}

function setText(selector, value) {
  const element = $(selector);
  if (element) element.textContent = value;
}

function renderSummary() {
  const data = summary();

  renderTrialSubjectHeaderTotals();

  setText("#averageNet", formatNumber(data.averageNet, 2));
  setText("#averageScore", `${formatScore(data.averageScore)} / 500`);
  setText("#lowestSubject", data.lowestSubject);
  setText("#lowestSubjectInfo", `Ortalama ${formatNumber(data.lowestSubjectAverage, 2)} Net`);
  setText("#highestSubject", data.highestSubject);
  setText("#highestSubjectInfo", `Ortalama ${formatNumber(data.highestSubjectAverage, 2)} Net`);
  setText("#topLowestSubject", data.lowestSubject);
  setText("#topLowestSubjectInfo", `Ortalama ${formatNumber(data.lowestSubjectAverage, 2)} Net`);
  setText("#topHighestSubject", data.highestSubject);
  setText("#topHighestSubjectInfo", `Ortalama ${formatNumber(data.highestSubjectAverage, 2)} Net`);
  setText("#bestTrial", data.bestTrial);
  setText("#bestTrialInfo", data.bestTrialInfo);
}

function trialRowsForReport(item) {
  return getTrialRowsForStudent(item).filter((row) => {
    const hasSubjectNet = subjects.some(([key]) => toNumber(row[key]) > 0);
    return hasSubjectNet || toNumber(row.score) > 0 || row.date || row.examName;
  });
}

function trialSubjectMessageLine(row, key, label) {
  const net = boundedNet(row, key);
  return `${label}: ${formatNumber(net, 2)} net`;
}

function buildTrialReportText(item) {
  const rows = trialRowsForReport(item);
  const studentName = item?.name || "İsimsiz Talebe";
  const className = item?.className || "-";
  const title = `${studentName} deneme takip özeti (${className})`;

  if (rows.length === 0) {
    return `${title}: Henüz deneme kaydı bulunmamaktadır.`;
  }

  const lines = [title];
  let totalNet = 0;
  let totalScore = 0;

  rows.forEach((row, index) => {
    const rowDate = row.date ? formatTrialDate(row.date) : "Tarih girilmedi";
    const examName = row.examName || "Deneme adı/yayın girilmedi";
    const net = rowNet(row);
    const score = rowScoreForStudent(item, row);

    totalNet += net;
    totalScore += score;

    lines.push("");
    lines.push(`${index + 1}. Deneme`);
    lines.push(`Tarih: ${rowDate}`);
    lines.push(`Yayın/Deneme: ${examName}`);

    subjects.forEach(([key, label]) => {
      lines.push(trialSubjectMessageLine(row, key, label));
    });

    lines.push(`Toplam Net: ${formatNumber(net, 2)}`);
    lines.push(`Puan: ${formatScore(score)} / 500`);
  });

  const averageNet = totalNet / rows.length;
  const averageScore = totalScore / rows.length;

  lines.push("");
  lines.push(`Genel Özet: ${rows.length} deneme, ortalama net ${formatNumber(averageNet, 2)}, ortalama puan ${formatScore(averageScore)} / 500.`);

  return lines.join("\n");
}

function getTrialReportText() {
  const activeStudents = getActiveStudentsForTrial();

  if (activeStudents.length === 0) {
    return "Deneme takip kaydı için talebe bulunmamaktadır.";
  }

  return activeStudents
    .map((item) => buildTrialReportText(item))
    .join("\n\n----------------\n\n");
}

function hasAnyTrialReportRow() {
  return getActiveStudentsForTrial().some((item) => trialRowsForReport(item).length > 0);
}

function updateReportButtonState() {
  const button = $("#reportButton");
  if (!button) return;

  const hasReport = hasAnyTrialReportRow();
  button.disabled = !hasReport;
  button.classList.toggle("is-disabled", !hasReport);
  button.title = hasReport ? "Deneme raporunu aç" : "Rapor için önce deneme kaydı oluşturun";
}

function escapeReportHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function openTrialReport() {
  syncTrialFormInputs();
  saveStudents();

  if (!hasAnyTrialReportRow()) {
    alert("Rapor oluşturmak için önce en az bir deneme kaydı girin.");
    updateReportButtonState();
    return;
  }

  const activeStudents = getActiveStudentsForTrial();
  const allRows = activeStudents.flatMap((item) => trialRowsForReport(item).map((row) => ({ item, row })));
  const rows = allRows.slice(-8);
  const hiddenCount = Math.max(0, allRows.length - rows.length);
  const reportWindow = window.open("", "_blank");

  if (!reportWindow) {
    alert(getTrialReportText());
    return;
  }

  const logoUrl = new URL("assets/logo-lacivert.png", window.location.href).href;
  const reportDate = new Date().toLocaleDateString("tr-TR");

  function subjectCorrect(row, key) {
    return toNumber(row?.[`${key}Correct`]);
  }

  function subjectWrong(row, key) {
    return toNumber(row?.[`${key}Wrong`]);
  }

  function subjectStats(key, label) {
    const totalNet = allRows.reduce((sum, entry) => sum + boundedNet(entry.row, key), 0);
    const totalWrong = allRows.reduce((sum, entry) => sum + subjectWrong(entry.row, key), 0);
    const totalCorrect = allRows.reduce((sum, entry) => sum + subjectCorrect(entry.row, key), 0);
    const averageNet = allRows.length ? totalNet / allRows.length : 0;
    const averageWrong = allRows.length ? totalWrong / allRows.length : 0;
    return { key, label, totalNet, totalWrong, totalCorrect, averageNet, averageWrong };
  }

  const stats = subjects.map(([key, label]) => subjectStats(key, label));
  const totalNet = allRows.reduce((sum, entry) => sum + rowNet(entry.row), 0);
  const totalScore = allRows.reduce((sum, entry) => sum + rowScoreForStudent(entry.item, entry.row), 0);
  const averageNet = allRows.length ? totalNet / allRows.length : 0;
  const averageScore = allRows.length ? totalScore / allRows.length : 0;

  const bestEntry = allRows.slice().sort((a, b) => rowNet(b.row) - rowNet(a.row))[0];
  const bestSubject = stats.slice().sort((a, b) => b.averageNet - a.averageNet)[0];
  const weakSubject = stats.slice().sort((a, b) => a.averageNet - b.averageNet)[0];
  const wrongSubject = stats.slice().sort((a, b) => b.totalWrong - a.totalWrong)[0];

  function automaticAnalysisHtml() {
    const hasWrongData = stats.some((item) => item.totalWrong > 0);
    const lines = [];

    if (bestSubject) {
      lines.push(`<li><strong>En yüksek ders:</strong> ${escapeReportHtml(bestSubject.label)} ortalama ${formatNumber(bestSubject.averageNet, 2)} net ile güçlü görünüyor.</li>`);
    }

    if (weakSubject) {
      lines.push(`<li><strong>En düşük ders:</strong> ${escapeReportHtml(weakSubject.label)} ortalama ${formatNumber(weakSubject.averageNet, 2)} net. Bu derste konu tekrarı ve düzenli soru çözümü önerilir.</li>`);
    }

    if (hasWrongData && wrongSubject?.totalWrong > 0) {
      lines.push(`<li><strong>Yanlış yoğunluğu:</strong> ${escapeReportHtml(wrongSubject.label)} dersinde toplam ${formatNumber(wrongSubject.totalWrong, 0)} yanlış görünüyor. Bu derste yanlış analizi yapılmalıdır.</li>`);
    } else if (weakSubject) {
      lines.push(`<li><strong>Yanlış analizi:</strong> Eski kayıtlarda doğru/yanlış bilgisi tutulmadığı için sistem düşük nete göre yorum yaptı. ${escapeReportHtml(weakSubject.label)} öncelikli takip edilmelidir.</li>`);
    }

    const priority = stats
      .slice()
      .sort((a, b) => a.averageNet - b.averageNet)
      .slice(0, 2)
      .map((item) => item.label)
      .join(" ve ");

    if (priority) {
      lines.push(`<li><strong>Çalışma önerisi:</strong> Öncelik ${escapeReportHtml(priority)} derslerine verilmeli; haftalık tekrar, yanlış defteri ve kısa denemelerle takip yapılmalıdır.</li>`);
    }

    return lines.join("");
  }

  const reportRowsHtml = rows.map((entry, index) => {
    const { item, row } = entry;
    const net = rowNet(row);
    const score = rowScoreForStudent(item, row);
    const subjectCells = subjects.map(([key]) => {
      const netValue = boundedNet(row, key);
      const wrong = subjectWrong(row, key);
      const wrongText = wrong > 0 ? `<small>${formatNumber(wrong, 0)} Y</small>` : "";
      return `<td><strong>${formatNumber(netValue, 2)}</strong>${wrongText}</td>`;
    }).join("");

    return `
      <tr>
        <td>${hiddenCount + index + 1}</td>
        <td class="student-name">${escapeReportHtml(item?.name || "Talebe")}</td>
        <td>${escapeReportHtml(item?.className || "-")}</td>
        <td>${escapeReportHtml(row.date ? formatTrialDate(row.date) : "-")}</td>
        <td class="exam-name">${escapeReportHtml(row.examName || "-")}</td>
        ${subjectCells}
        <td><strong>${formatNumber(net, 2)}</strong></td>
        <td><strong>${formatScore(score)}</strong></td>
      </tr>`;
  }).join("");

  const subjectSummaryHtml = stats.map((subject) => `
    <div class="subject-pill">
      <span>${escapeReportHtml(subject.label)}</span>
      <strong>${formatNumber(subject.averageNet, 2)} net</strong>
    </div>
  `).join("");

  reportWindow.document.write(`<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <title>Deneme Takip Raporu</title>
  <style>
    @page { size: A4; margin: 9mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: Arial, Helvetica, sans-serif;
      color: #0b263d;
      background: #eef6fb;
    }
    .report-page {
      width: 190mm;
      min-height: 277mm;
      max-height: 277mm;
      margin: 0 auto;
      background: #fff;
      border: 2px solid #092b49;
      padding: 8mm;
      overflow: hidden;
      position: relative;
    }
    .top-line {
      display: grid;
      grid-template-columns: 1fr 175px;
      gap: 10px;
      align-items: start;
    }
    .brand img { width: 185px; height: auto; object-fit: contain; }
    .motto { text-align: right; font-style: italic; font-size: 10px; color: #38485b; margin-bottom: 7px; }
    .meta-box { display: grid; gap: 5px; justify-content: end; }
    .meta-item { display: grid; grid-template-columns: 22px 1fr; gap: 6px; align-items: center; font-size: 10px; font-weight: 700; }
    .circle-icon { width: 21px; height: 21px; border-radius: 50%; display: grid; place-items: center; background: #062f53; color: white; font-size: 10px; }
    .report-title { margin: 6px 0 3px; font-size: 20px; letter-spacing: .8px; color: #08263d; font-weight: 900; }
    .institution-row { display: grid; grid-template-columns: 58px 1fr 58px; align-items: center; gap: 8px; color: #223a52; font-size: 11px; margin-bottom: 8px; }
    .institution-row::before, .institution-row::after { content: ""; height: 2px; background: #092b49; border-radius: 999px; }
    .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin: 7px 0 8px; }
    .summary-card { border: 1px solid #cbd7e2; border-radius: 5px; padding: 6px; background: #f8fbfd; }
    .summary-card span { display: block; font-size: 8.5px; color: #5b6b7b; font-weight: 800; text-transform: uppercase; }
    .summary-card strong { display: block; margin-top: 2px; font-size: 15px; color: #08263d; }
    .section-title { margin: 8px 0 5px; font-size: 11.5px; color: #08263d; font-weight: 900; border-left: 4px solid #092b49; padding-left: 6px; }
    table { width: 100%; border-collapse: collapse; font-size: 8.2px; table-layout: fixed; }
    th { background: #092b49; color: #fff; padding: 4px 3px; text-align: center; border: 1px solid #092b49; }
    td { border: 1px solid #d6e0ea; padding: 4px 3px; text-align: center; vertical-align: middle; }
    td:nth-child(1) { width: 18px; }
    td.student-name, td.exam-name { text-align: left; font-weight: 700; }
    td small { display: block; font-size: 7px; color: #8a1f1f; margin-top: 1px; font-weight: 800; }
    tr:nth-child(even) td { background: #f8fbfd; }
    .subject-summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-top: 5px; }
    .subject-pill { border: 1px solid #d6e0ea; border-radius: 5px; padding: 5px 6px; display: flex; justify-content: space-between; gap: 6px; font-size: 9.2px; background: #fbfdff; }
    .subject-pill span { color: #3f5061; font-weight: 800; }
    .subject-pill strong { color: #08263d; }
    .analysis-box { border: 1px solid #cbd7e2; border-radius: 5px; padding: 7px 9px; background: #f8fbfd; font-size: 10px; line-height: 1.35; }
    .analysis-box ul { margin: 0; padding-left: 17px; }
    .analysis-box li { margin: 3px 0; }
    .note { margin-top: 5px; font-size: 8.5px; color: #5d6b78; }
    .actions { width: 190mm; margin: 8px auto 0; display: flex; justify-content: flex-end; gap: 8px; }
    button { height: 30px; padding: 0 14px; border: 0; border-radius: 7px; background: #166866; color: #fff; font-weight: 800; cursor: pointer; }
    @media print {
      body { background: #fff; }
      .report-page { border: 0; width: 190mm; min-height: 277mm; max-height: 277mm; }
      .actions { display: none; }
    }
  </style>
</head>
<body>
  <div class="report-page">
    <div class="top-line">
      <div class="brand">
        <img src="${logoUrl}" alt="Şehitler Proje Yurdu" onerror="this.style.display='none'" />
      </div>
      <div>
        <div class="motto">“Düzenli takip, güçlü başarı.”</div>
        <div class="meta-box">
          <div class="meta-item"><span class="circle-icon">📅</span><span>${escapeReportHtml(reportDate)}</span></div>
          <div class="meta-item"><span class="circle-icon">📝</span><span>Deneme Takip</span></div>
        </div>
      </div>
    </div>

    <h1 class="report-title">DENEME TAKİP RAPORU</h1>
    <div class="institution-row">Şehitler Proje Yurdu</div>

    <div class="summary-grid">
      <div class="summary-card"><span>Toplam Deneme</span><strong>${allRows.length}</strong></div>
      <div class="summary-card"><span>Ortalama Net</span><strong>${formatNumber(averageNet, 2)}</strong></div>
      <div class="summary-card"><span>Ortalama Puan</span><strong>${formatScore(averageScore)}</strong></div>
      <div class="summary-card"><span>En İyi Net</span><strong>${bestEntry ? formatNumber(rowNet(bestEntry.row), 2) : "-"}</strong></div>
    </div>

    <h2 class="section-title">Deneme Kayıtları</h2>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Talebe</th>
          <th>Sınıf</th>
          <th>Tarih</th>
          <th>Deneme</th>
          ${subjects.map(([, label]) => `<th>${escapeReportHtml(label)}</th>`).join("")}
          <th>Toplam</th>
          <th>Puan</th>
        </tr>
      </thead>
      <tbody>${reportRowsHtml}</tbody>
    </table>
    ${hiddenCount > 0 ? `<div class="note">Tek A4 sayfaya sığması için son ${rows.length} kayıt gösterildi. Toplam kayıt: ${allRows.length}.</div>` : ""}

    <h2 class="section-title">Ders Ortalama Netleri</h2>
    <div class="subject-summary">${subjectSummaryHtml}</div>

    <h2 class="section-title">Sistem Ders Analizi</h2>
    <div class="analysis-box">
      <ul>${automaticAnalysisHtml()}</ul>
    </div>
  </div>
  <div class="actions">
    <button onclick="window.print()">PDF / Yazdır</button>
  </div>
</body>
</html>`);
  reportWindow.document.close();
}

function trialStudentListStats(item) {
  const rows = Array.isArray(item?.trialRows) ? item.trialRows : [];
  const filledRows = rows.filter((row) => subjects.some(([key]) => toNumber(row[key]) > 0) || toNumber(row.score) > 0 || row.examName || row.date);
  const latestRow = filledRows.length ? filledRows[filledRows.length - 1] : null;

  if (!latestRow) {
    return {
      latestRow: null,
      examName: "-",
      turkish: 0,
      social: 0,
      religion: 0,
      language: 0,
      math: 0,
      science: 0,
      totalNet: 0,
      score: 0
    };
  }

  return {
    latestRow,
    examName: latestRow.examName || "-",
    turkish: boundedNet(latestRow, "turkish"),
    social: boundedNet(latestRow, "social"),
    religion: boundedNet(latestRow, "religion"),
    language: boundedNet(latestRow, "language"),
    math: boundedNet(latestRow, "math"),
    science: boundedNet(latestRow, "science"),
    totalNet: rowNet(latestRow),
    score: rowScoreForStudent(item, latestRow)
  };
}

function denemeListGlobalStats() {
  const filled = students
    .map((item) => ({ item, stats: trialStudentListStats(item) }))
    .filter(({ stats }) => stats.latestRow);

  const scored = filled.filter(({ stats }) => stats.score > 0 || stats.totalNet > 0);
  const scope = scored.length ? scored : filled;
  const topStudent = scope.slice().sort((a, b) => (b.stats.score - a.stats.score) || (b.stats.totalNet - a.stats.totalNet))[0] || null;
  const lowStudent = scope.slice().sort((a, b) => (a.stats.score - b.stats.score) || (a.stats.totalNet - b.stats.totalNet))[0] || null;

  const subjectAverages = subjects.map(([key, label]) => {
    const total = filled.reduce((sum, { stats }) => sum + toNumber(stats[key]), 0);
    return {
      key,
      label,
      average: filled.length ? total / filled.length : 0
    };
  });

  const highestSubject = subjectAverages.slice().sort((a, b) => b.average - a.average)[0] || null;
  const lowestSubject = subjectAverages.slice().sort((a, b) => a.average - b.average)[0] || null;

  return { topStudent, lowStudent, highestSubject, lowestSubject, subjectAverages };
}

function denemeListStudentStatLine(entry) {
  if (!entry) return "Net: 0,0 • Puan: 0,0 / 500";
  return `Net: ${formatNumber(entry.stats.totalNet, 2)} • Puan: ${formatScore(entry.stats.score)} / 500`;
}

function denemeListStatCardsHtml() {
  const data = denemeListGlobalStats();
  const topName = data.topStudent ? escapeReportHtml(data.topStudent.item.name || "İsimsiz Talebe") : "-";
  const lowName = data.lowStudent ? escapeReportHtml(data.lowStudent.item.name || "İsimsiz Talebe") : "-";
  const highSubject = data.highestSubject ? escapeReportHtml(data.highestSubject.label) : "-";
  const lowSubject = data.lowestSubject ? escapeReportHtml(data.lowestSubject.label) : "-";
  const highAverage = data.highestSubject ? formatNumber(data.highestSubject.average, 2) : "0,0";
  const lowAverage = data.lowestSubject ? formatNumber(data.lowestSubject.average, 2) : "0,0";

  return `
    <div class="deneme-list-stat-grid" aria-label="Deneme istatistik özeti">
      <article class="deneme-list-stat-card success">
        <div class="deneme-list-stat-icon">🏆</div>
        <div>
          <span>En Yüksek Puanlı Talebe</span>
          <strong>${topName}</strong>
          <small>🏅 ${denemeListStudentStatLine(data.topStudent)}</small>
        </div>
      </article>
      <article class="deneme-list-stat-card danger">
        <div class="deneme-list-stat-icon">📉</div>
        <div>
          <span>En Düşük Puanlı Talebe</span>
          <strong>${lowName}</strong>
          <small>📉 ${denemeListStudentStatLine(data.lowStudent)}</small>
        </div>
      </article>
      <article class="deneme-list-stat-card info">
        <div class="deneme-list-stat-icon">📚</div>
        <div>
          <span>En Yüksek Ders</span>
          <strong>${highSubject}</strong>
          <small>Ortalama ${highAverage} Net</small>
        </div>
      </article>
      <article class="deneme-list-stat-card warning">
        <div class="deneme-list-stat-icon">📘</div>
        <div>
          <span>En Düşük Ders</span>
          <strong>${lowSubject}</strong>
          <small>Ortalama ${lowAverage} Net</small>
        </div>
      </article>
    </div>
  `;
}

function denemeListSubjectAveragesHtml() {
  const data = denemeListGlobalStats();
  const icons = {
    turkish: "📘",
    social: "🌍",
    religion: "☪️",
    language: "🔤",
    math: "➗",
    science: "🔬"
  };
  const cards = (data.subjectAverages || []).map((subject) => `
    <article class="deneme-list-average-card">
      <div class="deneme-list-average-icon">${icons[subject.key] || "📚"}</div>
      <div>
        <span>${escapeReportHtml(subject.label)}</span>
        <strong>${formatNumber(subject.average, 2)} Net</strong>
      </div>
    </article>
  `).join("");

  return `
    <section class="deneme-list-average-section" aria-label="Ders ortalamaları">
      <div class="deneme-list-average-head">
        <h3>Ders Ortalamaları</h3>
        <small>Tüm listedeki talebelerin ortalama netleri</small>
      </div>
      <div class="deneme-list-average-grid">${cards}</div>
    </section>
  `;
}

function renderDenemeStudentList() {
  const card = document.querySelector(".trial-card");
  if (!card) return;

  document.querySelector("#studentTitle").textContent = "Deneme Takip";
  document.querySelector("#studentSubTitle").textContent = "İsim ve ders listesi";

  const rows = students.map((item, index) => {
    const stats = trialStudentListStats(item);
    const safeId = escapeHtmlAttr(item.id || "");
    const safeName = escapeHtmlAttr(item.name || "İsimsiz Talebe");
    const safeExam = escapeHtmlAttr(stats.examName || "-");
    return `
      <tr data-open-deneme-student="${safeId}">
        <td>${index + 1}</td>
        <td><button class="deneme-open-name-button" type="button" data-open-deneme-student="${safeId}">${safeName}</button></td>
        <td>${safeExam}</td>
        <td>${formatNumber(stats.turkish, 2)}</td>
        <td>${formatNumber(stats.social, 2)}</td>
        <td>${formatNumber(stats.religion, 2)}</td>
        <td>${formatNumber(stats.language, 2)}</td>
        <td>${formatNumber(stats.math, 2)}</td>
        <td>${formatNumber(stats.science, 2)}</td>
        <td><strong>${formatNumber(stats.totalNet, 2)}</strong></td>
        <td><strong>${stats.score ? `${formatScore(stats.score)} / 500` : "0,0 / 500"}</strong></td>
      </tr>
    `;
  }).join("");

  card.innerHTML = `
    <nav class="tabs compact-tabs status-tabs">
      <button class="tab" type="button" disabled>Talebe Rapor</button>
      <button class="tab" type="button" disabled>E-Okul</button>
      <button class="tab" type="button" disabled>Test</button>
      <button class="tab active" type="button" disabled>Deneme</button>
      <button class="tab" type="button" disabled>Kitap</button>
      <button class="tab" type="button" disabled>Rehberlik</button>
      <button class="tab" type="button" disabled>Keyfiyet</button>
      <button class="tab extra-tab" type="button" disabled><span class="tab-icon accounting" aria-hidden="true"></span><span class="tab-label">Muhasebe</span></button>
      <button class="tab extra-tab" type="button" disabled><span class="tab-icon receipt" aria-hidden="true"></span><span class="tab-label">Zayiat Bilgisi</span></button>
      <button class="tab extra-tab" type="button" disabled><span class="tab-icon settings" aria-hidden="true"></span><span class="tab-label">Moderatör</span></button>
    </nav>

    <section class="deneme-student-list-card">
      ${denemeListStatCardsHtml()}
      ${denemeListSubjectAveragesHtml()}
      <div class="deneme-student-list-table-wrap">
        <table class="deneme-student-list-table">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Adı Soyadı</th>
              <th>Deneme Adı</th>
              <th>Türkçe</th>
              <th>Sosyal</th>
              <th>Din</th>
              <th>Yabancı Dil</th>
              <th>Matematik</th>
              <th>Fen</th>
              <th>Toplam Net</th>
              <th>Puan</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="11"><div class="deneme-empty-list-note">Henüz talebe kaydı yok.</div></td></tr>`}</tbody>
        </table>
      </div>
      <section id="denemeDetailModal" class="deneme-detail-modal" hidden aria-hidden="true">
        <div class="deneme-detail-panel" role="dialog" aria-modal="true" aria-labelledby="denemeDetailModalTitle">
          <div class="deneme-detail-modal-head">
            <div>
              <h3 id="denemeDetailModalTitle">Deneme Veri Giriş Sayfası</h3>
              <p id="denemeDetailModalStudent">Talebe seçiniz</p>
            </div>
            <button type="button" class="deneme-detail-close" data-close-deneme-modal aria-label="Deneme veri giriş penceresini kapat">×</button>
          </div>
          <div id="denemeDetailModalBody" class="deneme-detail-modal-body"></div>
        </div>
      </section>
    </section>
  `;

  if (denemeDetailModalOpenId) {
    openDenemeStudentModal(denemeDetailModalOpenId, false);
  }
}

function renderPage() {
  if (!student && students.length === 0) {
    $("#studentTitle").textContent = "Deneme Takip";
    $("#studentSubTitle").textContent = "Talebe Seçilmedi";
    document.querySelector(".trial-card").innerHTML = `
      <nav class="tabs compact-tabs status-tabs">
        <button class="tab" type="button" disabled>Talebe Bilgisi</button>
        <button class="tab" type="button" disabled>E-Okul</button>
        <button class="tab" type="button" disabled>Test</button>
        <button class="tab active" type="button" disabled>Deneme</button>
        <button class="tab" type="button" disabled>Kitap</button>
        <button class="tab" type="button" disabled>Rehberlik</button>
        <button class="tab" type="button" disabled>Yurt Notu</button>
        <button class="tab" type="button" disabled></button>
      </nav>
      <div class="placeholder-card">
        <div class="empty-symbols">📝 📌</div>
        <h2>Talebe Yüklü Değil</h2><p>Lütfen Talebe Ekleyin</p>
      </div>
    `;
    return;
  }

  if (denemeDetailModalOpenId) {
    studentId = "";
    student = null;
    renderDenemeStudentList();
    return;
  }

  if (!student) {
    renderDenemeStudentList();
    return;
  }

  if (student) {
    $("#studentTitle").textContent = student.name;
    $("#studentSubTitle").textContent = `${student.className || "-"} · ${student.mentor || "-"}`;
  } else {
    $("#studentTitle").textContent = "Talebe Seçiniz";
    $("#studentSubTitle").textContent = "Genel Deneme Takip";
  }

  fillTrialStudentSelect();
  fillTrialPublisherList();
  syncDenemeTopControls();
  renderRows();
  renderSummary();
  updateBestTrialStudentCard();
  updateReportButtonState();
}

function cleanNumber(value, max = 500) {
  let cleaned = String(value).replace(",", ".").replace(/[^\d.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length > 2) cleaned = `${parts[0]}.${parts.slice(1).join("")}`;

  const number = Number(cleaned);
  if (Number.isFinite(number) && number > max) return String(max);

  return cleaned.slice(0, 6);
}

function cleanSubjectNumber(value, key) {
  return cleanNumber(value, maxNetForSubject(key));
}

function rowByInput(input) {
  if (!student || !input || !input.dataset) return null;
  return student.trialRows.find((item) => item.id === input.dataset.id) || null;
}

function syncTrialFormInputs() {
  if (!student) return;

  document.querySelectorAll(".trial-input").forEach((input) => {
    const row = rowByInput(input);
    if (!row) return;

    const key = input.dataset.key;
    if (!key) return;

    if (key === "examName") {
      row.examName = input.value || "";
      return;
    }

    if (key === "date") {
      row.date = input.value || "";
      return;
    }

    if (key === "score") {
      row.score = cleanNumber(input.value, 500);
      input.value = row.score;
      return;
    }

    row[key] = cleanSubjectNumber(input.value, key);
    input.value = row[key];
  });
}

function addRow() {
  if (!student) {
    alert("Deneme eklemek için önce bir öğrenci seçmelisin.");
    return;
  }

  const row = makeEmptyRow();
  const topDate = document.querySelector("#trialGlobalDate")?.value || "";
  const topExam = document.querySelector("#trialGlobalExamName")?.value || "";

  row.date = topDate || "";
  row.examName = topExam;

  student.trialRows.push(row);
  saveStudents();
  renderRows();
  renderSummary();
  updateBestTrialStudentCard();
  updateReportButtonState();
}

function deleteRow(id, ownerStudentId = "") {
  const owner = student || students.find((item) => item.id === ownerStudentId);
  if (!owner || !Array.isArray(owner.trialRows)) return;

  owner.trialRows = owner.trialRows.filter((row) => row.id !== id);
  saveStudents();
  renderRows();
  renderSummary();
  updateBestTrialStudentCard();
  updateReportButtonState();
}

function openDenemeStudentModal(id, shouldFocus = true) {
  if (!id) return;
  const selected = students.find((item) => item.id === id) || null;
  if (!selected) return;

  denemeDetailModalOpenId = id;
  studentId = id;
  student = selected;
  localStorage.setItem("spy_current_student_id", id);
  if (!Array.isArray(student.trialRows)) student.trialRows = [];

  const modal = document.querySelector("#denemeDetailModal");
  const body = document.querySelector("#denemeDetailModalBody");
  const note = document.querySelector("#denemeDetailModalStudent");
  if (!modal || !body) return;

  if (note) note.textContent = `${selected.name || "İsimsiz Talebe"} • ${selected.className || "-"} • ${selected.mentor || "-"}`;
  body.innerHTML = denemeDetailTemplate;
  modal.hidden = false;
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("deneme-modal-open");

  fillTrialStudentSelect();
  fillTrialPublisherList();
  syncDenemeTopControls();
  renderRows();
  renderSummary();
  updateBestTrialStudentCard();
  updateReportButtonState();

  if (shouldFocus) {
    modal.querySelector(".deneme-detail-close")?.focus({ preventScroll: true });
  }
}

function closeDenemeStudentModal() {
  denemeDetailModalOpenId = "";
  studentId = "";
  student = null;
  localStorage.removeItem("spy_current_student_id");
  document.body.classList.remove("deneme-modal-open");
  renderDenemeStudentList();
}

function refreshDenemeListAndModal() {
  const openId = denemeDetailModalOpenId;
  renderDenemeStudentList();
  if (openId) openDenemeStudentModal(openId, false);
}

document.addEventListener("click", (event) => {
  const closeModal = event.target.closest("[data-close-deneme-modal]");
  if (closeModal) {
    event.preventDefault();
    closeDenemeStudentModal();
    return;
  }

  const modal = document.querySelector("#denemeDetailModal");
  if (modal && event.target === modal) {
    closeDenemeStudentModal();
    return;
  }

  const opener = event.target.closest("[data-open-deneme-student]");
  if (!opener) return;
  event.preventDefault();
  const id = opener.getAttribute("data-open-deneme-student");
  openDenemeStudentModal(id, true);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && denemeDetailModalOpenId) {
    closeDenemeStudentModal();
  }
});

document.addEventListener("change", (event) => {
  if (event.target.id === "trialStudentSelect") {
    switchStudentForTrial(event.target.value);
    return;
  }

  if (event.target.id === "trialClassInfo") {
    if (student) {
      student.className = event.target.value || "";
      saveStudents();
      renderSummary();
      updateBestTrialStudentCard();
      updateReportButtonState();
    }
    return;
  }

  if (event.target.id === "trialGlobalDate" || event.target.id === "trialGlobalExamName") {
    return;
  }

  if (event.target.classList.contains("trial-publisher-select")) {
    const row = rowByInput(event.target);
    if (!row) return;
    row.examName = event.target.value || "";
    saveStudents();
    refreshTrialScreenAfterEdit(row);
  }
});

function trialNavigationRows() {
  return [...document.querySelectorAll("#trialBody tr")]
    .map((tr) => [...tr.querySelectorAll(".trial-input")].filter((input) => !input.disabled && input.offsetParent !== null))
    .filter((rowInputs) => rowInputs.length > 0);
}

function focusTrialControl(control) {
  if (!control) return;

  control.focus({ preventScroll: true });

  if (control.tagName !== "SELECT") {
    window.requestAnimationFrame(() => {
      try {
        control.select?.();
      } catch {
        // Bazı input tipleri select desteklemeyebilir.
      }
    });
  }
}

function moveTrialFocus(current, direction) {
  const rows = trialNavigationRows();
  if (!rows.length) return;

  let rowIndex = rows.findIndex((rowInputs) => rowInputs.includes(current));
  if (rowIndex < 0) rowIndex = 0;

  const rowInputs = rows[rowIndex];
  let colIndex = rowInputs.indexOf(current);
  if (colIndex < 0) colIndex = 0;

  if (direction === "right") {
    const nextCol = (colIndex + 1) % rowInputs.length;
    focusTrialControl(rowInputs[nextCol]);
    return;
  }

  if (direction === "left") {
    const nextCol = (colIndex - 1 + rowInputs.length) % rowInputs.length;
    focusTrialControl(rowInputs[nextCol]);
    return;
  }

  if (direction === "down" || direction === "up") {
    const step = direction === "down" ? 1 : -1;
    const nextRowIndex = (rowIndex + step + rows.length) % rows.length;
    const nextRow = rows[nextRowIndex];
    const nextCol = Math.min(colIndex, nextRow.length - 1);
    focusTrialControl(nextRow[nextCol]);
  }
}

function refreshTrialScreenAfterEdit(row) {
  if (row) refreshTrialRow(row);
  renderSummary();
  updateBestTrialStudentCard();
  updateReportButtonState();
}

document.addEventListener("focusin", (event) => {
  if (event.target.classList.contains("trial-input") && event.target.tagName !== "SELECT") {
    event.target.select?.();
  }
});

document.addEventListener("keydown", (event) => {
  if (!event.target.classList.contains("trial-input")) return;

  if (event.key === "Tab" && event.shiftKey) {
    event.preventDefault();
    return;
  }

  const navigationKeys = {
    Enter: "right",
    Tab: "right",
    ArrowRight: "right",
    ArrowLeft: "left",
    ArrowDown: "down",
    ArrowUp: "up"
  };

  const direction = navigationKeys[event.key];
  if (!direction) return;

  event.preventDefault();
  syncTrialFormInputs();
  moveTrialFocus(event.target, direction);
});

document.documentElement.dataset.trialInputNextEnabled = "true";

document.addEventListener("input", (event) => {
  if (!event.target.classList.contains("trial-input") || event.target.classList.contains("trial-publisher-select")) return;

  const input = event.target;
  if (!student) return;

  const row = student.trialRows.find((item) => item.id === input.dataset.id);
  if (!row) return;

  if (input.dataset.key === "date") {
    row.date = input.value;
  } else if (input.dataset.key === "score") {
    input.value = cleanNumber(input.value, 500);
    row.score = input.value;
  } else {
    input.value = cleanSubjectNumber(input.value, input.dataset.key);
    row[input.dataset.key] = input.value;
  }

  saveStudents();
  refreshTrialScreenAfterEdit(row);
});

document.addEventListener("change", (event) => {
  if (!event.target.classList.contains("trial-input") || event.target.classList.contains("trial-publisher-select")) return;

  const row = rowByInput(event.target);
  if (!row) return;

  const key = event.target.dataset.key;
  if (key === "date") row.date = event.target.value || "";
  else if (key === "score") row.score = cleanNumber(event.target.value, 500);
  else row[key] = cleanSubjectNumber(event.target.value, key);

  event.target.value = row[key] || "";
  saveStudents();
  refreshTrialScreenAfterEdit(row);
});

document.addEventListener("click", (event) => {
  const trialCell = event.target.closest("#trialBody td");
  if (trialCell && !event.target.closest("button") && !event.target.classList.contains("trial-input")) {
    const control = trialCell.querySelector(".trial-input");
    if (control) {
      focusTrialControl(control);
      if (control.tagName === "SELECT") control.click?.();
      return;
    }
  }

  const addButton = event.target.closest("[data-add-trial-row]");
  const deleteButton = event.target.closest("[data-delete-trial-row]");

  if (addButton) {
    addRow();
    return;
  }

  if (deleteButton) {
    deleteRow(deleteButton.dataset.deleteTrialRow, deleteButton.dataset.deleteTrialStudent || "");
  }
});

document.addEventListener("click", (event) => {
  if (event.target.closest("#addStudentBtn")) {
    window.location.href = "talebe-form.html?new=1";
    return;
  }

  if (event.target.closest("#updateStudentBtn")) {
    if (studentId) window.location.href = `talebe-form.html?id=${encodeURIComponent(studentId)}`;
    return;
  }

  if (event.target.closest("#clearTrialBtn")) {
    if (!student) return;
    student.trialRows = [];
    saveStudents();
    renderRows();
    renderSummary();
    updateBestTrialStudentCard();
    updateReportButtonState();
    alert("Temizlendi.");
    return;
  }

  if (event.target.closest("#saveTrialBtn")) {
    if (!student) {
      alert("Kaydetmek için önce bir talebe seçmelisin.");
      return;
    }

    syncTrialFormInputs();

    const hasRecord = student.trialRows.some((row) =>
      row.date || row.examName || subjects.some(([key]) => toNumber(row[key]) > 0) || toNumber(row.score) > 0
    );

    if (student.trialRows.length === 0 || !hasRecord) {
      const confirmed = confirm("Hiç veri yok. Yine de kaydetmek istiyor musunuz?");
      if (!confirmed) return;
    }

    saveStudents();
    renderRows();
    renderSummary();
    updateBestTrialStudentCard();
    updateReportButtonState();
    alert("Kayıt yapıldı.");
    return;
  }

  if (event.target.closest("#reportButton")) {
    openTrialReport();
  }
});

// Kaydet butonu görünüm olarak aktif kalsın
(function ensureTrialSaveButtonActive(){
  const btn = document.querySelector("#saveTrialBtn");
  if (btn) {
    btn.disabled = false;
    btn.removeAttribute("disabled");
    btn.setAttribute("aria-disabled", "false");
  }
})();

loadState();
renderPage();

/* DENEME NET HESAPLAMA MODALI */
(function setupTrialNetCalculator(){
  if (window.__trialNetCalculatorReady) return;
  window.__trialNetCalculatorReady = true;

  const LESSON_KEYS = ["turkish", "math", "science", "social", "religion", "foreign"];
  const APPLY_KEY_MAP = {
    turkish: "turkish",
    math: "math",
    science: "science",
    social: "social",
    religion: "religion",
    foreign: "language"
  };

  function netNumber(value) {
    const number = Number(String(value ?? "").replace(",", "."));
    return Number.isFinite(number) && number > 0 ? number : 0;
  }

  function formatNet(value) {
    let safe = Number(value || 0);
    if (Object.is(safe, -0) || Math.abs(safe) < 0.005) safe = 0;
    return safe.toLocaleString("tr-TR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function parseNetText(value) {
    const number = Number(String(value || "0").replace(",", "."));
    return Number.isFinite(number) && number > 0 ? number : 0;
  }

  function modal() {
    return document.getElementById("netCalcModal");
  }

  function selectedStudentForNet() {
    const selectedId = document.getElementById("trialStudentSelect")?.value || studentId || localStorage.getItem("spy_current_student_id") || "";
    if (selectedId) {
      const found = students.find((item) => item.id === selectedId);
      if (found) return found;
    }
    return student || null;
  }

  function openNetCalculator() {
    const el = modal();
    if (!el) return;

    const targetStudent = selectedStudentForNet();
    if (!targetStudent) {
      alert("Net aktarmak için önce talebe seçmelisin.");
      return;
    }

    el.dataset.targetStudentId = targetStudent.id || "";
    const studentName = targetStudent.name || "Seçili Talebe";
    const note = document.getElementById("netCalcStudentNote");
    if (note) note.textContent = `${studentName} için net hesaplanıyor.`;

    el.classList.remove("hidden");
    el.setAttribute("aria-hidden", "false");
    document.body.classList.add("net-calc-open");
    updateNetCalculator();
    const firstInput = el.querySelector("input");
    if (firstInput) firstInput.focus();
  }

  function closeNetCalculator() {
    const el = modal();
    if (!el) return;
    el.classList.add("hidden");
    el.setAttribute("aria-hidden", "true");
    document.body.classList.remove("net-calc-open");
  }

  function updateNetCalculator() {
    let totalCorrect = 0;
    let totalWrong = 0;
    let totalNet = 0;

    LESSON_KEYS.forEach((key) => {
      const correctInput = document.querySelector(`[data-net-correct="${key}"]`);
      const wrongInput = document.querySelector(`[data-net-wrong="${key}"]`);
      const result = document.querySelector(`[data-net-result="${key}"]`);
      const row = document.querySelector(`[data-net-row="${key}"]`);
      const correct = netNumber(correctInput?.value);
      const wrong = netNumber(wrongInput?.value);
      const net = Math.round((correct - wrong / 3) * 100) / 100;
      const touched = correct > 0 || wrong > 0;
      const negativeRisk = touched && correct < wrong;

      totalCorrect += correct;
      totalWrong += wrong;
      totalNet += net;

      if (result) result.textContent = formatNet(net);
      if (row) {
        row.classList.toggle("net-row-active", touched && !negativeRisk);
        row.classList.toggle("net-row-danger", negativeRisk);
      }
    });

    const totalCorrectEl = document.getElementById("netCalcTotalCorrect");
    const totalWrongEl = document.getElementById("netCalcTotalWrong");
    const totalNetEl = document.getElementById("netCalcTotalNet");

    if (totalCorrectEl) totalCorrectEl.textContent = String(totalCorrect);
    if (totalWrongEl) totalWrongEl.textContent = String(totalWrong);
    if (totalNetEl) totalNetEl.textContent = formatNet(totalNet);
  }

  function resetNetCalculator() {
    document.querySelectorAll("#netCalcModal input").forEach((input) => {
      input.value = "0";
    });
    updateNetCalculator();
  }

  function applyNetToActiveRow() {
    const targetId = modal()?.dataset.targetStudentId || document.getElementById("trialStudentSelect")?.value || studentId || "";
    const owner = students.find((item) => item.id === targetId) || student;

    if (!owner) {
      alert("Net aktarılacak talebe bulunamadı.");
      return;
    }

    if (!Array.isArray(owner.trialRows)) owner.trialRows = [];

    const row = makeEmptyRow();
    row.date = document.getElementById("trialGlobalDate")?.value || "";
    row.examName = document.getElementById("trialGlobalExamName")?.value || "";

    let changedCount = 0;
    let totalCorrect = 0;
    let totalWrong = 0;

    LESSON_KEYS.forEach((key) => {
      const correct = netNumber(document.querySelector(`[data-net-correct="${key}"]`)?.value);
      const wrong = netNumber(document.querySelector(`[data-net-wrong="${key}"]`)?.value);
      const hasValue = correct > 0 || wrong > 0;
      if (!hasValue) return;

      const net = Math.round((correct - wrong / 3) * 100) / 100;
      const targetKey = APPLY_KEY_MAP[key] || key;
      row[targetKey] = String(net).replace(".", ",");
      row[`${targetKey}Correct`] = correct;
      row[`${targetKey}Wrong`] = wrong;

      totalCorrect += correct;
      totalWrong += wrong;
      changedCount += 1;
    });

    if (changedCount === 0) {
      alert("Aktarmak için en az bir derse doğru veya yanlış giriniz.");
      return;
    }

    owner.trialRows.push(row);
    student = owner;
    studentId = owner.id;
    localStorage.setItem("spy_current_student_id", owner.id);
    saveStudents();
    renderRows();
    renderSummary();
    updateBestTrialStudentCard();
    updateReportButtonState();

    const activeNote = document.querySelector("#trialNetCalcNote");
    if (activeNote) {
      activeNote.textContent = `${owner.name || "Talebe"} için ${changedCount} ders aktarıldı. Toplam: ${totalCorrect} doğru, ${totalWrong} yanlış.`;
    }

    closeNetCalculator();
    resetNetCalculator();
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("#trialTopAddRowBtn, .trial-top-add, .deneme-add-main");
    if (trigger) {
      event.preventDefault();
      event.stopImmediatePropagation();
      openNetCalculator();
      return;
    }

    if (event.target.closest("#netCalcCloseBtn")) {
      closeNetCalculator();
      return;
    }

    if (event.target.closest("#netCalcResetBtn")) {
      resetNetCalculator();
      return;
    }

    if (event.target.closest("#netCalcApplyBtn")) {
      applyNetToActiveRow();
      return;
    }

    const modalEl = modal();
    if (modalEl && event.target === modalEl) {
      closeNetCalculator();
    }
  }, true);

  document.addEventListener("input", (event) => {
    if (event.target.matches("#netCalcModal input")) {
      updateNetCalculator();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal() && !modal().classList.contains("hidden")) {
      closeNetCalculator();
    }
  });
})();

/* Merkezi Talebe İsim Listesi bağlantısı */
function refreshDenemeFromStudentMasterList() {
  try {
    loadState();
    renderPage();
  } catch (error) {}
}
window.addEventListener("spy:student-list-changed", refreshDenemeFromStudentMasterList);
window.addEventListener("storage", (event) => {
  if (event.key === STUDENT_KEY) refreshDenemeFromStudentMasterList();
});
