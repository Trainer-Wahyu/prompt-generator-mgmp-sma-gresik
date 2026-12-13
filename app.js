/* =========================================================================
   STATE APLIKASI & REFERENSI DOM
   ========================================================================= */

const state = {
  generatorType: "simulasi",
  stage: "sma",
  gradeId: "sma10",
  subject: "fisika",
  mechanicId: "simulasi_mekanika",
  subOptionId: "alur_4_tahap",
  promptMode: "single",
  iterStep: 0,
  featureStates: {}
};

EXTRA_FEATURES.forEach((f) => {
  state.featureStates[f.id] = f.checked;
});

const HISTORY_KEY = "gp_edu_protected_history_v1";

const els = {
  generatorTypeGrid: document.getElementById("generatorTypeGrid"),
  customGenWrap: document.getElementById("customGenWrap"),
  customGenInput: document.getElementById("customGenInput"),

  stageGrid: document.getElementById("stageGrid"),
  customStageWrap: document.getElementById("customStageWrap"),
  customStageInput: document.getElementById("customStageInput"),

  gradePills: document.getElementById("gradePills"),
  customGradeWrap: document.getElementById("customGradeWrap"),
  customGradeInput: document.getElementById("customGradeInput"),
  levelBadge: document.getElementById("levelBadge"),

  subjectStageTag: document.getElementById("subjectStageTag"),
  subjectGrid: document.getElementById("subjectGrid"),
  customSubjectWrap: document.getElementById("customSubjectWrap"),
  customSubjectLabel: document.getElementById("customSubjectLabel"),
  customSubjectInput: document.getElementById("customSubjectInput"),

  topicInput: document.getElementById("topicInput"),
  objectiveInput: document.getElementById("objectiveInput"),

  step5Title: document.getElementById("step5Title"),
  mechanicSubLabel: document.getElementById("mechanicSubLabel"),
  mechanicGrid: document.getElementById("mechanicGrid"),
  customMechanicWrap: document.getElementById("customMechanicWrap"),
  customMechanicInput: document.getElementById("customMechanicInput"),

  detailLabel: document.getElementById("detailLabel"),
  mechanicDetail: document.getElementById("mechanicDetail"),

  subOptionLabel: document.getElementById("subOptionLabel"),
  subOptionGrid: document.getElementById("subOptionGrid"),
  customSubOptionWrap: document.getElementById("customSubOptionWrap"),
  customSubOptionInput: document.getElementById("customSubOptionInput"),

  misconceptionInput: document.getElementById("misconceptionInput"),
  featureToggles: document.getElementById("featureToggles"),
  customFeatureInput: document.getElementById("customFeatureInput"),

  activeChips: document.getElementById("activeChips"),
  precisionScoreText: document.getElementById("precisionScoreText"),
  precisionBarFill: document.getElementById("precisionBarFill"),
  precisionTip: document.getElementById("precisionTip"),
  iterTabs: document.getElementById("iterTabs"),
  promptOutput: document.getElementById("promptOutput"),
  charCount: document.getElementById("charCount"),

  btnCopyPrompt: document.getElementById("btnCopyPrompt"),
  btnSaveHistory: document.getElementById("btnSaveHistory"),
  btnDownloadTxt: document.getElementById("btnDownloadTxt"),
  btnLoadPreset: document.getElementById("btnLoadPreset"),
  btnLoadPresetInline: document.getElementById("btnLoadPresetInline"),
  btnResetForm: document.getElementById("btnResetForm"),
  btnClearHistory: document.getElementById("btnClearHistory"),
  historyList: document.getElementById("historyList"),
  toast: document.getElementById("toast")
};

/* =========================================================================
   HELPER GETTERS
   ========================================================================= */

function getDisplayGenTitle() {
  const gt = GENERATOR_TYPES[state.generatorType];
  if (gt.isManual) {
    return els.customGenInput.value.trim() || "Media Pembelajaran Interaktif Kustom";
  }
  return gt.title;
}

function getDisplayStageAndGrade() {
  const stageObj = STAGE_DATA[state.stage];
  const stageText = stageObj.isManual
    ? (els.customStageInput.value.trim() || "Jenjang Kustom")
    : stageObj.short;

  let gradeText = "";
  if (state.gradeId === "__manual__") {
    gradeText = els.customGradeInput.value.trim() || "Kelas/Tingkat Manual";
  } else {
    const found = stageObj.grades.find((g) => g.id === state.gradeId) || stageObj.grades[0];
    gradeText = found.label;
  }

  return `${stageText} — ${gradeText}`;
}

