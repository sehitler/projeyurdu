/* SPY güvenli veri aktarımı ve kayıt koruması */
(function(){
  if (window.SPYDataStore) return;

  const STUDENT_KEY = "spy_students";
  const CURRENT_KEY = "spy_current_student_id";
  const DELETED_KEY = "spy_deleted_student_ids";

  function parseJson(value, fallback) {
    try {
      const parsed = JSON.parse(value);
      return parsed == null ? fallback : parsed;
    } catch {
      return fallback;
    }
  }

  function readArray(key) {
    const value = localStorage.getItem(key);
    const parsed = parseJson(value, []);
    return Array.isArray(parsed) ? parsed : [];
  }

  function idOf(student) {
    if (!student || typeof student !== "object") return "";
    return String(student.id || student.tc || student.studentId || student._id || "").trim();
  }

  function uniq(values) {
    return [...new Set(values.map(String).filter(Boolean))];
  }

  function readDeletedIds() {
    return new Set(readArray(DELETED_KEY).map(String));
  }

  function writeDeletedIds(ids) {
    localStorage.setItem(DELETED_KEY, JSON.stringify(uniq(ids)));
  }

  function studentIdsSignature(students) {
    return normalizeStudents(students)
      .map(idOf)
      .filter(Boolean)
      .sort()
      .join("|");
  }

  function emitStudentListChanged(beforeSignature, afterSignature) {
    if (beforeSignature === afterSignature) return;
    const detail = { students: readStudents() };
    const fire = () => window.dispatchEvent(new CustomEvent("spy:student-list-changed", { detail }));
    if (typeof queueMicrotask === "function") queueMicrotask(fire);
    else setTimeout(fire, 0);
  }

  function markStudentsDeleted(ids) {
    const current = readDeletedIds();
    uniq(Array.isArray(ids) ? ids : [ids]).forEach((id) => current.add(id));
    writeDeletedIds([...current]);
    window.__spy_allow_student_delete = true;
  }

  function normalizeStudents(raw) {
    const arr = Array.isArray(raw) ? raw : [];
    const seen = new Set();
    const result = [];

    arr.forEach((item) => {
      if (!item || typeof item !== "object") return;
      const copy = { ...item };
      let id = idOf(copy);
      if (!id) {
        id = `stu_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        copy.id = id;
      }
      if (seen.has(id)) return;
      seen.add(id);
      result.push(copy);
    });

    return result;
  }

  function mergeStudentArrays(nextStudents) {
    const currentStudents = normalizeStudents(readArray(STUDENT_KEY));
    const next = normalizeStudents(nextStudents);
    const deleted = readDeletedIds();

    // Yanlışlıkla boş liste kaydı tüm talebeleri silmesin.
    if (next.length === 0 && currentStudents.length > 0 && !window.__spy_allow_student_mass_clear && !window.__spy_allow_student_delete) {
      return currentStudents;
    }

    const currentMap = new Map(currentStudents.map((student) => [idOf(student), student]));
    const nextMap = new Map(next.map((student) => [idOf(student), student]));
    const output = [];
    const used = new Set();

    next.forEach((student) => {
      const id = idOf(student);
      if (!id || deleted.has(id)) return;
      const old = currentMap.get(id) || {};
      output.push({ ...old, ...student, id });
      used.add(id);
    });

    // Başka sayfada eklenen veri, eski açık sekmeden yapılan kayıtla kaybolmasın.
    currentStudents.forEach((student) => {
      const id = idOf(student);
      if (!id || used.has(id) || deleted.has(id)) return;
      output.push(student);
    });

    return output;
  }

  function safeSetStudents(students) {
    const beforeSignature = studentIdsSignature(readStudents());
    const merged = mergeStudentArrays(students);

    window.__spy_storage_safe_internal = true;
    try {
      localStorage.setItem(STUDENT_KEY, JSON.stringify(merged));
    } finally {
      window.__spy_storage_safe_internal = false;
    }

    normalizeCurrentStudentId();
    emitStudentListChanged(beforeSignature, studentIdsSignature(readStudents()));
    return merged;
  }

  function readStudents() {
    return normalizeStudents(readArray(STUDENT_KEY)).filter((student) => !readDeletedIds().has(idOf(student)));
  }

  function normalizeCurrentStudentId() {
    const students = readStudents();
    const ids = new Set(students.map(idOf));
    const currentId = String(localStorage.getItem(CURRENT_KEY) || "").trim();
    if (currentId && !ids.has(currentId)) {
      localStorage.removeItem(CURRENT_KEY);
      return "";
    }
    return currentId;
  }

  window.SPYDataStore = {
    STUDENT_KEY,
    CURRENT_KEY,
    readStudents,
    safeSetStudents,
    markStudentsDeleted,
    normalizeCurrentStudentId,
    idOf,
    studentIdsSignature
  };

  if (window.__spyStorageSafePatched) return;
  window.__spyStorageSafePatched = true;

  const originalSetItem = window.Storage?.prototype?.setItem;
  if (!originalSetItem) return;

  window.Storage.prototype.setItem = function(key, value) {
    if (this === localStorage && String(key) === STUDENT_KEY && !window.__spy_storage_safe_internal) {
      const next = parseJson(String(value), null);
      if (Array.isArray(next)) {
        const beforeSignature = studentIdsSignature(readStudents());
        const merged = mergeStudentArrays(next);
        window.__spy_storage_safe_internal = true;
        try {
          const result = originalSetItem.call(this, key, JSON.stringify(merged));
          normalizeCurrentStudentId();
          emitStudentListChanged(beforeSignature, studentIdsSignature(readStudents()));
          return result;
        } finally {
          window.__spy_storage_safe_internal = false;
        }
      }
    }
    return originalSetItem.apply(this, arguments);
  };

  document.addEventListener("DOMContentLoaded", normalizeCurrentStudentId);
})();
