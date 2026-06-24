const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "yurt4535";

const STORAGE_KEYS = {
  attempts: "spy_attempts",
  blocks: "spy_blocks",
  students: "spy_students"
};

const WHATSAPP_FORGOT_URL = "https://wa.me/905394542677?text=Kullan%C4%B1c%C4%B1%20ad%C4%B1m%C4%B1%20unuttum%2C%20l%C3%BCtfen%20bana%20yard%C4%B1mc%C4%B1%20olur%20musunuz%3F";

const $ = (selector) => document.querySelector(selector);

const parentPopup = $("#parentLoginPopup");
const studentPopup = $("#studentLoginPopup");
const adminModal = $("#adminModal");

const forms = {
  parent: $("#parentForm"),
  student: $("#studentLoginForm"),
  admin: $("#adminForm")
};

const inputs = {
  parentTc: $("#parentTc"),
  parentPassword: $("#parentPassword"),
  studentUser: $("#studentUser"),
  studentPassword: $("#studentPassword"),
  adminUser: $("#adminUser"),
  adminPassword: $("#adminPassword")
};

const buttons = {
  parentLogin: $("#parentLoginBtn"),
  studentLogin: $("#studentLoginBtn"),
  adminLogin: $("#adminLoginBtn"),
  openApplicationForm: $("#openApplicationFormBtn"),
  openParent: $("#openParentLoginBtn"),
  openStudent: $("#openStudentLoginBtn"),
  openAdmin: $("#openAdminBtn"),
  closeAdmin: $("#closeAdminBtn"),
  forgotAdmin: $("#forgotAdminPassword")
};

const warnings = {
  parent: $("#parentWarning"),
  student: $("#studentWarning"),
  admin: $("#adminWarning")
};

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

function setWarningText(type, message) {
  if (warnings && warnings[type]) {
    warnings[type].textContent = message || "";
  }
}

function normalizeTc(value) {
  return String(value || "").replace(/\D/g, "").slice(0, 11);
}

function getAttempts() {
  return getJson(STORAGE_KEYS.attempts, {});
}

function saveAttempts(attempts) {
  setJson(STORAGE_KEYS.attempts, attempts);
}

function getBlocks() {
  return getJson(STORAGE_KEYS.blocks, {});
}

function saveBlocks(blocks) {
  setJson(STORAGE_KEYS.blocks, blocks);
}

function getStudents() {
  if (window.SPYDataStore?.readStudents) return window.SPYDataStore.readStudents();
  return getJson(STORAGE_KEYS.students, []);
}

function isBlocked(key) {
  return getBlocks()[key] === true;
}

function resetAttempt(key) {
  const attempts = getAttempts();
  delete attempts[key];
  saveAttempts(attempts);
}

function registerWrongAttempt(key) {
  const blocks = getBlocks();
  const attempts = getAttempts();

  attempts[key] = (attempts[key] || 0) + 1;

  if (attempts[key] >= 5) {
    blocks[key] = true;
    saveBlocks(blocks);
    saveAttempts(attempts);
    return "Hesabınız bloke olmuştur.";
  }

  saveAttempts(attempts);
  return `${5 - attempts[key]} hakkın kaldı.`;
}

function setButtonState(inputList, button) {
  if (!button) return;

  const filled = inputList.every((input) => input && input.value.trim().length > 0);
  button.disabled = !filled;
}

function closeLoginPopups() {
  parentPopup?.classList.add("hidden");
  studentPopup?.classList.add("hidden");

  document.querySelectorAll(".top-login-button").forEach((button) => {
    button.classList.remove("active-login-button");
  });
}

function openLoginPopup(type) {
  closeLoginPopups();

  if (type === "parent") {
    parentPopup?.classList.remove("hidden");
    buttons.openParent?.classList.add("active-login-button");
    setTimeout(() => inputs.parentTc?.focus(), 100);
  }

  if (type === "student") {
    studentPopup?.classList.remove("hidden");
    buttons.openStudent?.classList.add("active-login-button");
    setTimeout(() => inputs.studentUser?.focus(), 100);
  }
}