function getCurrentCognitiveProfile() {
  if (state.stage === "lainnya" || state.gradeId === "__manual__") {
    return COGNITIVE_PROFILES.umum_manual;
  }
  const stageObj = STAGE_DATA[state.stage];
  const found = stageObj.grades.find((g) => g.id === state.gradeId) || stageObj.grades[0];
  return COGNITIVE_PROFILES[found.profile] || COGNITIVE_PROFILES.umum_manual;
}

function getDisplaySubjectName() {
  if (state.subject === "__manual__") {
    return els.customSubjectInput.value.trim() || "Mata Pelajaran Manual";
  }
  const subj = SUBJECT_CATALOG[state.subject];
  if (subj.isCustomVocational) {
    const custom = els.customSubjectInput.value.trim();
    return custom ? `Kejuruan SMK — ${custom}` : "Kejuruan / Produktif SMK";
  }
  return subj.name;
}

function getAvailableMechanics() {
  if (state.generatorType === "game") {
    return GAME_MECHANICS;
  }
  const baseList = state.subject === "__manual__"
    ? [
        {
          id: "eksplorasi_visual",
          label: "Eksplorasi Visual & Hotspot Interaktif",
          desc: "Diagram/ilustrasi interaktif yang dapat diklik, digeser, atau diubah parameternya.",
          spec: "Bangun visualisasi interaktif berbasis SVG/Canvas dengan kontrol parameter dan titik informasi yang merespons tindakan siswa secara real-time."
        },
        {
          id: "klasifikasi_kartu",
          label: "Papan Sortir & Klasifikasi (Drag & Drop)",
          desc: "Mengelompokkan kartu konsep/kasus ke kategori yang tepat dengan umpan balik instan.",
          spec: "Bangun papan kategorisasi drag-and-drop kartu materi ke dalam kolom kategori yang sesuai lengkap dengan alasan umpan balik otomatis."
        }
      ]
    : SUBJECT_CATALOG[state.subject].interactivities;

  if (state.generatorType === "skenario") {
    return [
      ...baseList,
      {
        id: "dilema_universal",
        label: "Studi Kasus Dilema & Pengambilan Keputusan",
        desc: "Alur cerita bercabang dengan 3 pilihan tindakan dan analisis dampaknya.",
        spec: "Bangun simulasi studi kasus bercabang di mana siswa menghadapi situasi nyata dan memilih satu dari 3 tindakan pada tiap babak, lalu melihat dampak logis dan nilai karakternya."
      }
    ];
  }
  return baseList;
}

/* =========================================================================
   RENDER KOMPONEN ANTARMUKA
   ========================================================================= */

function renderGeneratorTypes() {
  els.generatorTypeGrid.innerHTML = "";
  Object.values(GENERATOR_TYPES).forEach((gt) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className =
      "gen-type-card" +
      (gt.isManual ? " is-manual" : "") +
      (gt.id === state.generatorType ? " active" : "");
    card.innerHTML = `
      <span class="gen-type-badge">${gt.badge}</span>
      <strong>${gt.title}</strong>
      <span>${gt.desc}</span>
    `;
    card.addEventListener("click", () => {
      state.generatorType = gt.id;
      const subKeys = Object.keys(gt.subOptions);
      if (state.subOptionId !== "__manual__") {
        state.subOptionId = subKeys[0];
      }
      renderGeneratorTypes();
      renderStep5Section();
      renderFeatureToggles();
      updateAll();
    });
    els.generatorTypeGrid.appendChild(card);
  });

  els.customGenWrap.classList.toggle("show", Boolean(GENERATOR_TYPES[state.generatorType].isManual));
}

function renderStages() {
  els.stageGrid.innerHTML = "";
  Object.entries(STAGE_DATA).forEach(([key, item]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className =
      "stage-btn" +
      (item.isManual ? " is-manual" : "") +
      (key === state.stage ? " active" : "");
    btn.innerHTML = `<strong>${item.short}</strong><span>${item.sub}</span>`;
    btn.addEventListener("click", () => {
      
