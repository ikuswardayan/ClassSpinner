// app.js - handles data, UI, LocalStorage, RFC 4180 CSV, validation, Web Audio, and draw logic (v1.1.0)
$(function () {
  const STORAGE_KEY = "class_spinner_data_v1";
  const SAMPLE_FILE = "sample.json";
  const REQUIRED_CSV_HEADERS = [
    "id",
    "idNumber",
    "name",
    "isPresent",
    "isIncluded",
    "timesSelected",
    "timesAnswered",
    "timesCorrect"
  ];

  // Synthetic demonstration roster (zero real student PII)
  const DEFAULT_SAMPLE_DATA = [
    { id: 1, idNumber: "2026001001", name: "Alya Pratama", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 2, idNumber: "2026001002", name: "Budi Santoso", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 3, idNumber: "2026001003", name: "Citra Lestari", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 4, idNumber: "2026001004", name: "Dimas Wijaya", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 5, idNumber: "2026001005", name: "Eka Putri", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 6, idNumber: "2026001006", name: "Fajar Nugroho", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 7, idNumber: "2026001007", name: "Gita Maharani", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 8, idNumber: "2026001008", name: "Hendra Kusuma", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 9, idNumber: "2026001009", name: "Intan Permata", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 10, idNumber: "2026001010", name: "Joko Saputra", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 11, idNumber: "2026001011", name: "Kirana Dewi", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 12, idNumber: "2026001012", name: "Lukman Hakim", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 13, idNumber: "2026001013", name: "Maya Sari", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 14, idNumber: "2026001014", name: "Nanda Kurniawan", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 15, idNumber: "2026001015", name: "Olivia Hartono", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 16, idNumber: "2026001016", name: "Putra Ramadhan", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 17, idNumber: "2026001017", name: "Qori Azzahra", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 18, idNumber: "2026001018", name: "Rafi Hidayat", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 19, idNumber: "2026001019", name: "Sinta Wulandari", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 },
    { id: 20, idNumber: "2026001020", name: "Taufik Rahman", isPresent: true, isIncluded: true, timesSelected: 0, timesAnswered: 0, timesCorrect: 0 }
  ];

  // Fallback in-memory data cache if localStorage is disabled/fails
  let inMemoryData = null;
  let isSpinning = false;
  let activeSpinTimers = [];

  function cloneDefaultSample() {
    return DEFAULT_SAMPLE_DATA.map(item => ({ ...item }));
  }

  function loadSampleToLocal() {
    const d = $.Deferred();
    $.getJSON(SAMPLE_FILE)
      .done(data => {
        saveData(data);
        d.resolve(data);
      })
      .fail(() => {
        const fallback = cloneDefaultSample();
        saveData(fallback);
        d.resolve(fallback);
      });
    return d.promise();
  }

  function getData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return inMemoryData;
      try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : inMemoryData;
      } catch (e) {
        return inMemoryData;
      }
    } catch (e) {
      console.warn("localStorage read failed, using in-memory cache:", e);
      return inMemoryData;
    }
  }

  function saveData(data) {
    inMemoryData = data;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn("localStorage write failed, data saved in memory only:", e);
    }
  }

  // UI Notification & Confirmation Helpers (Replacing native alert & confirm)
  function showAppToast(message, isError = false) {
    const $toast = $("#appToast");
    const $body = $("#toastMessage");
    $body.text(message);
    if (isError) {
      $toast.removeClass("text-bg-dark text-bg-success").addClass("text-bg-danger");
    } else {
      $toast.removeClass("text-bg-danger text-bg-success").addClass("text-bg-dark");
    }
    const toast = bootstrap.Toast.getOrCreateInstance($toast[0]);
    toast.show();
  }

  let pendingConfirmCallback = null;
  function showAppConfirm(title, message, onOk) {
    $("#modalConfirmTitle").text(title || "Confirmation");
    $("#modalConfirmBody").text(message || "Are you sure you want to proceed?");
    pendingConfirmCallback = onOk;
    const modal = bootstrap.Modal.getOrCreateInstance($("#modalConfirm")[0]);
    modal.show();
  }

  $("#btnConfirmOk").on("click", function () {
    const modal = bootstrap.Modal.getInstance($("#modalConfirm")[0]);
    if (modal) modal.hide();
    if (typeof pendingConfirmCallback === "function") {
      const cb = pendingConfirmCallback;
      pendingConfirmCallback = null;
      cb();
    }
  });

  $("#modalConfirm").on("hidden.bs.modal", function () {
    pendingConfirmCallback = null;
  });

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ==========================================
  // Validation & Pool State Helpers
  // ==========================================
  function validateRosterData(data) {
    const idCounts = new Map();
    const duplicateIds = new Set();
    const blankNameRowIds = new Set();

    (data || []).forEach(row => {
      const normalizedId = String(row.idNumber ?? "").trim().toLowerCase();
      if (normalizedId !== "") {
        const nextCount = (idCounts.get(normalizedId) || 0) + 1;
        idCounts.set(normalizedId, nextCount);
        if (nextCount > 1) {
          duplicateIds.add(normalizedId);
        }
      }
      if (String(row.name ?? "").trim() === "") {
        blankNameRowIds.add(row.id);
      }
    });

    return { duplicateIds, blankNameRowIds };
  }

  function applyValidationHighlights(data) {
    const { duplicateIds, blankNameRowIds } = validateRosterData(data);
    $("#participantTable tbody tr").each(function () {
      const $row = $(this);
      const rowId = Number($row.attr("data-id"));
      const $idInput = $row.find(".id-number-input");
      const $nameInput = $row.find(".name-input");

      const normalizedId = String($idInput.val() ?? "").trim().toLowerCase();
      if (normalizedId !== "" && duplicateIds.has(normalizedId)) {
        $idInput
          .addClass("is-invalid")
          .attr("aria-invalid", "true")
          .attr("title", "Duplicate student ID number detected");
      } else {
        $idInput
          .removeClass("is-invalid")
          .removeAttr("aria-invalid")
          .removeAttr("title");
      }

      if (blankNameRowIds.has(rowId)) {
        $nameInput
          .addClass("is-invalid")
          .attr("aria-invalid", "true")
          .attr("title", "Student name cannot be blank");
      } else {
        $nameInput
          .removeClass("is-invalid")
          .removeAttr("aria-invalid")
          .removeAttr("title");
      }
    });
    return { duplicateIds, blankNameRowIds };
  }

  function updateDrawButtonState(data, notifyIfExhausted = false) {
    const rows = data || [];
    const presentCount = rows.filter(p => p.isPresent).length;
    const eligibleCount = rows.filter(p => p.isPresent && p.isIncluded).length;
    const $btn = $("#btnStartDraw");
    const $badge = $("#eligibleStatusBadge");

    if ($badge.length) {
      $badge.text(`Eligible: ${eligibleCount} / ${presentCount}`);
      if (rows.length > 0 && eligibleCount === 0) {
        $badge.removeClass("text-bg-light text-dark").addClass("text-bg-warning text-dark");
      } else {
        $badge.removeClass("text-bg-warning").addClass("text-bg-light text-dark");
      }
    }

    if (eligibleCount === 0 || isSpinning) {
      $btn
        .prop("disabled", true)
        .attr("aria-disabled", "true")
        .removeClass("pulsate-effect")
        .attr("title", eligibleCount === 0 ? "Eligible pool exhausted. Please reset inclusion." : "Selection in progress...");
      if (notifyIfExhausted && rows.length > 0 && eligibleCount === 0) {
        showAppToast("Eligible pool exhausted. Please reset inclusion.", true);
      }
    } else {
      $btn
        .prop("disabled", false)
        .attr("aria-disabled", "false")
        .addClass("pulsate-effect")
        .attr("title", "Spin the wheel");
    }
  }

  function ensureData() {
    const data = getData();
    if (!data || data.length === 0) {
      renderTable([]);
    } else {
      renderTable(data);
    }
  }

  function renderTable(data) {
    const $tableBody = $("#participantTable tbody");
    const $emptyState = $("#emptyState");
    $tableBody.empty();

    if (!data || data.length === 0) {
      $emptyState.removeClass("d-none");
      updateDrawButtonState([]);
      return;
    }
    $emptyState.addClass("d-none");

    data.forEach((row, index) => {
      const tableRow = $("<tr>").attr("data-id", row.id);
      tableRow.append(`<td class="align-middle">${index + 1}</td>`);
      tableRow.append(`<td class="align-middle"><input class="form-control id-number-input" data-field="idNumber" value="${escapeHtml(row.idNumber)}" aria-label="ID Number for row ${index + 1}"></td>`);
      tableRow.append(`<td class="align-middle"><input class="form-control name-input" data-field="name" value="${escapeHtml(row.name)}" aria-label="Name for row ${index + 1}"></td>`);
      tableRow.append(`<td class="text-center align-middle"><input type="checkbox" class="check-present" aria-label="Present" ${row.isPresent ? "checked" : ""}></td>`);
      tableRow.append(`<td class="text-center align-middle"><input type="checkbox" class="check-included" aria-label="Included" ${row.isIncluded ? "checked" : ""}></td>`);
      tableRow.append(`<td class="text-center align-middle count-selected">${row.timesSelected}</td>`);
      tableRow.append(`<td class="align-middle"><input type="number" min="0" class="form-control form-control-sm count-answered text-center" aria-label="Times answered" value="${row.timesAnswered}"></td>`);
      tableRow.append(`<td class="align-middle"><input type="number" min="0" class="form-control form-control-sm count-correct text-center" aria-label="Times correct" value="${row.timesCorrect}"></td>`);
      tableRow.append(`<td class="align-middle text-end"><button class="btn btn-sm btn-outline-danger btn-delete" title="Delete participant" aria-label="Delete participant"><i class="bi bi-trash-fill"></i></button></td>`);
      $tableBody.append(tableRow);
    });

    applyValidationHighlights(data);
    updateDrawButtonState(data);
  }

  // Real-time update and validation on inline table inputs
  $("#participantTable").on("input change", "input,textarea", function (e) {
    const $input = $(this);
    const $currentRow = $input.closest("tr");
    const rowId = Number($currentRow.attr("data-id"));
    const data = getData() || [];
    const participantRow = data.find(record => record.id === rowId);
    if (!participantRow) return;

    let eligibilityChanged = false;
    const fieldName = $input.data("field");

    if ($input.is(":checkbox")) {
      if ($input.hasClass("check-present")) {
        participantRow.isPresent = $input.prop("checked");
        eligibilityChanged = true;
      }
      if ($input.hasClass("check-included")) {
        participantRow.isIncluded = $input.prop("checked");
        eligibilityChanged = true;
      }
    } else if (fieldName) {
      participantRow[fieldName] = $input.val();
    } else if ($input.hasClass("count-answered")) {
      participantRow.timesAnswered = Math.max(0, Math.floor(Number($input.val()) || 0));
    } else if ($input.hasClass("count-correct")) {
      participantRow.timesCorrect = Math.max(0, Math.floor(Number($input.val()) || 0));
    }

    saveData(data);
    const { duplicateIds, blankNameRowIds } = applyValidationHighlights(data);

    if (e.type === "change") {
      if (fieldName === "idNumber") {
        const trimmedId = String(participantRow.idNumber ?? "").trim();
        if (trimmedId !== "" && duplicateIds.has(trimmedId.toLowerCase())) {
          showAppToast(`Warning: Duplicate student ID "${trimmedId}" detected.`, true);
        }
      } else if (fieldName === "name" && blankNameRowIds.has(rowId)) {
        showAppToast("Warning: Student name cannot be blank.", true);
      }
    }

    if (eligibilityChanged) {
      updateDrawButtonState(data, true);
    }
  });

  // Delete single participant
  $("#participantTable").on("click", ".btn-delete", function () {
    const $currentRow = $(this).closest("tr");
    const rowId = Number($currentRow.attr("data-id"));
    showAppConfirm("Delete Participant", "Are you sure you want to delete this participant from the roster?", () => {
      let data = getData() || [];
      data = data.filter(record => record.id !== rowId);
      saveData(data);
      renderTable(data);
      showAppToast("Participant deleted.");
    });
  });

  // Add new participant
  $("#btnAddParticipant").on("click", function () {
    const data = getData() || [];
    const newId = data.length ? Math.max(...data.map(participant => participant.id)) + 1 : 1;
    const newParticipant = {
      id: newId,
      idNumber: "",
      name: "New Student",
      isPresent: true,
      isIncluded: true,
      timesSelected: 0,
      timesAnswered: 0,
      timesCorrect: 0
    };
    data.push(newParticipant);
    saveData(data);
    renderTable(data);
    setTimeout(() => { $(`#participantTable tbody tr[data-id='${newId}'] .name-input`).focus().select(); }, 50);
  });

  // Load sample data action
  function handleLoadSample() {
    loadSampleToLocal().then(loadedData => {
      renderTable(loadedData);
      showAppToast("Sample roster loaded successfully.");
    });
  }

  $("#btnResetData").on("click", function () {
    showAppConfirm("Reset Roster", "Resetting the data will overwrite current participants with sample.json. Do you wish to continue?", () => {
      handleLoadSample();
    });
  });

  $("#btnEmptyLoadSample").on("click", function () {
    handleLoadSample();
  });

  // Clear all participants
  $("#btnClearAll").on("click", function () {
    showAppConfirm("Clear All Participants", "Are you sure you want to clear the entire participant roster? This cannot be undone.", () => {
      inMemoryData = [];
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        console.warn("localStorage clear failed:", e);
      }
      renderTable([]);
      showAppToast("Participant roster cleared.");
    });
  });

  // ==========================================
  // RFC 4180 CSV Export & Strict Validated Import
  // ==========================================
  async function exportCSV() {
    const data = getData() || [];
    if (data.length === 0) {
      showAppToast("No participant data to export.", true);
      return;
    }
    const headers = REQUIRED_CSV_HEADERS;
    const rows = data.map(participant => headers.map(header => {
      let value = participant[header];
      if (typeof value === "boolean") value = value ? "1" : "0";
      return `"${String(value ?? "").replace(/"/g, '""')}"`;
    }).join(","));
    const csvContent = [headers.join(","), ...rows].join("\n");

    if (window.showSaveFilePicker) {
      try {
        const fileHandle = await window.showSaveFilePicker({
          suggestedName: "participants.csv",
          types: [{
            description: "CSV Files",
            accept: { "text/csv": [".csv"] }
          }]
        });

        const writable = await fileHandle.createWritable();
        await writable.write(csvContent);
        await writable.close();

        showAppToast("CSV file successfully saved!");
      } catch (errorMessage) {
        if (errorMessage.name !== "AbortError") {
          console.log("File save error:", errorMessage);
        }
      }
    } else {
      try {
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", "participants.csv");
        link.style.visibility = "hidden";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showAppToast("CSV file exported successfully.");
      } catch (errorMessage) {
        console.error("Download fallback failed:", errorMessage);
        showAppToast("Failed to export CSV: " + errorMessage.message, true);
      }
    }
  }

  $("#btnExportCSV").on("click", function () {
    exportCSV();
  });

  function splitCSVLineStrict(line, lineNumber) {
    const result = [];
    let current = "";
    let inQuotes = false;
    let fieldStarted = false;

    for (let charIndex = 0; charIndex < line.length; charIndex++) {
      const char = line[charIndex];
      if (inQuotes) {
        if (char === '"') {
          if (line[charIndex + 1] === '"') {
            current += '"';
            charIndex++;
          } else {
            inQuotes = false;
            const nextChar = line[charIndex + 1];
            if (nextChar !== undefined && nextChar !== ",") {
              throw new Error(`Malformed CSV: unexpected character after closing quote on line ${lineNumber}.`);
            }
          }
        } else {
          current += char;
        }
      } else {
        if (char === '"') {
          if (fieldStarted && current.trim() !== "") {
            throw new Error(`Malformed CSV: unescaped quote inside field on line ${lineNumber}.`);
          }
          inQuotes = true;
          fieldStarted = true;
        } else if (char === ",") {
          result.push(current);
          current = "";
          fieldStarted = false;
        } else {
          current += char;
          fieldStarted = true;
        }
      }
    }

    if (inQuotes) {
      throw new Error(`Malformed CSV: unclosed quotation mark on line ${lineNumber}.`);
    }

    result.push(current);
    return result;
  }

  function parseCSV(text) {
    if (typeof text !== "string" || text.trim() === "") {
      throw new Error("Malformed CSV: file is empty.");
    }
    const cleanText = text.replace(/^\uFEFF/, "");
    const rawLines = cleanText.split(/\r?\n/);
    const nonEmptyLines = [];
    rawLines.forEach((rawLine, idx) => {
      if (rawLine.trim() !== "") {
        nonEmptyLines.push({ text: rawLine, lineNumber: idx + 1 });
      }
    });

    if (nonEmptyLines.length === 0) {
      throw new Error("Malformed CSV: file contains no rows.");
    }

    const headerRow = splitCSVLineStrict(nonEmptyLines[0].text, nonEmptyLines[0].lineNumber).map(h => h.trim());
    const missingHeaders = REQUIRED_CSV_HEADERS.filter(req => !headerRow.includes(req));
    if (missingHeaders.length > 0) {
      throw new Error(`Malformed CSV: missing required column header(s): ${missingHeaders.join(", ")}.`);
    }

    const resultArray = [];
    for (let i = 1; i < nonEmptyLines.length; i++) {
      const { text: lineText, lineNumber } = nonEmptyLines[i];
      const parts = splitCSVLineStrict(lineText, lineNumber);
      if (parts.length !== headerRow.length) {
        throw new Error(`Malformed CSV: expected ${headerRow.length} columns on line ${lineNumber}, found ${parts.length}.`);
      }
      const record = {};
      for (let columnIndex = 0; columnIndex < headerRow.length; columnIndex++) {
        record[headerRow[columnIndex]] = parts[columnIndex];
      }
      resultArray.push(record);
    }
    return resultArray;
  }

  // Import CSV with strict RFC 4180 validation and overwrite confirmation
  $("#fileImport").on("change", function (e) {
    const file = e.target.files[0];
    if (!file) return;
    const currentData = getData() || [];

    const proceedImport = () => {
      const reader = new FileReader();
      reader.onload = function (event) {
        const fileText = event.target.result;
        try {
          const parsedData = parseCSV(fileText);
          if (parsedData.length === 0) {
            showAppToast("Imported CSV file contained no participant records. Existing roster kept intact.", true);
            return;
          }

          const data = parsedData.map((record, index) => ({
            id: Number(record.id) || (index + 1),
            idNumber: String(record.idNumber ?? "").trim(),
            name: String(record.name ?? "").trim(),
            isPresent: record.isPresent === "1" || String(record.isPresent).toLowerCase() === "true" || record.isPresent === true,
            isIncluded: record.isIncluded === "1" || String(record.isIncluded).toLowerCase() === "true" || record.isIncluded === true,
            timesSelected: Math.max(0, Math.floor(Number(record.timesSelected) || 0)),
            timesAnswered: Math.max(0, Math.floor(Number(record.timesAnswered) || 0)),
            timesCorrect: Math.max(0, Math.floor(Number(record.timesCorrect) || 0))
          }));

          saveData(data);
          renderTable(data);

          const { duplicateIds, blankNameRowIds } = validateRosterData(data);
          const warnings = [];
          if (duplicateIds.size > 0) warnings.push(`${duplicateIds.size} duplicate ID(s)`);
          if (blankNameRowIds.size > 0) warnings.push(`${blankNameRowIds.size} blank name(s)`);

          if (warnings.length > 0) {
            showAppToast(`Imported ${data.length} participants with warnings: ${warnings.join(" and ")} highlighted in red.`, true);
          } else {
            showAppToast(`Successfully imported ${data.length} participants.`);
          }
        } catch (errorMessage) {
          showAppToast(`Import rejected — ${errorMessage.message}`, true);
        }
      };
      reader.readAsText(file, "UTF-8");
      $("#fileImport").val("");
    };

    if (currentData.length > 0) {
      showAppConfirm(
        "Warning: Replace Current Roster?",
        `Importing this CSV file will replace all ${currentData.length} currently loaded participants. Do you wish to continue?`,
        proceedImport
      );
      $("#fileImport").val("");
    } else {
      proceedImport();
    }
  });

  // btnResetSelection: set isIncluded = isPresent for all rows
  $("#btnResetSelection").on("click", function () {
    const data = getData() || [];
    if (data.length === 0) {
      showAppToast("No participants loaded to reset.", true);
      return;
    }
    data.forEach(participant => { participant.isIncluded = !!participant.isPresent; });
    saveData(data);
    renderTable(data);
    showAppToast("Selection eligibility reset for all present students.");
  });

  // ==========================================
  // Procedural Web Audio Synthesis Module
  // Synthesizes mechanical clicks & fanfare chords via Web Audio API (Zero external audio files)
  // ==========================================
  const AUDIO_STORAGE_KEY = "class_spinner_audio_muted";
  let audioCtx = null;
  let isAudioMuted = false;
  try {
    isAudioMuted = localStorage.getItem(AUDIO_STORAGE_KEY) === "true";
  } catch (e) {
    isAudioMuted = false;
  }

  function getAudioContext() {
    if (!audioCtx) {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      if (AudioCtxClass) {
        audioCtx = new AudioCtxClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playTickSound() {
    if (isAudioMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(650, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.035);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.035);
    } catch (e) {
      console.warn("Procedural tick sound error:", e);
    }
  }

  function playFanfareSound() {
    if (isAudioMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const chordNotes = [523.25, 659.25, 783.99, 1046.50];
      const noteDelay = 0.10;
      const noteDuration = 0.32;
      const baseTime = ctx.currentTime;

      chordNotes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const startTime = baseTime + (idx * noteDelay);
        const duration = (idx === chordNotes.length - 1) ? 0.55 : noteDuration;

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.18, startTime + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration);
      });
    } catch (e) {
      console.warn("Procedural fanfare sound error:", e);
    }
  }

  function updateAudioToggleUI() {
    const $btn = $("#btnToggleAudio");
    const $icon = $("#iconAudio");
    const $text = $("#textAudio");
    if (!$btn.length) return;
    if (isAudioMuted) {
      $btn.removeClass("btn-outline-primary").addClass("btn-outline-secondary");
      $icon.removeClass("bi-volume-up-fill").addClass("bi-volume-mute-fill");
      $text.text("Muted");
      $btn.attr("title", "Audio is muted (click to enable)");
    } else {
      $btn.removeClass("btn-outline-secondary").addClass("btn-outline-primary");
      $icon.removeClass("bi-volume-mute-fill").addClass("bi-volume-up-fill");
      $text.text("Sound ON");
      $btn.attr("title", "Audio is enabled (click to mute)");
    }
  }

  $("#btnToggleAudio").on("click", function () {
    isAudioMuted = !isAudioMuted;
    try {
      localStorage.setItem(AUDIO_STORAGE_KEY, isAudioMuted ? "true" : "false");
    } catch (e) { /* ignore storage restrictions */ }
    updateAudioToggleUI();
    if (!isAudioMuted) {
      getAudioContext();
      playTickSound();
    }
    showAppToast(isAudioMuted ? "Audio feedback muted." : "Audio feedback enabled.");
  });

  // ==========================================
  // Unbiased Crypto PRNG & Cubic Decelerating Draw Logic
  // ==========================================
  function getSecureRandomIndex(poolSize) {
    if (poolSize <= 1) return 0;
    if (window.crypto && window.crypto.getRandomValues) {
      const maxUint32 = 0x100000000;
      const limit = maxUint32 - (maxUint32 % poolSize);
      const buf = new Uint32Array(1);
      let randVal;
      do {
        window.crypto.getRandomValues(buf);
        randVal = buf[0];
      } while (randVal >= limit);
      return randVal % poolSize;
    }
    return Math.floor(Math.random() * poolSize);
  }

  function clearActiveSpinTimers() {
    activeSpinTimers.forEach(timerId => clearTimeout(timerId));
    activeSpinTimers = [];
  }

  function formatDisplayName(candidate) {
    return (candidate && (candidate.name || candidate.idNumber)) || "Unnamed";
  }

  function triggerDraw() {
    if (isSpinning) return;

    const data = getData() || [];
    const eligibleCandidates = data.filter(participant => participant.isIncluded && participant.isPresent);
    if (eligibleCandidates.length === 0) {
      showAppToast("Eligible pool exhausted. Please reset inclusion.", true);
      updateDrawButtonState(data);
      return;
    }

    isSpinning = true;
    updateDrawButtonState(data);
    getAudioContext();

    const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spinDuration = prefersReducedMotion ? 120 : 2200;

    $("#slotResult").text("");
    $("#slot1, #slot2, #slot3").removeClass("slot-winner").css("opacity", "");
    const slotModal = bootstrap.Modal.getOrCreateInstance($("#modalSlot")[0]);
    slotModal.show();

    const slotElements = [$("#slot1"), $("#slot2"), $("#slot3")];
    const namePool = eligibleCandidates.map(formatDisplayName);

    clearActiveSpinTimers();

    // Cubic ease-out deceleration schedule (step interval expands cubically from 45 ms to 260 ms)
    if (!prefersReducedMotion) {
      const startTime = Date.now();
      const scheduleTick = () => {
        if (!isSpinning) return;
        const elapsed = Date.now() - startTime;
        if (elapsed >= spinDuration) return;

        const progress = Math.min(elapsed / spinDuration, 1);
        slotElements.forEach(element => {
          const randomName = namePool[Math.floor(Math.random() * namePool.length)];
          element.text(randomName);
        });
        playTickSound();

        const nextDelay = Math.round(45 + 215 * Math.pow(progress, 3));
        if (elapsed + nextDelay < spinDuration) {
          activeSpinTimers.push(setTimeout(scheduleTick, nextDelay));
        }
      };
      scheduleTick();
    }

    const revealTimer = setTimeout(() => {
      if (!isSpinning) return;
      clearActiveSpinTimers();

      const winnerIndex = getSecureRandomIndex(eligibleCandidates.length);
      const winnerParticipant = eligibleCandidates[winnerIndex];
      const len = eligibleCandidates.length;

      const topName = formatDisplayName(eligibleCandidates[(winnerIndex - 1 + len) % len]);
      const winnerName = formatDisplayName(winnerParticipant);
      const bottomName = formatDisplayName(eligibleCandidates[(winnerIndex + 1) % len]);

      $("#slot1").text(topName).removeClass("slot-winner").css("opacity", "0.5");
      $("#slot2").text(winnerName).addClass("slot-winner").css("opacity", "1");
      $("#slot3").text(bottomName).removeClass("slot-winner").css("opacity", "0.5");
      const idSuffix = winnerParticipant.idNumber ? ` (${winnerParticipant.idNumber})` : "";
      $("#slotResult").text(`Selected: ${winnerName}${idSuffix}`);

      playFanfareSound();

      const fullData = getData() || [];
      const selectedRow = fullData.find(record => record.id === winnerParticipant.id);
      if (selectedRow) {
        selectedRow.timesSelected = Number(selectedRow.timesSelected || 0) + 1;
        selectedRow.isIncluded = false;
        saveData(fullData);
        isSpinning = false;
        renderTable(fullData);

        const $selectedRow = $(`#participantTable tbody tr[data-id='${winnerParticipant.id}']`);
        if ($selectedRow.length) {
          $selectedRow[0].scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });
          $selectedRow.find("td").addClass("highlight-selected");
          setTimeout(() => $selectedRow.find("td").removeClass("highlight-selected"), prefersReducedMotion ? 1500 : 4000);
        }

        // Notify non-blockingly if this draw exhausted the current cycle pool
        const remainingEligible = fullData.filter(p => p.isPresent && p.isIncluded).length;
        if (remainingEligible === 0) {
          showAppToast("Eligible pool exhausted. Please reset inclusion.", true);
        }
      } else {
        isSpinning = false;
        updateDrawButtonState(fullData);
      }
    }, spinDuration);

    activeSpinTimers.push(revealTimer);
  }

  $("#btnStartDraw").on("click", function () {
    triggerDraw();
  });

  // Keyboard navigation support: Spacebar to trigger spin when not typing in an input or modal
  $(document).on("keydown", function (e) {
    const anyModalOpen = $(".modal.show").length > 0;
    if ((e.code === "Space" || e.key === " ") && !anyModalOpen && !$(e.target).is("input, textarea, select, button, label")) {
      e.preventDefault();
      triggerDraw();
    }
  });

  // Clean up spin timers & visual state whenever the slot modal closes (via Close button, backdrop, or Esc)
  $("#modalSlot").on("hidden.bs.modal", function () {
    if (isSpinning) {
      clearActiveSpinTimers();
      isSpinning = false;
      updateDrawButtonState(getData() || []);
    }
    $("#slot1,#slot2,#slot3,#slotResult").text("");
    $("#slot1, #slot2, #slot3").removeClass("slot-winner").css("opacity", "");
  });

  // Expose core deterministic helpers for automated testing
  window.ClassSpinnerCore = {
    REQUIRED_CSV_HEADERS,
    parseCSV,
    validateRosterData,
    getSecureRandomIndex
  };

  // Initial load
  updateAudioToggleUI();
  ensureData();
});