function openAdminModal() {
  closeLoginPopups();
  adminModal?.classList.remove("hidden");
  setTimeout(() => inputs.adminUser?.focus(), 100);
}

function closeAdminModal() {
  adminModal?.classList.add("hidden");
  forms.admin?.reset();

  setWarningText("admin", "");

  const resetBox = $("#resetBox");
  if (resetBox) resetBox.classList.add("hidden");

  setButtonState([inputs.adminUser, inputs.adminPassword], buttons.adminLogin);
}

function goToStudentInterface(student, role) {
  localStorage.setItem("spy_current_student_id", student.id);
  sessionStorage.setItem("adminLoggedIn", "true");
  sessionStorage.setItem("spy_login_role", role);
  window.location.href = `e-okul.html?id=${encodeURIComponent(student.id)}`;
}

function getAdminSettings() {
  return getJson("spy_admin_settings", {
    username: ADMIN_USERNAME,
    password: ADMIN_PASSWORD
  });
}

function loginAdmin(username, password) {
  /* v99.5 Yönetici girişi geçici olarak şifresiz/pasif şifre ile çalışır */
  const normalizedUsername = String(username || ADMIN_USERNAME || "admin").trim().toLowerCase();
  const key = `admin:${normalizedUsername || "admin"}`;

  resetAttempt(key);

  const blocks = getBlocks();
  delete blocks[key];
  saveBlocks(blocks);

  setWarningText("admin", "");
  sessionStorage.setItem("adminLoggedIn", "true");
  sessionStorage.setItem("spy_login_role", "admin");
  window.location.href = "admin.html";
  return true;
}

function loginParent(tc, password) {
  const normalizedTc = normalizeTc(tc);
  const key = `parent:${normalizedTc}`;
  const student = getStudents().find((item) => item.tc === normalizedTc);

  if (isBlocked(key)) {
    setWarningText("parent", "Hesabınız bloke olmuştur.");
    return;
  }

  const expectedPassword = student ? String(student.parentPassword || "123456") : "123456";

  if (!student || password !== expectedPassword) {
    setWarningText("parent", registerWrongAttempt(key));
    return;
  }

  resetAttempt(key);
  setWarningText("parent", "");
  goToStudentInterface(student, "parent");
}

function loginStudent(username, password) {
  const normalized = String(username || "").trim().toLowerCase().replace(/\s/g, "");
  const tc = normalized.startsWith("t") ? normalized.slice(1) : "";
  const key = `student:${normalized}`;
  const student = getStudents().find((item) => item.tc === tc);

  if (isBlocked(key)) {
    setWarningText("student", "Hesabınız bloke olmuştur.");
    return;
  }

  const expectedPassword = student ? String(student.studentPassword || tc.slice(-6)) : tc.slice(-6);

  if (!student || password !== expectedPassword) {
    setWarningText("student", registerWrongAttempt(key));
    return;
  }

  resetAttempt(key);
  setWarningText("student", "");
  goToStudentInterface(student, "student");
}

buttons.openApplicationForm?.addEventListener("click", () => {
  window.location.href = "talebe-form.html";
});
buttons.openParent?.addEventListener("click", () => openLoginPopup("parent"));
buttons.openStudent?.addEventListener("click", () => openLoginPopup("student"));
buttons.openAdmin?.addEventListener("click", openAdminModal);
buttons.closeAdmin?.addEventListener("click", closeAdminModal);

buttons.forgotAdmin?.addEventListener("click", () => {
  $("#resetBox")?.classList.toggle("hidden");
});

adminModal?.addEventListener("click", (event) => {
  if (event.target === adminModal) closeAdminModal();
});

document.querySelectorAll("[data-close-popup]").forEach((button) => {
  button.addEventListener("click", closeLoginPopups);
});

