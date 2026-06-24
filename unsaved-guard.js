/* Kaydetmeden yenilenirse/geçilirse değişiklikler silinsin; sadece Kaydet ile kalıcı olsun. */
(function unsavedChangesGuard() {
  if (window.__spyUnsavedChangesGuardEnabled) return;
  window.__spyUnsavedChangesGuardEnabled = true;

  const STUDENT_KEY = "spy_students";
  const guardedPages = new Set([
    "e-okul.html",
    "test.html",
    "deneme.html",
    "kitap.html",
    "rehberlik.html",
    "yurt-notu.html",
    ""
  ]);

  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (!guardedPages.has(page)) return;

  let savedSnapshot = localStorage.getItem(STUDENT_KEY);
  let hasUnsavedStudentData = false;
  let saveClickArmed = false;
  let restoring = false;

  if (!window.Storage?.prototype) return;

  const originalSetItem = window.Storage.prototype.setItem;
  const originalRemoveItem = window.Storage.prototype.removeItem;

  function markIfStudentDataChanged(key, nextValue) {
    if (restoring || key !== STUDENT_KEY) return;
    const next = nextValue == null ? null : String(nextValue);
    if (!saveClickArmed && next !== savedSnapshot) {
      hasUnsavedStudentData = true;
    }
  }

  window.Storage.prototype.setItem = function patchedSetItem(key, value) {
    markIfStudentDataChanged(String(key), value);
    return originalSetItem.apply(this, arguments);
  };

  window.Storage.prototype.removeItem = function patchedRemoveItem(key) {
    markIfStudentDataChanged(String(key), null);
    return originalRemoveItem.apply(this, arguments);
  };

  function commitSavedStudentData() {
    saveClickArmed = true;
    window.setTimeout(() => {
      savedSnapshot = localStorage.getItem(STUDENT_KEY);
      hasUnsavedStudentData = false;
      saveClickArmed = false;
    }, 0);
  }

  function restoreUnsavedStudentData() {
    if (!hasUnsavedStudentData) return;
    restoring = true;
    try {
      if (savedSnapshot === null) originalRemoveItem.call(localStorage, STUDENT_KEY);
      else originalSetItem.call(localStorage, STUDENT_KEY, savedSnapshot);
    } finally {
      restoring = false;
    }
  }

  const saveSelectors = [
    "#saveGradesBtn",
    "#saveGradesTop",
    "#saveTestBtn",
    "#saveTestData",
    "#saveTrialBtn",
    "#bookSaveBtn",
    "#saveGuidanceBtn",
    "#keyfiyetSaveBtn",
    "button[data-save-student-data]"
  ].join(",");

  document.addEventListener("click", (event) => {
    const saveButton = event.target.closest?.(saveSelectors);
    if (!saveButton) return;
    commitSavedStudentData();
  }, true);

  window.addEventListener("pagehide", restoreUnsavedStudentData);
  window.addEventListener("beforeunload", restoreUnsavedStudentData);
})();
