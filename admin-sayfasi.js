if (sessionStorage.getItem("adminLoggedIn") !== "true") {
  window.location.href = "index.html";
}

const STUDENT_KEY = "spy_students";
const ADMIN_SETTINGS_KEY = "spy_admin_settings";
const LOGIN_MEDIA_KEY = "spy_login_media_code";
const CODE_USERS_KEY = "spy_code_users";

const $ = (selector) => document.querySelector(selector);

function getJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function setJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getStudents() {
  if (window.SPYDataStore?.readStudents) return window.SPYDataStore.readStudents();
  return getJson(STUDENT_KEY, []);
}

function saveStudents(students) {
  if (window.SPYDataStore?.safeSetStudents) return window.SPYDataStore.safeSetStudents(students);
  localStorage.setItem(STUDENT_KEY, JSON.stringify(students));
}

function getAdminSettings() {
  return getJson(ADMIN_SETTINGS_KEY, {
    username: "admin",
    password: "yurt4535"
  });
}

function saveAdminSettings(settings) {
  setJson(ADMIN_SETTINGS_KEY, settings);
}

function getCodeUsers() {
  const users = getJson(CODE_USERS_KEY, []);
  return Array.isArray(users) ? users : [];
}

function saveCodeUsers(users) {
  setJson(CODE_USERS_KEY, users);
}

function isCodeAreaLoggedIn() {
  return sessionStorage.getItem("spy_code_area_logged_in") === "true";
}

function setCodeAreaLoggedIn(value) {
  if (value) sessionStorage.setItem("spy_code_area_logged_in", "true");
  else sessionStorage.removeItem("spy_code_area_logged_in");
}

function showMessage(selector, message) {
  const element = $(selector);
  if (!element) return;
  element.textContent = message;
  setTimeout(() => {
    if (element.textContent === message) element.textContent = "";
  }, 2500);
}

function fillAdminSettings() {
  const settings = getAdminSettings();
  $("#adminUsername").value = settings.username || "admin";
  $("#adminPassword").value = settings.password || "yurt4535";
}

function fillStudentSelect() {
  const select = $("#settingsStudentSelect");
  const students = getStudents();
  select.innerHTML = "";

  if (students.length === 0) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "Kayıtlı Talebe Yok";
    select.appendChild(option);
    fillStudentPasswordFields();
    return;
  }

  students.forEach((student) => {
    const option = document.createElement("option");
    option.value = student.id;
    option.textContent = student.name || "İsimsiz Talebe";
    select.appendChild(option);
  });

  const currentId = localStorage.getItem("spy_current_student_id");
  if (currentId && students.some((student) => student.id === currentId)) {
    select.value = currentId;
  }

  fillStudentPasswordFields();
}

function selectedStudent() {
  const students = getStudents();
  const selectedId = $("#settingsStudentSelect").value;
  return students.find((student) => student.id === selectedId) || null;
}

function fillStudentPasswordFields() {
  const student = selectedStudent();

  if (!student) {
    $("#parentUserInfo").textContent = "-";
    $("#studentUserInfo").textContent = "-";
    $("#parentPasswordEdit").value = "";
    $("#studentPasswordEdit").value = "";
    return;
  }

  const tc = student.tc || "";
  $("#parentUserInfo").textContent = student.parentUsername || tc || "-";
  $("#studentUserInfo").textContent = student.studentUsername || (tc ? `t${tc}` : "-");
  $("#parentPasswordEdit").value = student.parentPassword || "123456";
  $("#studentPasswordEdit").value = student.studentPassword || tc.slice(-6);
}

function saveSelectedStudentPasswords() {
  const students = getStudents();
  const selectedId = $("#settingsStudentSelect").value;
  const index = students.findIndex((student) => student.id === selectedId);

  if (index < 0) {
    showMessage("#studentPasswordWarning", "Önce talebe seçiniz.");
    return;
  }

  const tc = students[index].tc || "";
  students[index].parentUsername = tc;
  students[index].studentUsername = tc ? `t${tc}` : "";
  students[index].parentPassword = $("#parentPasswordEdit").value.trim() || "123456";
  students[index].studentPassword = $("#studentPasswordEdit").value.trim() || tc.slice(-6);
  students[index].updatedAt = new Date().toISOString();

  saveStudents(students);
  fillStudentPasswordFields();
  showMessage("#studentPasswordWarning", "Talebe giriş bilgileri kaydedildi.");
}

