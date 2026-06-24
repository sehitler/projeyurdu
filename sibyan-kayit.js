if (sessionStorage.getItem("adminLoggedIn") !== "true") {
  window.location.href = "index.html";
}

const SIBYAN_KEY = "spy_sibyan_records";
const $ = (selector) => document.querySelector(selector);

function readRecords() {
  try {
    const records = JSON.parse(localStorage.getItem(SIBYAN_KEY) || "[]");
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(SIBYAN_KEY, JSON.stringify(records));
}

function formData() {
  return {
    id: `sibyan_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: $("#sibyanName").value.trim(),
    parent: $("#sibyanParent").value.trim(),
    phone: $("#sibyanPhone").value.trim(),
    age: $("#sibyanAge").value.trim(),
    note: $("#sibyanNote").value.trim()
  };
}

function clearForm() {
  $("#sibyanForm").reset();
  $("#sibyanName").focus();
}

function renderRecords() {
  const records = readRecords();
  const body = $("#sibyanBody");
  const empty = $("#sibyanEmpty");
  body.innerHTML = "";

  if (!records.length) {
    empty.classList.remove("hidden");
    return;
  }

  empty.classList.add("hidden");

  records.forEach((item, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td><strong>${item.name || "-"}</strong></td>
      <td>${item.parent || "-"}</td>
      <td>${item.phone || "-"}</td>
      <td>${item.age || "-"}</td>
      <td>${item.note || "-"}</td>
      <td><button class="clear-button sibyan-delete-btn" type="button" data-delete="${item.id}">Sil</button></td>
    `;
    body.appendChild(tr);
  });
}

$("#sibyanForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = formData();
  if (!data.name) return;
  const records = readRecords();
  records.push(data);
  saveRecords(records);
  clearForm();
  renderRecords();
});

$("#sibyanClearFormBtn").addEventListener("click", clearForm);

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  const id = button.dataset.delete;
  saveRecords(readRecords().filter((item) => item.id !== id));
  renderRecords();
});

renderRecords();

const sibyanFormFocusBtn = document.querySelector("#sibyanFormFocusBtn");
if (sibyanFormFocusBtn) {
  sibyanFormFocusBtn.addEventListener("click", () => {
    const form = document.querySelector("#sibyanForm");
    const nameField = document.querySelector("#sibyanName");
    if (form) form.scrollIntoView({ behavior: "smooth", block: "center" });
    if (nameField) nameField.focus();
  });
}
