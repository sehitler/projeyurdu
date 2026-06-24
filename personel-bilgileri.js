const PERSONEL_KEY = "spy_personel_list";
const $ = (selector) => document.querySelector(selector);
let activePersonelEditIndex = -1;

const PERSONEL_DUTY_OPTIONS = [
  "Rehber Öğretmeni",
  "Yurt Mesul Yardımcısı",
  "Yurt Sekreteryası",
  "Yurt Eğitim Sorumlusu",
  "Dahili Ders Mesulü",
  "Muhasebe Sorumlusu",
  "Muhasebe Yardımcısı",
  "Nehari Mesulü",
  "İrşadi Hizmetler",
  "Teknik İşler Sorumlusu",
  "Resmi İşler Sorumlusu",
  "Anaokulu Sorumlusu",
  "Yurt Eğitim Mesulü",
  "Etüt Mesulü",
  "Yurt Mesulü"
];

function readPersonel() {
  try {
    const data = JSON.parse(localStorage.getItem(PERSONEL_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function savePersonel(list) {
  localStorage.setItem(PERSONEL_KEY, JSON.stringify(list));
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

function getDutiesFromItem(item) {
  if (Array.isArray(item?.duties) && item.duties.length) return item.duties.filter(Boolean);
  if (item?.duty) return [item.duty];
  return [];
}

function ensureDefaultPersonel() {
  const list = readPersonel();
  const exists = list.some((item) => String(item.name || "").trim().toLocaleLowerCase("tr") === "ramazan dönmez");
  if (exists) return;

  list.push({
    id: "default-ramazan-donmez",
    name: "Ramazan Dönmez",
    duty: "Rehber Öğretmeni",
    duties: ["Rehber Öğretmeni"],
    study: "Tüm Sınıflar",
    createdAt: new Date().toISOString()
  });

  savePersonel(list);
}

function renderPersonelTable() {
  const body = $("#personelInfoTableBody");
  if (!body) return;

  const list = readPersonel();

  if (!list.length) {
    body.innerHTML = `<tr><td colspan="5" class="personel-empty-row">Henüz personel kaydı yok.</td></tr>`;
    return;
  }

  body.innerHTML = list.map((item, index) => {
    const dutyText = getDutiesFromItem(item).join(", ");
    return `
      <tr class="personel-clickable-row" data-edit-personel-row="${index}">
        <td>${index + 1}</td>
        <td class="personel-name-cell">${escapeHtml(item.name || "-")}</td>
        <td>${escapeHtml(dutyText || "-")}</td>
        <td>${escapeHtml(item.study || "-")}</td>
        <td><button class="personel-row-delete" type="button" data-delete-personel="${index}">Sil</button></td>
      </tr>
    `;
  }).join("");
}

function dutyOptionsHtml(selectedValue = "") {
  const options = [`<option value="">Görev seçiniz</option>`];
  for (const duty of PERSONEL_DUTY_OPTIONS) {
    const selected = duty === selectedValue ? " selected" : "";
    options.push(`<option value="${escapeHtml(duty)}"${selected}>${escapeHtml(duty)}</option>`);
  }
  return options.join("");
}

function renderDutyFields(values = [""]) {
  const list = $("#personelDutyList");
  if (!list) return;

  const safeValues = Array.isArray(values) && values.length ? values : [""];
  list.innerHTML = safeValues.map((value, index) => `
    <div class="personel-duty-row">
      <select class="personel-duty-select" data-duty-index="${index}">
        ${dutyOptionsHtml(value)}
      </select>
    </div>
  `).join("");
}

function addDutyField() {
  const currentValues = [...document.querySelectorAll(".personel-duty-select")].map(el => el.value || "");
  currentValues.push("");
  renderDutyFields(currentValues);
}

function currentDutyValues() {
  return [...document.querySelectorAll(".personel-duty-select")]
    .map(el => (el.value || "").trim())
    .filter(Boolean);
}

function clearPersonelForm() {
  const name = $("#personelName");
  const study = $("#personelStudy");
  if (name) name.value = "";
  if (study) study.value = "";
  activePersonelEditIndex = -1;
  renderDutyFields([""]);
  refreshPersonelActionState();
}

function fillPersonelForm(item = {}) {
  const name = $("#personelName");
  const study = $("#personelStudy");
  if (name) name.value = item.name || "";
  if (study) study.value = item.study || "";
  renderDutyFields(getDutiesFromItem(item).length ? getDutiesFromItem(item) : [""]);
  refreshPersonelActionState();
}

function refreshPersonelActionState() {
  const updateBtn = $("#personelUpdateBtn");
  if (updateBtn) {
    updateBtn.disabled = activePersonelEditIndex < 0;
  }
}

function openPersonelModal() {
  const modal = $("#personelAddModal");
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("personel-modal-open");
  setTimeout(() => $("#personelName")?.focus(), 30);
}

function openPersonelModalForNew() {
  clearPersonelForm();
  openPersonelModal();
}

function openPersonelModalForEdit(index) {
  const list = readPersonel();
  const item = list[index];
  if (!item) return;
  activePersonelEditIndex = Number(index);
  fillPersonelForm(item);
  openPersonelModal();
}

function closePersonelModal() {
  const modal = $("#personelAddModal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("personel-modal-open");
}

function collectPersonelFormData() {
  const name = $("#personelName")?.value.trim() || "";
  const study = $("#personelStudy")?.value.trim() || "";
  const duties = [...new Set(currentDutyValues())];

  return {
    name,
    study,
    duty: duties[0] || "",
    duties
  };
}

function validatePersonelData(data) {
  if (!data.name) {
    alert("Adı Soyadı alanı boş bırakılamaz.");
    return false;
  }
  return true;
}

function savePersonelForm() {
  const data = collectPersonelFormData();
  if (!validatePersonelData(data)) return;

  const list = readPersonel();
  list.push({
    id: globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : String(Date.now() + Math.random()),
    ...data,
    createdAt: new Date().toISOString()
  });

  savePersonel(list);
  renderPersonelTable();
  closePersonelModal();
}

function updatePersonelForm() {
  if (activePersonelEditIndex < 0) {
    alert("Güncellenecek personel seçilmedi.");
    return;
  }

  const list = readPersonel();
  if (!list[activePersonelEditIndex]) {
    alert("Personel kaydı bulunamadı.");
    return;
  }

  const data = collectPersonelFormData();
  if (!validatePersonelData(data)) return;

  list[activePersonelEditIndex] = {
    ...list[activePersonelEditIndex],
    ...data,
    updatedAt: new Date().toISOString()
  };

  savePersonel(list);
  renderPersonelTable();
  closePersonelModal();
}

function deletePersonel(index) {
  const list = readPersonel();
  if (index < 0 || index >= list.length) return;

  const approved = confirm(`${index + 1}. personel kaydı silinsin mi?`);
  if (!approved) return;

  list.splice(index, 1);
  savePersonel(list);
  renderPersonelTable();
}

document.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest("[data-delete-personel]");
  if (deleteBtn) {
    event.preventDefault();
    event.stopPropagation();
    event.stopPropagation();
    deletePersonel(Number(deleteBtn.dataset.deletePersonel || -1));
    return;
  }

  const addBtn = event.target.closest("#personelAddBtn");
  if (addBtn) {
    event.preventDefault();
    openPersonelModalForNew();
    return;
  }

  const rowEdit = event.target.closest("[data-edit-personel-row]");
  if (rowEdit) {
    event.preventDefault();
    openPersonelModalForEdit(Number(rowEdit.dataset.editPersonelRow || 0));
    return;
  }

  const closeBtn = event.target.closest("#personelModalCloseBtn");
  if (closeBtn) {
    event.preventDefault();
    closePersonelModal();
    return;
  }

  const backdrop = event.target.closest("#personelAddBackdrop");
  if (backdrop) {
    event.preventDefault();
    closePersonelModal();
    return;
  }

  const dutyAddBtn = event.target.closest("#personelDutyAddBtn");
  if (dutyAddBtn) {
    event.preventDefault();
    addDutyField();
    return;
  }

  const clearBtn = event.target.closest("#personelClearBtn");
  if (clearBtn) {
    event.preventDefault();
    if (confirm("Personel formu temizlensin mi?")) clearPersonelForm();
    return;
  }

  const saveBtn = event.target.closest("#personelSaveBtn");
  if (saveBtn) {
    event.preventDefault();
    savePersonelForm();
    return;
  }

  const updateBtn = event.target.closest("#personelUpdateBtn");
  if (updateBtn) {
    event.preventDefault();
    if (updateBtn.disabled) return;
    updatePersonelForm();
    return;
  }

});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const modal = $("#personelAddModal");
  if (!modal || modal.classList.contains("hidden")) return;
  closePersonelModal();
});

function initPersonelPage() {
  ensureDefaultPersonel();
  renderDutyFields([""]);
  refreshPersonelActionState();
  renderPersonelTable();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPersonelPage);
} else {
  initPersonelPage();
}