let selectedCodeUserIndex = -1;

function clearCodeUserFields() {
  $("#codeUserName").value = "";
  $("#codeUserPassword").value = "";
  selectedCodeUserIndex = -1;
}

function selectCodeUser(index) {
  const users = getCodeUsers();
  const user = users[index];
  if (!user) return;

  selectedCodeUserIndex = index;
  $("#codeUserName").value = user.username || "";
  $("#codeUserPassword").value = user.password || "";
  renderCodeUsers();
}

function renderCodeUsers() {
  const list = $("#codeUserList");
  const users = getCodeUsers();
  list.innerHTML = "";

  if (users.length === 0) {
    list.innerHTML = "<p class=\"muted-text\">Henüz kullanıcı eklenmedi.</p>";
    return;
  }

  users.forEach((user, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `code-user-item${index === selectedCodeUserIndex ? " active" : ""}`;
    button.textContent = user.username || "İsimsiz Kullanıcı";
    button.addEventListener("click", () => selectCodeUser(index));
    list.appendChild(button);
  });
}

function readCodeUserForm() {
  return {
    username: $("#codeUserName").value.trim(),
    password: $("#codeUserPassword").value.trim()
  };
}

function addCodeUser() {
  const user = readCodeUserForm();
  if (!user.username || !user.password) {
    showMessage("#codeUserWarning", "Kullanıcı adı ve şifre giriniz.");
    return;
  }

  const users = getCodeUsers();
  const exists = users.some((item) => item.username.toLowerCase() === user.username.toLowerCase());
  if (exists) {
    showMessage("#codeUserWarning", "Bu kullanıcı zaten kayıtlı.");
    return;
  }

  users.push(user);
  saveCodeUsers(users);
  selectedCodeUserIndex = users.length - 1;
  renderCodeUsers();
  showMessage("#codeUserWarning", "Kullanıcı eklendi.");
}

function updateCodeUser() {
  const users = getCodeUsers();
  if (selectedCodeUserIndex < 0 || !users[selectedCodeUserIndex]) {
    showMessage("#codeUserWarning", "Önce listeden kullanıcı seçiniz.");
    return;
  }

  const user = readCodeUserForm();
  if (!user.username || !user.password) {
    showMessage("#codeUserWarning", "Kullanıcı adı ve şifre giriniz.");
    return;
  }

  const exists = users.some((item, index) => index !== selectedCodeUserIndex && item.username.toLowerCase() === user.username.toLowerCase());
  if (exists) {
    showMessage("#codeUserWarning", "Bu kullanıcı adı başka bir kayıtta var.");
    return;
  }

  users[selectedCodeUserIndex] = user;
  saveCodeUsers(users);
  renderCodeUsers();
  showMessage("#codeUserWarning", "Kullanıcı güncellendi.");
}

function saveCodeUser() {
  if (selectedCodeUserIndex >= 0) updateCodeUser();
  else addCodeUser();
}

function deleteCodeUser() {
  const users = getCodeUsers();
  if (selectedCodeUserIndex < 0 || !users[selectedCodeUserIndex]) {
    showMessage("#codeUserWarning", "Önce listeden kullanıcı seçiniz.");
    return;
  }

  users.splice(selectedCodeUserIndex, 1);
  saveCodeUsers(users);
  clearCodeUserFields();
  renderCodeUsers();
  showMessage("#codeUserWarning", "Kullanıcı silindi.");
}

function updateCodeAreaLock() {
  const logged = isCodeAreaLoggedIn();

  $("#codeAreaCard").classList.toggle("code-area-locked", !logged);
  $("#lockedCodeMessage").classList.toggle("hidden", logged);
  $("#codeEditorArea").classList.toggle("hidden", !logged);
  $("#logoutCodeAreaBtn").classList.toggle("hidden", !logged);

  if (logged) fillMediaCode();
}