document.querySelectorAll("[data-forgot-user]").forEach((button) => {
  button.addEventListener("click", () => {
    window.location.href = WHATSAPP_FORGOT_URL;
  });
});

inputs.parentTc?.addEventListener("input", () => {
  inputs.parentTc.value = normalizeTc(inputs.parentTc.value);
  setButtonState([inputs.parentTc, inputs.parentPassword], buttons.parentLogin);
});

inputs.parentPassword?.addEventListener("input", () => {
  setButtonState([inputs.parentTc, inputs.parentPassword], buttons.parentLogin);
});

inputs.studentUser?.addEventListener("input", () => {
  inputs.studentUser.value = inputs.studentUser.value.replace(/\s/g, "").slice(0, 12);
  setButtonState([inputs.studentUser, inputs.studentPassword], buttons.studentLogin);
});

inputs.studentPassword?.addEventListener("input", () => {
  setButtonState([inputs.studentUser, inputs.studentPassword], buttons.studentLogin);
});

inputs.adminUser?.addEventListener("input", () => {
  setButtonState([inputs.adminUser, inputs.adminPassword], buttons.adminLogin);
});

inputs.adminPassword?.addEventListener("input", () => {
  setButtonState([inputs.adminUser, inputs.adminPassword], buttons.adminLogin);
});

forms.parent?.addEventListener("submit", (event) => {
  event.preventDefault();
  loginParent(inputs.parentTc.value, inputs.parentPassword.value);
});

forms.student?.addEventListener("submit", (event) => {
  event.preventDefault();
  loginStudent(inputs.studentUser.value, inputs.studentPassword.value);
});

forms.admin?.addEventListener("submit", (event) => {
  event.preventDefault();
  loginAdmin(inputs.adminUser.value, inputs.adminPassword.value);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeLoginPopups();
    if (adminModal && !adminModal.classList.contains("hidden")) closeAdminModal();
  }
});

setButtonState([inputs.parentTc, inputs.parentPassword], buttons.parentLogin);
setButtonState([inputs.studentUser, inputs.studentPassword], buttons.studentLogin);
setButtonState([inputs.adminUser, inputs.adminPassword], buttons.adminLogin);

function renderLoginMediaFromSettings() {
  const holder = document.querySelector("#loginMediaRender");
  if (!holder) return;

  const code = localStorage.getItem("spy_login_media_code") || "";
  holder.innerHTML = code.trim() ? code : "";
}

renderLoginMediaFromSettings();

/* v97.3 Admin giriş garantisi: uyarı alanı hatası olmadan panel açılır */
(function ensureAdminLoginWorks() {
  const form = document.querySelector("#adminForm");
  const button = document.querySelector("#adminLoginBtn");
  const userInput = document.querySelector("#adminUser");
  const passInput = document.querySelector("#adminPassword");

  if (button) {
    button.disabled = false;
    button.removeAttribute("disabled");
  }

  function tryAdminLogin(event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    const user = userInput ? userInput.value : "";
    const pass = passInput ? passInput.value : "";
    loginAdmin(user, pass);
    return false;
  }

  if (form) form.addEventListener("submit", tryAdminLogin, true);
  if (button) button.addEventListener("click", tryAdminLogin, true);
})();

/* v99.5 Admin şifresiz giriş: buton direkt paneli açar */
(function enablePasswordlessAdminLogin() {
  const button = document.querySelector("#adminLoginBtn");
  const form = document.querySelector("#adminForm");
  const passInput = document.querySelector("#adminPassword");

  if (passInput) {
    passInput.required = false;
    passInput.disabled = true;
    passInput.value = "";
  }

  if (button) {
    button.disabled = false;
    button.removeAttribute("disabled");
  }

  function directAdminLogin(event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    loginAdmin("admin", "");
    return false;
  }

  if (button) button.addEventListener("click", directAdminLogin, true);
  if (form) form.addEventListener("submit", directAdminLogin, true);
})();