function loginCodeArea() {
  const username = $("#codeLoginUser").value.trim().toLowerCase();
  const password = $("#codeLoginPassword").value.trim();
  const adminSettings = getAdminSettings();
  const adminMatch =
    username === String(adminSettings.username || "admin").trim().toLowerCase() &&
    password === String(adminSettings.password || "yurt4535");

  const userMatch = getCodeUsers().some((user) => user.username.toLowerCase() === username && user.password === password);

  if (!adminMatch && !userMatch) {
    showMessage("#codeLoginWarning", "Kullanıcı adı veya şifre hatalı.");
    return;
  }

  setCodeAreaLoggedIn(true);
  $("#codeLoginPassword").value = "";
  updateCodeAreaLock();
  showMessage("#codeLoginWarning", "Admin sayfası kod alanı açıldı.");
}

function logoutCodeArea() {
  setCodeAreaLoggedIn(false);
  updateCodeAreaLock();
  showMessage("#codeLoginWarning", "Kod alanı kapatıldı.");
}

function fillMediaCode() {
  const code = localStorage.getItem(LOGIN_MEDIA_KEY) || "";
  const field = $("#loginMediaCode");
  if (field) field.value = code;
  renderPreview(code);
}

function renderPreview(code) {
  const preview = $("#loginMediaPreview");

  if (!code.trim()) {
    preview.innerHTML = "<span>Ön İzleme Alanı</span>";
    return;
  }

  preview.innerHTML = code;
}

$("#saveAdminSettings").addEventListener("click", () => {
  const username = $("#adminUsername").value.trim() || "admin";
  const password = $("#adminPassword").value.trim() || "yurt4535";

  saveAdminSettings({ username, password });
  showMessage("#adminSettingsWarning", "Yönetici giriş bilgileri kaydedildi.");
});

$("#settingsStudentSelect").addEventListener("change", fillStudentPasswordFields);
$("#updateStudentPasswords").addEventListener("click", fillStudentPasswordFields);
$("#saveStudentPasswords").addEventListener("click", saveSelectedStudentPasswords);

$("#addCodeUserBtn").addEventListener("click", addCodeUser);
$("#updateCodeUserBtn").addEventListener("click", updateCodeUser);
$("#saveCodeUserBtn").addEventListener("click", saveCodeUser);
$("#deleteCodeUserBtn").addEventListener("click", deleteCodeUser);
$("#loginCodeAreaBtn").addEventListener("click", loginCodeArea);
$("#logoutCodeAreaBtn").addEventListener("click", logoutCodeArea);

$("#saveLoginMediaCode").addEventListener("click", () => {
  if (!isCodeAreaLoggedIn()) {
    showMessage("#mediaCodeWarning", "Önce kod alanı girişi yapınız.");
    return;
  }

  const code = $("#loginMediaCode").value;
  localStorage.setItem(LOGIN_MEDIA_KEY, code);
  renderPreview(code);
  showMessage("#mediaCodeWarning", "Giriş ekranı kodu kaydedildi.");
});

$("#clearLoginMediaCode").addEventListener("click", () => {
  if (!isCodeAreaLoggedIn()) {
    showMessage("#mediaCodeWarning", "Önce kod alanı girişi yapınız.");
    return;
  }

  $("#loginMediaCode").value = "";
  localStorage.removeItem(LOGIN_MEDIA_KEY);
  renderPreview("");
  showMessage("#mediaCodeWarning", "Giriş ekranı kodu temizlendi.");
});

$("#loginMediaCode").addEventListener("input", () => {
  if (isCodeAreaLoggedIn()) renderPreview($("#loginMediaCode").value);
});

document.addEventListener("click", (event) => {
});

fillAdminSettings();
fillStudentSelect();
renderCodeUsers();
fillMediaCode();
updateCodeAreaLock();

/* Merkezi Talebe İsim Listesi bağlantısı */
function refreshSettingsStudentList() {
  try { fillStudentSelect(); } catch (error) {}
}
window.addEventListener("spy:student-list-changed", refreshSettingsStudentList);
window.addEventListener("storage", (event) => {
  if (event.key === STUDENT_KEY) refreshSettingsStudentList();
});
