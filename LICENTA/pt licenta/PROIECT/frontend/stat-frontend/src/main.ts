import "./index.css";

const API_BASE = import.meta.env.VITE_API_BASE || "/api";

type Course = { id: number; code?: string | null; name: string; cycle?: string | null; language?: string | null };
type Grade = { id: number; code: string; name: string };
type Person = {
  id: number;
  fullName: string;
  gradeCode?: string | null;
  title?: string | null;
  appointmentCode?: string | null;
  tenureYears?: number | null;
  status?: string | null;
  contractType?: string | null;
  holder?: boolean | null;
  departed?: boolean | null;
  vacant?: boolean | null;
};
type Rule = { id: number; scope?: string | null; key: string; value?: string | null; note?: string | null };
type ConfigEntry = { id: number; entryKey: string; entryValue?: string | null };
type PositionLoadSetting = { id: number; tip: number; fizic: number; fizicPlecat: number; vacant: number };
type PositionDistributionSetting = {
  id: number; tip: number; fizic: number; fizicPlecat: number; transformat: number; vacant: number;
};
type Workload = {
  id: number; course?: Course | null; program?: string | null; faculty?: string | null; yearOfStudy?: number | null;
  series?: string | null; groups?: number | null; subgroups?: number | null; students?: number | null; sem?: number | null;
  hrsCWeek?: number | null; hrsSWeek?: number | null; hrsLWeek?: number | null; hrsPWeek?: number | null;
  coeffC?: number | null; coeffS?: number | null; coeffL?: number | null; coeffP?: number | null;
  coeffLanguage?: number | null; coeffExtra?: number | null; examType?: string | null;
  totalHours?: number | null;
};
type WorkloadSummary = {
  id: number; courseCode?: string | null; courseName?: string | null; faculty?: string | null; language?: string | null;
  sem: number; groups?: number | null; subgroups?: number | null; weeklyConvC: number; weeklyConvS: number;
  weeklyConvL: number; weeklyConvP: number; weeklyConvTotal: number; semConvTotal: number;
};
type ImportResult = { importedCount: number; duplicateCount: number; duplicateSamples: string[] };
type StatImportResult = { importedAllocations: number; createdPositions: number; skippedRows: number; skippedSamples: string[] };
type WorkloadDraftRow = {
  id: string;
  courseId: number;
  courseCode: string;
  courseName: string;
  language: string;
  faculty: string;
  program: string;
  yearOfStudy: string;
  series: string;
  sem: string;
  students: string;
  groups: string;
  subgroups: string;
  hrsCWeek: string;
  hrsSWeek: string;
  hrsLWeek: string;
  hrsPWeek: string;
  coeffC: string;
  coeffS: string;
  coeffL: string;
  coeffP: string;
  coeffLanguage: string;
  coeffExtra: string;
  examType: string;
  totalHours: string;
};
type ValidationIssue = { severity: string; workloadId: number; courseCode?: string | null; message: string };
type Allocation = {
  id: number;
  sortIndex?: number | null;
  activityType?: string | null;
  weeklyConv?: number | null;
  sem?: number | null;
  position?: { id: number } | null;
  workload?: Workload | null;
};
type Position = {
  id: number; year?: number | null; term?: number | null; type?: string | null; status?: string | null;
  gradeCode?: string | null; contractType?: string | null; tenureYears?: number | null; faculty?: string | null;
  personId?: number | null; personName?: string | null; sortIndex?: number | null; weeklyLoad?: number | null;
  generatedByOptimizer?: boolean | null;
};
type OptimizeResult = {
  allocations: number;
  positionsUsed: number;
  algorithm?: string;
  status?: string;
  createdAutoAllocations?: number;
  createdVacantPositions?: number;
  preservedManualAllocations?: number;
  splitPenalty?: number;
  visitedNodes?: number;
};
type CourseDraft = { name: string; code: string; cycle: string; language: string };
type GradeDraft = { code: string; name: string };
type PersonDraft = {
  fullName: string;
  gradeCode: string;
  title: string;
  tenureYears: string;
  contractType: string;
  holder: boolean;
  departed: boolean;
  vacant: boolean;
};
type AppState = {
  courses: Course[]; grades: Grade[]; people: Person[]; rules: Rule[]; workloads: Workload[];
  configEntries: ConfigEntry[]; positionLoadSettings: PositionLoadSetting[]; positionDistributionSettings: PositionDistributionSetting[];
  workloadSummary: WorkloadSummary[]; validations: ValidationIssue[]; positions: Position[]; allocations: Allocation[];
};

const state: AppState = {
  courses: [], grades: [], people: [], rules: [], workloads: [],
  configEntries: [], positionLoadSettings: [], positionDistributionSettings: [],
  workloadSummary: [], validations: [], positions: [], allocations: [],
};

const WORKLOAD_CSV_HEADERS = [
  "course_code",
  "course_name",
  "faculty",
  "program",
  "year_of_study",
  "series",
  "sem",
  "students",
  "groups",
  "subgroups",
  "hrs_c_week",
  "hrs_s_week",
  "hrs_l_week",
  "hrs_p_week",
  "coeff_c",
  "coeff_s",
  "coeff_l",
  "coeff_p",
  "coeff_language",
  "coeff_extra",
  "exam_type",
  "total_hours",
  "language",
] as const;

let selectedPositionId: number | null = null;
let selectedWorkloadId: number | null = null;
let selectedPersonId: number | null = null;
let appliedWorkloadCodeFilter = "";
let appliedWorkloadNameFilter = "";
let appliedWorkloadFacultyFilter = "";
let appliedWorkloadProgramFilter = "";
let appliedWorkloadSeriesFilter = "";
let appliedWorkloadYearFilter = "";
let appliedWorkloadSemFilter = "";
let courseSearchQuery = "";
let courseShowAdvanced = false;
let courseDraft: CourseDraft | null = null;
let gradeDraft: GradeDraft | null = null;
let personSearchQuery = "";
let personDraftMode = false;
let personEditor: PersonDraft = emptyPersonDraft();
let workloadDraftRows: WorkloadDraftRow[] = [];
let editingWorkloadDraftId: string | null = null;
let editingExistingWorkloadId: number | null = null;
let noteDraftStatusMessage = "";
let optimizeRunning = false;
let optimizeLastResult: OptimizeResult | null = null;
let optimizeLastMessage = "";
let optimizeLastError = "";
let statPositionSearchQuery = "";
let selectedStatActivityType: "C" | "S" | "L" | "P" = "C";
let statWorkspaceMode: "post" | "workload" = "post";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("Root #app missing");

const THEME_STORAGE_KEY = "stat-functii-theme";
type ThemeMode = "light" | "dark";

function storedTheme(): ThemeMode {
  return localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
}

function applyTheme(theme: ThemeMode) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  const toggle = document.getElementById("themeToggleBtn");
  if (toggle) {
    toggle.textContent = theme === "dark" ? "Light mode" : "Dark mode";
  }
}

applyTheme(storedTheme());

app.innerHTML = `
  <main class="shell">
    <header class="masthead">
      <div class="masthead-copy">
        <p class="kicker">Stat de functii</p>
        <h1>Aplicatie pentru realizarea statului de functii pentru departamente universitare</h1>
      </div>
      <aside class="status-card">
        <div class="status-line">
          <span class="status-label">Backend</span>
          <span id="backendStatus" class="status-badge is-idle">necunoscut</span>
        </div>
        <div class="metric-grid">
          <div class="metric-box"><strong id="metricCourses">0</strong><span>Discipline</span></div>
          <div class="metric-box"><strong id="metricPeople">0</strong><span>Persoane</span></div>
          <div class="metric-box"><strong id="metricWorkloads">0</strong><span>Workload-uri</span></div>
          <div class="metric-box"><strong id="metricIssues">0</strong><span>Validari</span></div>
        </div>
      </aside>
    </header>

    <nav class="module-nav">
      <button class="module-tab is-active" data-view="discipline">Discipline</button>
      <button class="module-tab" data-view="grade">Grade</button>
      <button class="module-tab" data-view="personal">Personal didactic</button>
      <button class="module-tab" data-view="setari">Statistici posturi</button>
      <button class="module-tab" data-view="nota">Nota de sarcini</button>
      <button class="module-tab" data-view="stat">Stat de functii</button>
      <button class="module-tab" data-view="raport">Generare / incarcare stat</button>
      <button id="themeToggleBtn" class="module-tab theme-toggle" type="button">Dark mode</button>
    </nav>

    <section class="view-grid">
      <section id="view-discipline" class="view-panel is-active">
        <div class="section-head"><div><p class="section-tag">Discipline</p><h2>Nomenclator discipline</h2></div></div>
        <article id="disciplinePanel" class="panel discipline-panel">
          <div class="discipline-toolbar">
            <div>
              <h3>Lista discipline</h3>
            </div>
            <div class="panel-actions discipline-tools">
              <label class="discipline-search">
                <span>Cauta in tabel</span>
                <input id="courseSearch" placeholder="Disciplina sau cod" />
              </label>
              <button id="courseAddRowBtn" class="btn btn-primary">Adauga disciplina</button>
              <button id="courseToggleAdvancedBtn" class="btn btn-ghost">Campuri avansate</button>
            </div>
          </div>
          <div class="discipline-meta">
            <span id="courseGridMeta" class="inline-note"></span>
            <span id="courseFormMsg" class="inline-note"></span>
          </div>
          <div class="table-wrap tall discipline-table-wrap">
            <table class="data-table discipline-table">
              <thead>
                <tr>
                  <th class="discipline-index-col">Nr. crt.</th>
                  <th class="discipline-name-col">Disciplina</th>
                  <th class="discipline-code-col">Cod</th>
                  <th class="discipline-advanced-col">Limba</th>
                  <th class="discipline-advanced-col">Facultati</th>
                  <th class="discipline-advanced-col">Ani</th>
                  <th class="discipline-advanced-col">Serii</th>
                  <th class="discipline-actions-col">Actiuni</th>
                </tr>
              </thead>
              <tbody id="coursesTableBody"></tbody>
            </table>
          </div>
        </article>
      </section>

      <section id="view-grade" class="view-panel">
        <div class="section-head"><div><p class="section-tag">Grade</p><h2>Grade didactice si setari incarcare</h2></div></div>
        <article id="gradePanel" class="panel grade-panel">
          <div class="discipline-toolbar">
            <div>
              <h3>Lista grade</h3>
            </div>
            <div class="panel-actions">
              <button id="gradeAddRowBtn" class="btn btn-primary">Adauga grad</button>
            </div>
          </div>
          <div class="discipline-meta">
            <span id="gradeGridMeta" class="inline-note"></span>
            <span id="gradeFormMsg" class="inline-note"></span>
          </div>
          <div class="table-wrap grade-table-wrap">
            <table class="data-table grade-table">
              <thead>
                <tr>
                  <th class="grade-tip-col">Tip</th>
                  <th class="grade-code-col">Grad</th>
                  <th class="grade-name-col">Descriere</th>
                  <th class="grade-actions-col">Actiuni</th>
                </tr>
              </thead>
              <tbody id="gradesTableBody"></tbody>
            </table>
          </div>
        </article>
        <article class="panel grade-load-settings-panel">
          <div class="discipline-toolbar">
            <div>
              <h3>Setari incarcare</h3>
              <p class="supporting">
                Aici setezi numarul limita de ore pentru fiecare categorie folosita in stat:
                Prof., Conf., S.l. ocupat/vacant si Asist. DN/DD/vacant.
              </p>
            </div>
            <div class="panel-actions">
              <button id="settingsUpdateBtn" class="btn btn-primary">Salveaza setarile</button>
            </div>
          </div>
          <div class="panel-grid two-col">
            <article class="settings-legacy-column">
              <h3>Ore recomandate</h3>
              <div class="table-wrap">
                <table class="data-table settings-summary-table">
                  <thead><tr><th>Tip post</th><th>Ore recomandate</th></tr></thead>
                  <tbody id="settingsSummaryBody"></tbody>
                </table>
              </div>
            </article>
            <article class="settings-legacy-column">
              <h3>Editare limite</h3>
              <div class="table-wrap settings-table-wrap">
                <table class="data-table settings-table">
                  <thead><tr><th>Categorie</th><th>Limita ore</th></tr></thead>
                  <tbody id="positionLoadsTableBody"></tbody>
                </table>
              </div>
            </article>
          </div>
        </article>
      </section>

      <section id="view-personal" class="view-panel">
        <div class="section-head">
          <div><p class="section-tag">Personal</p><h2>Personal didactic</h2></div>
          <span id="personFormMsg" class="inline-note"></span>
        </div>
        <div class="panel-grid personal-layout">
          <article class="panel personal-list-panel">
            <div class="discipline-toolbar">
              <div>
                <h3>Lista personal</h3>
              </div>
            </div>
            <div class="discipline-meta personal-list-meta">
              <label class="discipline-search">
                <span>Caută după nume</span>
                <input id="personSearch" placeholder="Cauta dupa nume, grad sau statut" />
              </label>
              <span id="personListMeta" class="inline-note"></span>
              <div class="personal-list-actions">
                <button id="exportPeopleBtn" class="btn btn-ghost">Exporta lista</button>
                <button id="importPeopleBtn" class="btn btn-ghost">Importa lista</button>
                <button id="downloadPeopleTemplateBtn" class="btn btn-ghost">Template CSV</button>
                <input id="importPeopleCsvInput" type="file" accept=".csv" hidden />
                <button id="personTenureMinusBtn" class="btn btn-ghost">-1 an vechime</button>
                <button id="personTenurePlusBtn" class="btn btn-ghost">+1 an vechime</button>
              </div>
            </div>
            <div class="table-wrap tall personal-list-wrap">
              <table class="data-table personal-list-table">
                <thead><tr><th>ID</th><th>Nume</th><th>Grad</th><th>Contract</th><th>Statut</th></tr></thead>
                <tbody id="peopleListBody"></tbody>
              </table>
            </div>
          </article>
          <article class="panel personal-detail-panel">
            <div class="discipline-toolbar">
              <div>
                <h3>Fișa persoanei selectate</h3>
                <p class="supporting">Gradul se alege din nomenclator, iar statutul este dedus din bife.</p>
              </div>
              <div class="panel-actions personal-nav-actions">
                <button id="personFirstBtn" class="btn btn-ghost">Prima</button>
                <button id="personPrevBtn" class="btn btn-ghost">Anterioara</button>
                <button id="personNextBtn" class="btn btn-ghost">Urmatoarea</button>
                <button id="personLastBtn" class="btn btn-ghost">Ultima</button>
                <button id="personNewBtn" class="btn btn-secondary">Nou</button>
                <button id="personDeleteBtn" class="btn btn-danger">Sterge</button>
                <button id="personSaveBtn" class="btn btn-primary">Salveaza</button>
                <button id="personCancelBtn" class="btn btn-ghost">Renunta</button>
              </div>
            </div>
            <div class="discipline-meta">
              <span id="personSelectionMeta" class="inline-note"></span>
              <span id="personDerivedStatus" class="status-badge is-idle">ASOCIAT</span>
            </div>
            <div class="field-grid personal-form-grid">
              <label class="personal-name-field"><span>Nume</span><input id="personName" placeholder="Popescu Ion" /></label>
              <label><span>Grad</span><select id="personGrade"></select></label>
              <label><span>Titlu</span><input id="personTitle" placeholder="dr. ing." /></label>
              <label><span>Vechime</span><input id="personTenure" type="number" min="0" /></label>
              <label><span>Durata contract</span><select id="personContract"><option value="DN">DN</option><option value="DD">DD</option></select></label>
            </div>
            <div class="check-grid personal-check-grid">
              <label class="check-item"><input id="personHolder" type="checkbox" />Titular</label>
              <label class="check-item"><input id="personDeparted" type="checkbox" />Plecat</label>
              <label class="check-item"><input id="personVacant" type="checkbox" />Vacant</label>
            </div>
          </article>
        </div>
      </section>

      <section id="view-setari" class="view-panel">
        <div class="section-head">
          <div><p class="section-tag">Statistici posturi</p><h2>Statistici posturi</h2></div>
          <span id="settingsMsg" class="inline-note"></span>
        </div>
        <div class="panel-grid">
          <article class="panel settings-primary-panel">
            <div class="discipline-toolbar settings-toolbar">
              <div>
              <h3>Statistici posturi ocupate si vacante</h3>
                <p class="supporting">
                  Aici vezi distributia curenta a posturilor pe grade: ocupate fizic, fizic plecate si vacante.
                  Setarile de incarcare se editeaza din tabul Grade.
                </p>
              </div>
              <div id="settingsTipLegend" class="settings-tip-legend"></div>
            </div>
            <div class="settings-legacy-grid">
              <article class="settings-legacy-column">
                <h3>Statistici</h3>
                <div class="table-wrap settings-table-wrap">
                  <table class="data-table settings-table">
                  <thead><tr><th>Tip</th><th>Fizic total</th><th>DN</th><th>DD</th><th>Fizic plecat</th><th>Vacant</th></tr></thead>
                    <tbody id="positionDistributionsTableBody"></tbody>
                  </table>
                </div>
              </article>
            </div>
            <div class="panel-actions settings-footer-actions">
              <button id="settingsViewGradesBtn" class="btn btn-secondary">Vezi grade</button>
              <button id="settingsReloadBtn" class="btn btn-ghost">Reincarca</button>
            </div>
          </article>

        </div>
      </section>

      <section id="view-nota" class="view-panel">
        <div class="section-head"><div><p class="section-tag">Nota de sarcini</p><h2>Import standard si constructor ghidat</h2></div></div>
        <div class="panel-grid two-col note-entry-grid">
          <article class="panel note-import-panel">
            <h3>Importa nota standard</h3>
            <p class="supporting">
              Importul accepta doar template-ul oficial al aplicatiei. Daca fisierul primit nu respecta
              exact structura, il descarci, il reconstruiesti in editorul de mai jos si apoi il exporti
              in formatul standard.
            </p>
            <div class="panel-actions">
              <button id="downloadWorkloadTemplateBtn" class="btn btn-secondary">Descarca template CSV</button>
              <label class="btn btn-primary"><input type="file" id="fileInput" accept=".csv" hidden />Importa CSV standard</label>
              <button id="exportExistingWorkloadsBtn" class="btn btn-secondary">Exporta CSV standard</button>
            </div>
            <span id="uploadMsg" class="inline-note"></span>
          </article>
          <article class="panel note-course-panel">
            <h3>Materie noua in nomenclator</h3>
            <p class="supporting">
              Daca disciplina lipseste din nomenclator, o creezi mai intai aici. Apoi o folosesti in constructorul de nota.
            </p>
            <div class="field-grid">
              <label><span>Cod</span><input id="manualCourseCode" placeholder="TSA" /></label>
              <label><span>Denumire</span><input id="manualCourseName" placeholder="Teoria sistemelor automate" /></label>
              <label><span>Ciclu</span><input id="manualCourseCycle" placeholder="L / M" /></label>
              <label><span>Limba</span><input id="manualCourseLang" placeholder="RO / EN / LS" /></label>
            </div>
            <div class="panel-actions">
              <button id="manualCourseCreateBtn" class="btn btn-secondary">Adauga materia in nomenclator</button>
              <span id="manualCourseMsg" class="inline-note"></span>
            </div>
          </article>
        </div>

        <article class="panel note-builder-panel">
          <div class="discipline-toolbar">
            <div>
              <h3>Constructor nota de sarcini</h3>
              <p class="supporting">
                Completezi o linie din nota de sarcini, verifici calculul si o salvezi direct in workload.
              </p>
            </div>
            <div class="panel-actions">
              <button id="noteDraftAddBtn" class="btn btn-primary">Adauga in workload</button>
              <button id="workloadCreateBtn" class="btn btn-secondary" hidden>Salveaza direct in baza</button>
              <button id="noteBuilderResetBtn" class="btn btn-ghost">Reseteaza formularul</button>
            </div>
          </div>
          <span id="workloadFormMsg" class="inline-note"></span>
          <div class="field-grid wide">
            <label><span>Disciplina</span><select id="workloadCourseSelect"></select></label>
            <label><span>Facultatea</span><input id="workloadFaculty" placeholder="Aut." /></label>
            <label><span>An studiu</span><input id="workloadYear" type="number" /></label>
            <label><span>Seria</span><input id="workloadSeries" placeholder="AA" /></label>
            <label><span>Semestru</span><input id="workloadSem" type="number" /></label>
            <label><span>Studenti</span><input id="workloadStudents" type="number" /></label>
            <label><span>Grupe</span><input id="workloadGroups" type="number" /></label>
            <label><span>Subgrupe</span><input id="workloadSubgroups" type="number" /></label>
            <label><span>Ore curs</span><input id="workloadHrsC" type="number" step="0.1" /></label>
            <label><span>Ore seminar</span><input id="workloadHrsS" type="number" step="0.1" /></label>
            <label><span>Ore laborator</span><input id="workloadHrsL" type="number" step="0.1" /></label>
            <label><span>Ore proiect</span><input id="workloadHrsP" type="number" step="0.1" /></label>
            <label><span>Coef curs</span><input id="workloadCoeffC" type="number" step="0.1" value="2" /></label>
            <label><span>Coef seminar</span><input id="workloadCoeffS" type="number" step="0.1" value="1" /></label>
            <label><span>Coef laborator</span><input id="workloadCoeffL" type="number" step="0.1" value="1" /></label>
            <label><span>Coef proiect</span><input id="workloadCoeffP" type="number" step="0.1" value="1" /></label>
            <label><span>Coef limba straina</span><input id="workloadCoeffLanguage" type="number" step="0.1" value="1" /></label>
            <label><span>Coef suplimentar</span><input id="workloadCoeffExtra" type="number" step="0.1" value="1" /></label>
            <label><span>Tip evaluare</span><input id="workloadExamType" placeholder="E / C / V" /></label>
            <label class="note-total-field">
              <span>Total ore standard</span>
              <div class="note-total-inline">
                <input id="workloadFormulaTotal" readonly />
                <button id="previewBtn" class="btn btn-secondary" type="button">Calculeaza preview</button>
              </div>
            </label>
          </div>
          <details class="note-advanced-fields">
            <summary>Campuri verificare</summary>
            <div class="field-grid wide note-advanced-grid">
              <label><span>Program studii (optional)</span><input id="workloadProgram" placeholder="CTI / IS / Master AI" /></label>
            </div>
            <div id="previewBox" class="preview-box"></div>
          </details>
        </article>

        <article class="panel note-draft-panel" hidden>
          <div class="discipline-toolbar">
            <div>
              <h3>Nota standard in lucru</h3>
              <p class="supporting">
                Nota standard in lucru este un draft temporar: strangi liniile, le verifici, apoi le exporti ca CSV standard
                sau le importi in baza. Dupa import, liniile ajung in workload-uri existente.
              </p>
            </div>
            <div class="panel-actions">
              <button id="exportWorkloadDraftBtn" class="btn btn-secondary">Exporta nota in lucru</button>
              <button id="saveWorkloadDraftBtn" class="btn btn-primary">Importa nota in baza</button>
              <button id="clearWorkloadDraftBtn" class="btn btn-ghost">Goleste nota</button>
            </div>
          </div>
          <span id="noteDraftMsg" class="inline-note"></span>
          <div class="table-wrap tall">
            <table class="data-table note-draft-table">
              <thead><tr><th>Nr.</th><th>Cod</th><th>Disciplina</th><th>Fac.</th><th>Program</th><th>An</th><th>Seria</th><th>Sem</th><th>Grupe</th><th>Subgr.</th><th>Total ore</th><th>Actiuni</th></tr></thead>
              <tbody id="workloadDraftTableBody"></tbody>
            </table>
          </div>
        </article>

        <article class="panel">
          <div class="discipline-toolbar">
            <div>
              <h3>Workload-uri existente</h3>
              <p class="supporting">
                Workload-urile existente sunt liniile deja salvate in baza si folosite de statul de functii.
                De aici le poti edita, exporta in template standard, sterge sau trimite direct catre alocare.
              </p>
            </div>
            <div class="panel-actions">
              <button id="clearExistingWorkloadsBtn" class="btn btn-danger">Goleste workload</button>
            </div>
          </div>
          <span id="existingWorkloadsMsg" class="inline-note"></span>
          <div class="panel-actions note-workload-filters">
            <label><span>Filtru cod</span><input id="workloadSearchCode" placeholder="TSA / TS1" /></label>
            <label><span>Filtru nume</span><input id="workloadSearchName" placeholder="teoria sistemelor" /></label>
            <label><span>Facultate</span><input id="workloadSearchFaculty" placeholder="Aut." /></label>
            <label><span>Program</span><input id="workloadSearchProgram" placeholder="CTI / IS" /></label>
            <label><span>Serie</span><input id="workloadSearchSeries" placeholder="A / B" /></label>
            <label><span>An</span><input id="workloadSearchYear" inputmode="numeric" placeholder="3" /></label>
            <label><span>Semestru</span><input id="workloadSearchSem" inputmode="numeric" placeholder="1" /></label>
            <button id="searchWorkloadsBtn" class="btn btn-secondary">Cauta</button>
            <button id="clearWorkloadFiltersBtn" class="btn btn-ghost">Reseteaza filtrele</button>
          </div>
          <div class="table-wrap tall">
            <table class="data-table">
              <thead><tr><th>ID</th><th>Cod</th><th>Disciplina</th><th>Fac.</th><th>Program</th><th>An</th><th>Seria</th><th>Sem</th><th>Grupe</th><th>Subgr.</th><th>Total ore</th><th>Total conv./sapt.</th><th>Actiuni</th></tr></thead>
              <tbody id="workloadsTableBody"></tbody>
            </table>
          </div>
        </article>
      </section>

      <section id="view-optimizare" class="view-panel">
        <div class="section-head"><div><p class="section-tag">Optimizare</p><h2>Modelul vechi si rularea automata</h2></div></div>
        <div class="panel-grid optimize-layout">
          <article class="panel optimize-model-panel">
            <div class="discipline-toolbar">
              <div>
                <h3>Modelul de optimizare din aplicatia veche</h3>
                <p class="supporting">
                  Aici vezi functia criteriu, restrictiile si variabilele mostenite din configuratia veche.
                  Le afisam explicit, dar rularea efectiva foloseste motorul nou de alocare.
                </p>
              </div>
            </div>
            <div class="optimize-formula-card">
              <span class="optimize-formula-label">F(x)</span>
              <code id="optimizeFormula" class="optimize-formula-code">-</code>
            </div>
            <div id="optimizeParams" class="optimize-param-grid"></div>
            <div class="panel-grid two-col optimize-model-grid">
              <article class="panel optimize-subpanel">
                <h4>Restrictii</h4>
                <div class="table-wrap optimize-table-wrap">
                  <table class="data-table optimize-table">
                    <thead><tr><th>G[k]</th><th>x[k]</th><th>H[k]</th></tr></thead>
                    <tbody id="optimizeConstraintsBody"></tbody>
                  </table>
                </div>
              </article>
              <article class="panel optimize-subpanel">
                <h4>Variabile implicite</h4>
                <div class="table-wrap optimize-table-wrap">
                  <table class="data-table optimize-table">
                    <thead><tr><th>Var.</th><th>Formula</th></tr></thead>
                    <tbody id="optimizeImplicitBody"></tbody>
                  </table>
                </div>
              </article>
            </div>
          </article>

          <article class="panel accent-panel optimize-run-panel">
            <h3>Executie si rezultat</h3>
            <p class="supporting">
              Motorul nou ia workload-urile existente si le imparte pe posturile disponibile tinand cont de
              grade, vacante si capacele din setari.
            </p>
            <div id="optimizeRunStats" class="optimize-stat-grid"></div>
            <div class="panel-actions">
              <button id="optimizeBtn" class="btn btn-primary">Ruleaza optimizarea branch-and-bound</button>
              <button id="optimizeGreedyBtn" class="btn btn-primary">Ruleaza optimizarea cu greedy</button>
            </div>
            <div id="optimizeBox" class="preview-box"></div>
            <div class="panel-grid two-col optimize-solution-grid">
              <article class="panel optimize-subpanel">
                <h4>Complex initial</h4>
                <div class="table-wrap optimize-table-wrap">
                  <table class="data-table optimize-table">
                    <thead><tr><th>Var.</th><th>Valoare</th></tr></thead>
                    <tbody id="optimizeInitialBody"></tbody>
                  </table>
                </div>
              </article>
              <article class="panel optimize-subpanel">
                <h4>Solutie curenta</h4>
                <div class="table-wrap optimize-table-wrap">
                  <table class="data-table optimize-table">
                    <thead><tr><th>Var.</th><th>Posturi folosite</th></tr></thead>
                    <tbody id="optimizeSolutionBody"></tbody>
                  </table>
                </div>
              </article>
            </div>
          </article>

          <article class="panel optimize-validation-panel">
            <h3>Validari</h3>
            <div id="validationList" class="issue-list"></div>
          </article>

          <details class="panel settings-advanced-panel optimize-advanced-panel">
            <summary>Parametri avansati</summary>
            <p class="supporting">
              Configuratia mostenita din aplicatia veche ramane disponibila aici pentru verificare si ajustari fine.
            </p>
            <div class="settings-advanced-grid">
              <article class="panel settings-subpanel">
                <h3>Config aplicatie veche</h3>
                <div class="table-wrap tall">
                  <table class="data-table">
                    <thead><tr><th>ID</th><th>Cheie</th><th>Valoare</th><th>Actiuni</th></tr></thead>
                    <tbody id="configTableBody"></tbody>
                  </table>
                </div>
              </article>
              <article class="panel settings-subpanel">
                <h3>Reguli configurabile</h3>
                <div class="table-wrap tall">
                  <table class="data-table">
                    <thead><tr><th>ID</th><th>Scope</th><th>Cheie</th><th>Valoare</th><th>Nota</th><th>Actiuni</th></tr></thead>
                    <tbody id="rulesTableBody"></tbody>
                  </table>
                </div>
              </article>
            </div>
          </details>
        </div>
      </section>

      <section id="view-stat" class="view-panel">
        <div class="section-head"><div><p class="section-tag">Stat de functii</p><h2>Posturi, nota selectata si alocare ore</h2></div></div>
        <div class="stat-layout">
          <aside class="panel stat-sidebar">
            <div class="discipline-toolbar">
              <div>
                <h3>Personal / posturi</h3>
              </div>
            </div>
            <div class="discipline-meta">
              <label class="discipline-search">
                <span>Cauta post sau persoana</span>
                <input id="statPositionSearch" placeholder="Cauta dupa post, grad sau statut" />
              </label>
            </div>
            <div class="table-wrap tall stat-person-list-wrap">
              <table class="data-table stat-person-table">
                <thead><tr><th>#</th><th>Personal</th><th>Grad</th></tr></thead>
                <tbody id="positionsTableBody"></tbody>
              </table>
            </div>
            <div id="positionDetailsBox" class="stat-details-box"></div>
            <div class="panel-actions stat-sidebar-actions">
              <button id="statPositionUpBtn" class="btn btn-ghost">Sus</button>
              <button id="statPositionDownBtn" class="btn btn-ghost">Jos</button>
              <button id="savePositionOrderBtn" class="btn btn-secondary">Salveaza ordinea</button>
            </div>
            <span id="positionOrderMsg" class="inline-note"></span>
            <div class="stat-vacant-box">
              <label>
                <span>Adauga post vacant</span>
                <select id="vacantPositionGrade">
                  <option value="Prof.">Prof.</option>
                  <option value="Conf.">Conf.</option>
                  <option value="S.l.">S.l.</option>
                  <option value="Asist.">Asist.</option>
                </select>
              </label>
              <button id="vacantPositionCreateBtn" class="btn btn-secondary">Adauga post vacant la final</button>
              <span id="positionFormMsg" class="inline-note"></span>
            </div>
            <details class="panel stat-advanced-panel" hidden>
              <summary>Operatii avansate pe posturi</summary>
              <p class="supporting">
                Aici raman optiunile tehnice de administrare generala a posturilor. Fluxul principal se face din lista si din panourile din centru/dreapta.
              </p>
              <div class="field-grid">
                <label><span>Persoana</span><select id="positionPersonSelect"></select></label>
                <label><span>An</span><input id="positionYear" type="number" value="2025" /></label>
                <label><span>Term</span><input id="positionTerm" type="number" value="0" /></label>
                <label><span>Tip</span><input id="positionType" placeholder="FIZIC / VACANT" /></label>
                <label><span>Status</span><input id="positionStatus" placeholder="OCUPAT / VACANT" /></label>
                <label><span>Grad</span><input id="positionGrade" placeholder="Prof. / Conf. / S.l. / Asist." /></label>
                <label><span>Contract</span><input id="positionContract" placeholder="DN / DD" /></label>
                <label><span>Vechime</span><input id="positionTenure" type="number" /></label>
                <label><span>Facultate</span><input id="positionFaculty" placeholder="Automatica" /></label>
              </div>
              <div class="panel-actions">
                <button id="positionCreateBtn" class="btn btn-primary">Salveaza post</button>
              </div>
            </details>
          </aside>

          <section class="panel stat-workspace-panel">
            <div class="panel-actions stat-top-actions">
              <button id="statOptimizeBtn" class="btn btn-primary">Optimizare branch-and-bound</button>
              <button id="statOptimizeGreedyBtn" class="btn btn-primary">Optimizare greedy</button>
            </div>
            <div class="stat-workspace-header">
              <div>
                <h3 id="statSelectedName">Alege un post</h3>
              </div>
            </div>

            <div class="stat-summary-grid">
              <div class="stat-summary-card"><span>Grad</span><strong id="statSelectedGrade">-</strong></div>
              <div class="stat-summary-card"><span>Incarcare post</span><strong id="statSelectedLoad">0</strong></div>
              <div class="stat-summary-card"><span>Incarcare post max</span><strong id="statSelectedCap">0</strong></div>
              <div class="stat-summary-card"><span>Total ore nota</span><strong id="statTotalWorkloadHours">0</strong></div>
              <div class="stat-summary-card"><span>Ore alocate</span><strong id="statAllocatedWorkloadHours">0</strong></div>
              <div class="stat-summary-card"><span>Total ore standard</span><strong id="statTotalStandardHours">0</strong></div>
            </div>
            <div class="stat-optimize-row">
              <button id="saveWorkloadAllocationOrderBtn" class="btn btn-secondary">Salveaza ordinea pe materie</button>
              <button id="statClearPositionBtn" class="btn btn-secondary">Goleste postul</button>
              <button id="statDeletePositionBtn" class="btn btn-danger">Sterge postul selectat</button>
            </div>

            <div class="stat-mode-switch">
              <button id="statModePostBtn" class="btn btn-primary" type="button">Stat post selectat</button>
              <button id="statModeWorkloadBtn" class="btn btn-ghost" type="button">Situatia disciplinei</button>
            </div>

            <section id="statPostSection" class="stat-section-panel">
              <div class="stat-section-head">
                <div>
                  <h4>Stat post selectat</h4>
                  <p id="allocationMeta" class="supporting"></p>
                </div>
                <div class="panel-actions">
                  <button id="saveAllocationOrderBtn" class="btn btn-secondary" hidden>Salveaza ordinea alocarilor</button>
                  <span id="allocationMsg" class="inline-note"></span>
                </div>
              </div>

              <div class="table-wrap tall stat-allocations-wrap">
                <table class="data-table stat-allocations-table">
                  <thead>
                    <tr>
                      <th>Tip</th>
                      <th>Disciplina</th>
                      <th>An / Serie</th>
                      <th>Grupe</th>
                      <th>Semigrupe</th>
                      <th>Nr. ore</th>
                      <th>Media</th>
                      <th>Ordine</th>
                      <th>Actiuni</th>
                    </tr>
                  </thead>
                  <tbody id="allocationsTableBody"></tbody>
                </table>
              </div>
            </section>

            <section id="statWorkloadSection" class="stat-section-panel">
              <div class="stat-section-head">
                <div>
                  <h4>Disciplina selectata</h4>
                  <p id="workloadAllocationMeta" class="supporting"></p>
                </div>
              </div>

              <div class="stat-discipline-picker">
                <label class="stat-note-selector">
                  <span>Disciplina / serie</span>
                  <select id="allocationWorkloadSelect"></select>
                </label>
                <button id="statWorkloadHelpBtn" class="btn btn-ghost" title="Situatia disciplinei">Situatie</button>
              </div>

              <div class="stat-workload-top">
                <div id="statWorkloadDetails" class="stat-details-box"></div>

                <div class="stat-workload-tools">
                  <div class="stat-activity-box">
                    <span class="stat-activity-label">Tip ore</span>
                    <div id="statActivityButtons" class="stat-activity-buttons">
                      <button class="btn btn-ghost" data-activity="C">C</button>
                      <button class="btn btn-ghost" data-activity="S">S</button>
                      <button class="btn btn-ghost" data-activity="L">L</button>
                      <button class="btn btn-ghost" data-activity="P">P</button>
                    </div>
                  </div>

                  <div class="stat-hours-grid">
                    <div class="stat-hour-card"><span>Nr ore libere</span><strong id="statAvailableHours">0</strong></div>
                    <div class="stat-hour-card"><span>Nr ore total</span><strong id="statTotalHours">0</strong></div>
                  </div>

                  <div class="panel-actions stat-add-actions">
                    <label class="stat-hours-select">
                      <span>Ore de adaugat</span>
                      <select id="statHoursToAdd"></select>
                    </label>
                    <button id="statAddHoursBtn" class="btn btn-primary">Adauga ore</button>
                  </div>
                  <span id="workloadAllocationMsg" class="inline-note"></span>
                </div>
              </div>

              <article class="stat-situation-panel">
                <div class="stat-section-head">
                  <div>
                    <h4>Situatia disciplinei</h4>
                    <p id="statSituationName" class="inline-note"></p>
                    <p class="supporting">Vezi cine mai are ore pe materia selectata si de ce tip sunt ele.</p>
                  </div>
                </div>
                <div class="table-wrap tall stat-situation-wrap">
                  <table class="data-table stat-situation-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Post / Persoana</th>
                        <th>Tip</th>
                        <th>Post</th>
                        <th>Nr. ore</th>
                        <th>Media</th>
                        <th>Ordine</th>
                        <th>Actiuni</th>
                      </tr>
                    </thead>
                    <tbody id="workloadAllocationsTableBody"></tbody>
                  </table>
                </div>
              </article>
            </section>
          </section>
        </div>
      </section>

      <section id="view-raport" class="view-panel">
        <div class="section-head"><div><p class="section-tag">Generare / incarcare stat</p><h2>Generare si incarcare stat</h2></div></div>
        <div class="panel-grid report-grid">
          <div class="panel-stack">
            <article class="panel accent-panel">
              <h3>Generare stat Excel</h3>
              <p class="supporting">Genereaza fisierul final pentru statul de functii exact in formatul oficial Excel.</p>
              <div class="panel-actions"><button id="exportBtn" class="btn btn-primary">Exporta Stat Excel</button></div>
              <span id="exportMsg" class="inline-note"></span>
            </article>
            <article class="panel">
              <h3>Incarcare stat Excel</h3>
              <p class="supporting">
                Importa alocarile dintr-un stat Excel generat de aplicatie. Alocarile curente se inlocuiesc doar dupa confirmare.
              </p>
              <div class="panel-actions">
                <label class="btn btn-secondary"><input type="file" id="statImportInput" accept=".xlsx,.xls" hidden />Importa stat Excel</label>
              </div>
              <span id="statImportMsg" class="inline-note"></span>
            </article>
            <article class="panel">
              <h3>Raport PDF / Print</h3>
              <p class="supporting">
                Deschide o previzualizare tiparibila a statului de functii. Din ea poti salva PDF sau trimite direct la imprimanta.
              </p>
              <div class="panel-actions"><button id="printReportBtn" class="btn btn-secondary">Deschide raportul</button></div>
              <span id="printReportMsg" class="inline-note"></span>
            </article>
          </div>
          <article class="panel report-summary-panel">
            <h3>Sinteza notei de sarcini</h3>
            <p class="supporting">Panou rapid pentru verificarea orelor conventionale inainte de exportul final.</p>
            <div class="table-wrap tall">
              <table class="data-table">
                <thead><tr><th>Cod</th><th>Disciplina</th><th>Sem</th><th>Grupe</th><th>Subgr.</th><th>Conv C</th><th>Conv S</th><th>Conv L</th><th>Conv P</th><th>Total/sapt.</th><th>Total/sem.</th></tr></thead>
                <tbody id="summaryTableBody"></tbody>
              </table>
            </div>
          </article>
        </div>
      </section>
    </section>
  </main>
`;

const refs = {
  backendStatus: byId<HTMLSpanElement>("backendStatus"),
  metricCourses: byId<HTMLElement>("metricCourses"),
  metricPeople: byId<HTMLElement>("metricPeople"),
  metricWorkloads: byId<HTMLElement>("metricWorkloads"),
  metricIssues: byId<HTMLElement>("metricIssues"),
  disciplinePanel: byId<HTMLElement>("disciplinePanel"),
  gradePanel: byId<HTMLElement>("gradePanel"),
  coursesTableBody: byId<HTMLTableSectionElement>("coursesTableBody"),
  gradesTableBody: byId<HTMLTableSectionElement>("gradesTableBody"),
  peopleListBody: byId<HTMLTableSectionElement>("peopleListBody"),
  rulesTableBody: byId<HTMLTableSectionElement>("rulesTableBody"),
  configTableBody: byId<HTMLTableSectionElement>("configTableBody"),
  positionLoadsTableBody: byId<HTMLTableSectionElement>("positionLoadsTableBody"),
  positionDistributionsTableBody: byId<HTMLTableSectionElement>("positionDistributionsTableBody"),
  settingsMsg: byId<HTMLSpanElement>("settingsMsg"),
  settingsTipLegend: byId<HTMLDivElement>("settingsTipLegend"),
  settingsSummaryBody: byId<HTMLTableSectionElement>("settingsSummaryBody"),
  workloadsTableBody: byId<HTMLTableSectionElement>("workloadsTableBody"),
  summaryTableBody: byId<HTMLTableSectionElement>("summaryTableBody"),
  positionsTableBody: byId<HTMLTableSectionElement>("positionsTableBody"),
  allocationsTableBody: byId<HTMLTableSectionElement>("allocationsTableBody"),
  workloadAllocationsTableBody: byId<HTMLTableSectionElement>("workloadAllocationsTableBody"),
  validationList: byId<HTMLDivElement>("validationList"),
  courseSearch: byId<HTMLInputElement>("courseSearch"),
  courseGridMeta: byId<HTMLSpanElement>("courseGridMeta"),
  courseFormMsg: byId<HTMLSpanElement>("courseFormMsg"),
  gradeGridMeta: byId<HTMLSpanElement>("gradeGridMeta"),
  gradeFormMsg: byId<HTMLSpanElement>("gradeFormMsg"),
  personSearch: byId<HTMLInputElement>("personSearch"),
  personListMeta: byId<HTMLSpanElement>("personListMeta"),
  personSelectionMeta: byId<HTMLSpanElement>("personSelectionMeta"),
  personDerivedStatus: byId<HTMLSpanElement>("personDerivedStatus"),
  personFormMsg: byId<HTMLSpanElement>("personFormMsg"),
  personTenureMinusBtn: byId<HTMLButtonElement>("personTenureMinusBtn"),
  personTenurePlusBtn: byId<HTMLButtonElement>("personTenurePlusBtn"),
  workloadFormMsg: byId<HTMLSpanElement>("workloadFormMsg"),
  noteDraftMsg: byId<HTMLSpanElement>("noteDraftMsg"),
  existingWorkloadsMsg: byId<HTMLSpanElement>("existingWorkloadsMsg"),
  previewBox: byId<HTMLDivElement>("previewBox"),
  optimizeBox: byId<HTMLDivElement>("optimizeBox"),
  optimizeFormula: byId<HTMLElement>("optimizeFormula"),
  optimizeParams: byId<HTMLDivElement>("optimizeParams"),
  optimizeConstraintsBody: byId<HTMLTableSectionElement>("optimizeConstraintsBody"),
  optimizeImplicitBody: byId<HTMLTableSectionElement>("optimizeImplicitBody"),
  optimizeRunStats: byId<HTMLDivElement>("optimizeRunStats"),
  optimizeInitialBody: byId<HTMLTableSectionElement>("optimizeInitialBody"),
  optimizeSolutionBody: byId<HTMLTableSectionElement>("optimizeSolutionBody"),
  positionFormMsg: byId<HTMLSpanElement>("positionFormMsg"),
  positionOrderMsg: byId<HTMLSpanElement>("positionOrderMsg"),
  statPositionSearch: byId<HTMLInputElement>("statPositionSearch"),
  positionDetailsBox: byId<HTMLDivElement>("positionDetailsBox"),
  statSelectedName: byId<HTMLElement>("statSelectedName"),
  statSelectedGrade: byId<HTMLElement>("statSelectedGrade"),
  statSelectedLoad: byId<HTMLElement>("statSelectedLoad"),
  statSelectedCap: byId<HTMLElement>("statSelectedCap"),
  statTotalWorkloadHours: byId<HTMLElement>("statTotalWorkloadHours"),
  statAllocatedWorkloadHours: byId<HTMLElement>("statAllocatedWorkloadHours"),
  statTotalStandardHours: byId<HTMLElement>("statTotalStandardHours"),
  statOptimizeBtn: byId<HTMLButtonElement>("statOptimizeBtn"),
  statOptimizeGreedyBtn: byId<HTMLButtonElement>("statOptimizeGreedyBtn"),
  allocationMsg: byId<HTMLSpanElement>("allocationMsg"),
  allocationMeta: byId<HTMLDivElement>("allocationMeta"),
  workloadAllocationMsg: byId<HTMLSpanElement>("workloadAllocationMsg"),
  workloadAllocationMeta: byId<HTMLDivElement>("workloadAllocationMeta"),
  statWorkloadDetails: byId<HTMLDivElement>("statWorkloadDetails"),
  statSituationName: byId<HTMLParagraphElement>("statSituationName"),
  statActivityButtons: byId<HTMLDivElement>("statActivityButtons"),
  statAvailableHours: byId<HTMLElement>("statAvailableHours"),
  statTotalHours: byId<HTMLElement>("statTotalHours"),
  statHoursToAdd: byId<HTMLSelectElement>("statHoursToAdd"),
  exportMsg: byId<HTMLSpanElement>("exportMsg"),
  statImportMsg: byId<HTMLSpanElement>("statImportMsg"),
  printReportMsg: byId<HTMLSpanElement>("printReportMsg"),
  uploadMsg: byId<HTMLSpanElement>("uploadMsg"),
  manualCourseMsg: byId<HTMLSpanElement>("manualCourseMsg"),
  workloadCourseSelect: byId<HTMLSelectElement>("workloadCourseSelect"),
  positionPersonSelect: byId<HTMLSelectElement>("positionPersonSelect"),
  allocationWorkloadSelect: byId<HTMLSelectElement>("allocationWorkloadSelect"),
  workloadSearchCode: byId<HTMLInputElement>("workloadSearchCode"),
  workloadSearchName: byId<HTMLInputElement>("workloadSearchName"),
  workloadSearchFaculty: byId<HTMLInputElement>("workloadSearchFaculty"),
  workloadSearchProgram: byId<HTMLInputElement>("workloadSearchProgram"),
  workloadSearchSeries: byId<HTMLInputElement>("workloadSearchSeries"),
  workloadSearchYear: byId<HTMLInputElement>("workloadSearchYear"),
  workloadSearchSem: byId<HTMLInputElement>("workloadSearchSem"),
  workloadFormulaTotal: byId<HTMLInputElement>("workloadFormulaTotal"),
  workloadDraftTableBody: byId<HTMLTableSectionElement>("workloadDraftTableBody"),
  statPositionUpBtn: byId<HTMLButtonElement>("statPositionUpBtn"),
  statPositionDownBtn: byId<HTMLButtonElement>("statPositionDownBtn"),
  statDeletePositionBtn: byId<HTMLButtonElement>("statDeletePositionBtn"),
  statClearPositionBtn: byId<HTMLButtonElement>("statClearPositionBtn"),
  statAddHoursBtn: byId<HTMLButtonElement>("statAddHoursBtn"),
  statWorkloadHelpBtn: byId<HTMLButtonElement>("statWorkloadHelpBtn"),
  statModePostBtn: byId<HTMLButtonElement>("statModePostBtn"),
  statModeWorkloadBtn: byId<HTMLButtonElement>("statModeWorkloadBtn"),
  statPostSection: byId<HTMLElement>("statPostSection"),
  statWorkloadSection: byId<HTMLElement>("statWorkloadSection"),
};

applyTheme(storedTheme());

let activeView = "discipline";

function byId<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing element #${id}`);
  return node as T;
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function fmt(value: number | null | undefined): string {
  return value === null || value === undefined || Number.isNaN(value) ? "" : Number(value).toFixed(2);
}

function numberOrNull(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const result = Number(trimmed);
  return Number.isFinite(result) ? result : null;
}

function toRoman(value: number | null | undefined): string {
  switch (value) {
    case 1: return "I";
    case 2: return "II";
    case 3: return "III";
    case 4: return "IV";
    case 5: return "V";
    case 6: return "VI";
    default: return value ? String(value) : "";
  }
}

function emptyPersonDraft(): PersonDraft {
  return {
    fullName: "",
    gradeCode: state.grades[0]?.code || "",
    title: "",
    tenureYears: "",
    contractType: "DN",
    holder: false,
    departed: false,
    vacant: false,
  };
}

function personStatusFromDraft(draft: PersonDraft): string {
  if (draft.vacant) return "VACANT";
  if (draft.departed) return "PLECAT";
  if (draft.holder) return "TITULAR";
  return "ASOCIAT";
}

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return fallback;
}

function normalizeGradeCode(value: string | null | undefined): string {
  return (value || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace(/\./g, "");
}

function gradeSortRank(code: string | null | undefined): number {
  const normalized = normalizeGradeCode(code);
  if (normalized.startsWith("PROF")) return 1;
  if (normalized.startsWith("CONF")) return 2;
  if (normalized === "SL" || normalized.startsWith("LECT")) return 3;
  if (normalized.startsWith("AS")) return 4;
  return 99;
}

function isVacantPerson(person: Person | null | undefined): boolean {
  if (!person) return false;
  return Boolean(person.vacant)
    || (person.status || "").trim().toUpperCase() === "VACANT"
    || (person.fullName || "").trim().toUpperCase().startsWith("VACANT");
}

function orderedPeople(): Person[] {
  return [...state.people].sort((left, right) =>
    gradeSortRank(left.gradeCode) - gradeSortRank(right.gradeCode)
    || Number(isVacantPerson(left)) - Number(isVacantPerson(right))
    || (right.tenureYears ?? 0) - (left.tenureYears ?? 0)
    || left.fullName.localeCompare(right.fullName, "ro")
    || left.id - right.id
  );
}

function filteredPeople(): Person[] {
  const query = personSearchQuery.trim().toLowerCase();
  const ordered = orderedPeople();
  if (!query) return ordered;
  return ordered.filter((person) =>
    [person.fullName, person.gradeCode || "", person.title || "", person.status || ""]
      .join(" ")
      .toLowerCase()
      .includes(query)
  );
}

function personToDraft(person: Person): PersonDraft {
  return {
    fullName: person.fullName || "",
    gradeCode: person.gradeCode || person.appointmentCode || state.grades[0]?.code || "",
    title: person.title || "",
    tenureYears: person.tenureYears === null || person.tenureYears === undefined ? "" : String(person.tenureYears),
    contractType: (person.contractType || "DN").toUpperCase() === "DD" ? "DD" : "DN",
    holder: Boolean(person.holder),
    departed: Boolean(person.departed),
    vacant: Boolean(person.vacant),
  };
}

function currentPerson(): Person | undefined {
  return selectedPersonId === null ? undefined : state.people.find((person) => person.id === selectedPersonId);
}

function loadSelectedPersonIntoEditor() {
  const person = currentPerson();
  personDraftMode = false;
  personEditor = person ? personToDraft(person) : emptyPersonDraft();
}

function ensureSelectedPerson() {
  if (personDraftMode) return;
  const ordered = orderedPeople();
  if (selectedPersonId !== null && ordered.some((person) => person.id === selectedPersonId)) {
    loadSelectedPersonIntoEditor();
    return;
  }
  selectedPersonId = ordered[0]?.id ?? null;
  loadSelectedPersonIntoEditor();
}

function selectPerson(personId: number) {
  selectedPersonId = personId;
  loadSelectedPersonIntoEditor();
  renderPeopleTable();
}

function syncPersonCheckboxes(source: "holder" | "departed" | "vacant") {
  if (source === "vacant" && personEditor.vacant) {
    personEditor.holder = false;
    personEditor.departed = false;
  }
  if (source === "departed" && personEditor.departed) {
    personEditor.vacant = false;
  }
  if (source === "holder" && personEditor.holder) {
    personEditor.vacant = false;
  }
}

function activityLabel(activityType: string | null | undefined): string {
  switch ((activityType || "").toUpperCase()) {
    case "C": return "curs";
    case "S": return "seminar";
    case "L": return "laborator";
    case "P": return "proiect";
    default: return activityType || "-";
  }
}

function allocationPhysicalHours(allocation: Allocation): number | null {
  const weeklyConv = allocation.weeklyConv ?? null;
  if (weeklyConv === null) return null;
  const factor = workloadActivityFactor(
    allocation.workload,
    ((allocation.activityType || "").toUpperCase() as "C" | "S" | "L" | "P") || "C"
  );
  if (!factor) return weeklyConv;
  return weeklyConv / factor;
}

function allocationLoadUnits(allocation: Allocation): number {
  return (allocation.weeklyConv ?? 0) / 2;
}

function workloadYearSeries(workload: Workload | null | undefined): string {
  if (!workload) return "-";
  const parts = [toRoman(workload.yearOfStudy), workload.series || ""].filter(Boolean);
  return parts.join(" / ") || "-";
}

function hasNamedCourse(workload: Workload | null | undefined): boolean {
  return Boolean(workload?.course && ((workload.course.code || "").trim() || (workload.course.name || "").trim()));
}

function displayFaculty(faculty: string | null | undefined): string {
  return (faculty || "").trim().replace(/\.+$/, "");
}

function summarizeValues(values: string[]): string {
  return values.length ? values.join(", ") : "-";
}

function courseWorkloads(courseId: number): Workload[] {
  return state.workloads.filter((workload) => workload.course?.id === courseId);
}

function courseFacultySummary(courseId: number): string {
  return summarizeValues(
    [...new Set(courseWorkloads(courseId).map((workload) => displayFaculty(workload.faculty)).filter(Boolean))]
      .sort((left, right) => left.localeCompare(right, "ro"))
  );
}

function courseYearSummary(courseId: number): string {
  return summarizeValues(
    [...new Set(courseWorkloads(courseId).map((workload) => workload.yearOfStudy).filter((value): value is number => value !== null && value !== undefined))]
      .sort((left, right) => left - right)
      .map((value) => toRoman(value))
      .filter(Boolean)
  );
}

function courseSeriesSummary(courseId: number): string {
  return summarizeValues(
    [...new Set(courseWorkloads(courseId).map((workload) => (workload.series || "").trim()).filter(Boolean))]
      .sort((left, right) => left.localeCompare(right, "ro"))
  );
}

function isForeignLanguage(language: string | null | undefined): boolean {
  const normalized = (language || "").trim().toUpperCase();
  return ["LS", "EN", "E", "FR", "F", "DE", "GER", "G"].includes(normalized);
}

function defaultActivityCoeffByLanguage(activityType: "C" | "S" | "L" | "P", language: string | null | undefined): number {
  const foreign = isForeignLanguage(language);
  if (activityType === "C") {
    return foreign ? 2.5 : 2;
  }
  return foreign ? 1.25 : 1;
}

function selectedWorkloadLanguage(): string {
  return selectedWorkloadCourse()?.language || "RO";
}

function syncWorkloadCoeffDefaults(force = false) {
  const language = selectedWorkloadLanguage();
  const coeffIds: Array<["C" | "S" | "L" | "P", string]> = [
    ["C", "workloadCoeffC"],
    ["S", "workloadCoeffS"],
    ["L", "workloadCoeffL"],
    ["P", "workloadCoeffP"],
  ];
  coeffIds.forEach(([activityType, id]) => {
    const input = byId<HTMLInputElement>(id);
    if (force || !input.value.trim()) {
      input.value = String(defaultActivityCoeffByLanguage(activityType, language));
    }
  });

  const coeffLanguageInput = byId<HTMLInputElement>("workloadCoeffLanguage");
  const coeffExtraInput = byId<HTMLInputElement>("workloadCoeffExtra");
  if (force || !coeffLanguageInput.value.trim()) coeffLanguageInput.value = "1";
  if (force || !coeffExtraInput.value.trim()) coeffExtraInput.value = "1";
}

function noteEntryBaseLabel(workload: Workload | null | undefined): string {
  if (!workload) return "Disciplina nedefinita";
  return (workload.course?.code || workload.course?.name || "Disciplina nedefinita").trim();
}

function workloadCourseCode(workload: Workload | null | undefined): string {
  return (workload?.course?.code || "").trim();
}

function workloadCourseName(workload: Workload | null | undefined): string {
  return (workload?.course?.name || "").trim();
}

function workloadDisciplineNameForTable(workload: Workload | null | undefined): string {
  const code = workloadCourseCode(workload).toLowerCase();
  const name = workloadCourseName(workload);
  if (!name) return "-";
  return name.toLowerCase() === code ? "-" : name;
}

function statSelectableWorkloads(): Workload[] {
  return [...state.workloads]
    .filter((workload) => hasNamedCourse(workload))
    .sort((left, right) =>
      displayFaculty(left.faculty).localeCompare(displayFaculty(right.faculty), "ro")
      || (left.yearOfStudy ?? 0) - (right.yearOfStudy ?? 0)
      || (left.sem ?? 0) - (right.sem ?? 0)
      || workloadCourseName(left).localeCompare(workloadCourseName(right), "ro")
      || workloadCourseCode(left).localeCompare(workloadCourseCode(right), "ro")
      || (left.series || "").localeCompare(right.series || "", "ro")
      || left.id - right.id
    );
}

function selectedNoteEntry(): Workload | null {
  return statSelectableWorkloads().find((workload) => workload.id === selectedWorkloadId) ?? null;
}

function noteEntryLabel(workload: Workload | null | undefined): string {
  if (!workload) return "-";
  const code = workloadCourseCode(workload) || "Disciplina";
  const name = workloadCourseName(workload);
  const series = (workload.series || "").trim();
  const title = `${code}${series ? ` - ${series}` : ""}${name && name.toLowerCase() !== code.toLowerCase() ? ` (${name})` : ""}`;
  const details = [
    workload.yearOfStudy ? `An ${toRoman(workload.yearOfStudy)}` : "",
    workload.sem ? `Sem ${workload.sem}` : "",
    displayFaculty(workload.faculty),
  ].filter(Boolean).join(" | ");
  return `${title}${details ? ` - ${details}` : ""}`;
}

function personByPosition(position: Position | null | undefined): Person | null {
  if (!position?.personId) return null;
  return state.people.find((person) => person.id === position.personId) ?? null;
}

function displayPositionName(position: Position | null | undefined): string {
  if (!position) return "Post neinregistrat";
  const person = personByPosition(position);
  if (person?.fullName?.trim()) return person.fullName;
  if (position.personName?.trim()) return position.personName;
  if ((position.status || "").toUpperCase() === "VACANT" || (position.type || "").toUpperCase() === "VACANT") {
    return `Vacant ${position.gradeCode || ""}`.trim();
  }
  return `Post ${position.id}`;
}

function normalizeGradeTip(code: string | null | undefined): number | null {
  const normalized = (code || "").replace(/\s+/g, "").replace(/\./g, "").toUpperCase();
  if (normalized.startsWith("PROF")) return 1;
  if (normalized.startsWith("CONF")) return 2;
  if (normalized === "SL" || normalized.startsWith("LECT")) return 3;
  if (normalized.startsWith("AS")) return 4;
  return null;
}

function isVacantPosition(position: Position | null | undefined): boolean {
  if (!position) return false;
  const person = personByPosition(position);
  return (position.status || "").toUpperCase() === "VACANT"
    || (position.type || "").toUpperCase() === "VACANT"
    || Boolean(person?.vacant);
}

function isDepartedPosition(position: Position | null | undefined): boolean {
  if (!position || isVacantPosition(position)) return false;
  const person = personByPosition(position);
  return (position.status || "").toUpperCase() === "PLECAT" || Boolean(person?.departed);
}

function positionWeeklyCap(position: Position | null | undefined): number {
  if (!position) return 0;
  const tip = normalizeGradeTip(position.gradeCode);
  if (!tip) return 0;
  const setting = state.positionLoadSettings.find((entry) => entry.tip === tip);
  if (!setting) return 0;
  if (tip === 1 || tip === 2) return setting.fizic;
  if (tip === 3) return isVacantPosition(position) ? setting.vacant : setting.fizic;
  if (tip === 4) {
    if (isVacantPosition(position)) return setting.vacant;
    return (position.contractType || "DN").toUpperCase() === "DD" ? setting.fizicPlecat : setting.fizic;
  }
  if (isVacantPosition(position)) return setting.vacant;
  return setting.fizic;
}

function positionLoadUnits(positionId: number | null | undefined): number {
  if (!positionId) return 0;
  return state.allocations
    .filter((allocation) => allocation.position?.id === positionId)
    .reduce((sum, allocation) => sum + allocationLoadUnits(allocation), 0);
}

function activityHoursForWorkload(workload: Workload | null | undefined, activityType: "C" | "S" | "L" | "P"): number {
  if (!workload) return 0;
  switch (activityType) {
    case "C": return workload.hrsCWeek ?? 0;
    case "S": return (workload.hrsSWeek ?? 0) * (workload.groups ?? 0);
    case "L": return (workload.hrsLWeek ?? 0) * (workload.subgroups ?? 0);
    case "P": return (workload.hrsPWeek ?? 0) * (workload.groups ?? 0);
  }
}

function weeklyHoursForWorkload(workload: Workload | null | undefined, activityType: "C" | "S" | "L" | "P"): number {
  if (!workload) return 0;
  switch (activityType) {
    case "C": return workload.hrsCWeek ?? 0;
    case "S": return workload.hrsSWeek ?? 0;
    case "L": return workload.hrsLWeek ?? 0;
    case "P": return workload.hrsPWeek ?? 0;
  }
}

function activityCoeffForWorkload(workload: Workload | null | undefined, activityType: "C" | "S" | "L" | "P"): number {
  if (!workload) return 0;
  switch (activityType) {
    case "C": return workload.coeffC ?? defaultActivityCoeffByLanguage("C", workload.course?.language);
    case "S": return workload.coeffS ?? defaultActivityCoeffByLanguage("S", workload.course?.language);
    case "L": return workload.coeffL ?? defaultActivityCoeffByLanguage("L", workload.course?.language);
    case "P": return workload.coeffP ?? defaultActivityCoeffByLanguage("P", workload.course?.language);
  }
}

function workloadActivityFactor(workload: Workload | null | undefined, activityType: "C" | "S" | "L" | "P"): number {
  if (!workload) return 0;
  const baseCoeff = activityCoeffForWorkload(workload, activityType);
  const coeffLanguage = workload.coeffLanguage ?? 1;
  const coeffExtra = workload.coeffExtra ?? 1;
  return baseCoeff * coeffLanguage * coeffExtra;
}

function allocatedPhysicalHoursForWorkload(workloadId: number | null | undefined, activityType: "C" | "S" | "L" | "P"): number {
  if (!workloadId) return 0;
  return state.allocations
    .filter((allocation) => allocation.workload?.id === workloadId && (allocation.activityType || "").toUpperCase() === activityType)
    .reduce((sum, allocation) => sum + (allocationPhysicalHours(allocation) ?? 0), 0);
}

function remainingPhysicalHoursForWorkload(workload: Workload | null | undefined, activityType: "C" | "S" | "L" | "P"): number {
  const total = activityHoursForWorkload(workload, activityType);
  const used = allocatedPhysicalHoursForWorkload(workload?.id ?? null, activityType);
  return Math.max(total - used, 0);
}

function selectedPositionFreePhysicalHours(): number {
  const position = state.positions.find((entry) => entry.id === selectedPositionId) ?? null;
  const workload = selectedNoteEntry();
  const factor = workloadActivityFactor(workload, selectedStatActivityType);
  if (!factor) return 0;
  const freeLoadUnits = Math.max(positionWeeklyCap(position) - positionLoadUnits(position?.id), 0);
  return (freeLoadUnits * 2) / factor;
}

function availableHoursForSelectedActivity(): number {
  const workload = selectedNoteEntry();
  const remainingOnWorkload = remainingPhysicalHoursForWorkload(workload, selectedStatActivityType);
  return Math.max(remainingOnWorkload, 0);
}

function statFreeHoursForSelectedActivity(): number {
  const workload = selectedNoteEntry();
  const remainingOnWorkload = remainingPhysicalHoursForWorkload(workload, selectedStatActivityType);
  return Math.max(Math.min(selectedPositionFreePhysicalHours(), remainingOnWorkload), 0);
}

function totalWorkloadPhysicalHours(): number {
  return state.workloads.reduce((sum, workload) =>
    sum
    + activityHoursForWorkload(workload, "C")
    + activityHoursForWorkload(workload, "S")
    + activityHoursForWorkload(workload, "L")
    + activityHoursForWorkload(workload, "P"), 0);
}

function totalWorkloadStandardHours(): number {
  const summaryById = new Map(state.workloadSummary.map((item) => [item.id, item]));
  return state.workloads.reduce((sum, workload) =>
    sum + (workload.totalHours ?? summaryById.get(workload.id)?.semConvTotal ?? 0), 0);
}

function totalAllocatedPhysicalHours(): number {
  return state.allocations.reduce((sum, allocation) => sum + (allocationPhysicalHours(allocation) ?? 0), 0);
}

function positionTenure(position: Position | null | undefined): number {
  const person = personByPosition(position);
  return person?.tenureYears ?? position?.tenureYears ?? 0;
}

function orderedPositionsForStat(): Position[] {
  return [...state.positions].sort((left, right) =>
    gradeSortRank(left.gradeCode) - gradeSortRank(right.gradeCode)
    || Number(isVacantPosition(left)) - Number(isVacantPosition(right))
    || positionTenure(right) - positionTenure(left)
    || (left.sortIndex ?? Number.MAX_SAFE_INTEGER) - (right.sortIndex ?? Number.MAX_SAFE_INTEGER)
    || displayPositionName(left).localeCompare(displayPositionName(right), "ro")
    || left.id - right.id
  );
}

function statPositionNumber(positionId: number | null | undefined): number | null {
  if (!positionId) return null;
  const index = orderedPositionsForStat().findIndex((position) => position.id === positionId);
  return index >= 0 ? index + 1 : null;
}

function ensureSelectedStatActivityType(workload: Workload | null | undefined) {
  if (activityHoursForWorkload(workload, selectedStatActivityType) > 0) return;
  const firstAvailable = (["C", "S", "L", "P"] as const).find((activityType) => activityHoursForWorkload(workload, activityType) > 0);
  selectedStatActivityType = firstAvailable ?? "C";
}

function statHourOptions(maxHours: number): string[] {
  if (maxHours <= 0) return ["0"];
  const rounded = Math.round(maxHours * 100) / 100;
  const step = Number.isInteger(rounded) ? 1 : 0.5;
  const values: string[] = [];
  for (let value = 0; value <= rounded + 0.0001; value += step) {
    values.push(fmt(Math.round(value * 100) / 100));
  }
  return [...new Set(values)];
}

async function fetchJSON<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(await readApiError(response));
  return response.json() as Promise<T>;
}

async function sendJSON<T>(url: string, method: string, body?: unknown): Promise<T | null> {
  const response = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw new Error(await readApiError(response));
  if (response.status === 204) return null;
  const text = await response.text();
  return text ? (JSON.parse(text) as T) : null;
}

async function uploadCsv(file: File): Promise<ImportResult> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${API_BASE}/import/workload-csv`, { method: "POST", body: formData });
  if (!response.ok) {
    const message = await readApiError(response);
    throw new Error(message);
  }
  return response.json() as Promise<ImportResult>;
}

async function uploadStatExcel(file: File): Promise<StatImportResult> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${API_BASE}/import/stat-xlsx?replace=true`, { method: "POST", body: formData });
  if (!response.ok) {
    throw new Error(await readApiError(response));
  }
  return response.json() as Promise<StatImportResult>;
}

async function downloadWorkloadTemplate(): Promise<void> {
  const response = await fetch(`${API_BASE}/import/workload-template`);
  if (!response.ok) {
    const message = await readApiError(response);
    throw new Error(message);
  }
  const blob = await response.blob();
  triggerDownload(blob, "nota_sarcini_template.csv");
}

async function readApiError(response: Response): Promise<string> {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      const payload = await response.json() as { detail?: string; message?: string; error?: string };
      return payload.detail || payload.message || payload.error || `HTTP ${response.status}`;
    } catch {
      return `HTTP ${response.status}`;
    }
  }
  const text = (await response.text()).trim();
  return text || `HTTP ${response.status}`;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function setBackendStatus(mode: "idle" | "ok" | "error", label: string) {
  refs.backendStatus.textContent = label;
  refs.backendStatus.className = `status-badge is-${mode}`;
}

function bindNavigation() {
  document.querySelectorAll<HTMLButtonElement>(".module-tab[data-view]").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view || "discipline"));
  });
}

function switchView(view: string) {
  activeView = view;
  document.querySelectorAll(".module-tab[data-view]").forEach((node) => {
    node.classList.toggle("is-active", node.getAttribute("data-view") === view);
  });
  document.querySelectorAll(".view-panel").forEach((node) => {
    node.classList.toggle("is-active", node.id === `view-${view}`);
  });
}

async function loadAll() {
  try {
    setBackendStatus("idle", "sincronizare");
    const [courses, grades, people, rules, configEntries, positionLoadSettings, positionDistributionSettings, workloads, workloadSummary, validations, positions, allocations] = await Promise.all([
      fetchJSON<Course[]>(`${API_BASE}/courses`),
      fetchJSON<Grade[]>(`${API_BASE}/grades`),
      fetchJSON<Person[]>(`${API_BASE}/people`),
      fetchJSON<Rule[]>(`${API_BASE}/rules`),
      fetchJSON<ConfigEntry[]>(`${API_BASE}/settings/config`),
      fetchJSON<PositionLoadSetting[]>(`${API_BASE}/settings/position-loads`),
      fetchJSON<PositionDistributionSetting[]>(`${API_BASE}/settings/position-distributions`),
      fetchJSON<Workload[]>(`${API_BASE}/workloads`),
      fetchJSON<WorkloadSummary[]>(`${API_BASE}/workloads/summary`),
      fetchJSON<ValidationIssue[]>(`${API_BASE}/validation/report`),
      fetchJSON<Position[]>(`${API_BASE}/positions`),
      fetchJSON<Allocation[]>(`${API_BASE}/allocations`),
    ]);

    state.courses = courses;
    state.grades = grades;
    state.people = people;
    state.rules = rules;
    state.configEntries = configEntries;
    state.positionLoadSettings = positionLoadSettings;
    state.positionDistributionSettings = positionDistributionSettings;
    state.workloads = workloads;
    state.workloadSummary = workloadSummary;
    state.validations = validations;
    state.positions = [...positions];
    state.allocations = allocations;
    ensureSelectedPerson();
    const orderedStatPositions = orderedPositionsForStat();
    if (!selectedPositionId || !state.positions.some((position) => position.id === selectedPositionId)) {
      selectedPositionId = orderedStatPositions[0]?.id ?? null;
    }
    const selectableWorkloads = statSelectableWorkloads();
    if (!selectedWorkloadId || !selectableWorkloads.some((workload) => workload.id === selectedWorkloadId)) {
      selectedWorkloadId = selectableWorkloads[0]?.id ?? null;
    }

    renderAll();
    setBackendStatus("ok", "online");
  } catch (error) {
    console.error(error);
    setBackendStatus("error", "offline");
  }
}

function renderAll() {
  refs.metricCourses.textContent = String(state.courses.length);
  refs.metricPeople.textContent = String(state.people.length);
  refs.metricWorkloads.textContent = String(state.workloads.length);
  refs.metricIssues.textContent = String(state.validations.length);

  renderCourseOptions();
  renderPersonOptions();
  renderWorkloadOptions();
  renderCoursesTable();
  renderGradesTable();
  renderPeopleTable();
  renderConfigTable();
  renderSettingsLegend();
  renderSettingsSummary();
  renderPositionLoadsTable();
  renderPositionDistributionsTable();
  renderRulesTable();
  renderWorkloadsTable();
  renderWorkloadDraftTable();
  renderSummaryTable();
  renderOptimizePanel();
  renderValidationList();
  renderPositionsTable();
  renderAllocationsTable();
  renderWorkloadAllocationsTable();
  renderStatWorkspace();
}

function renderStatWorkspace() {
  refs.statTotalWorkloadHours.textContent = fmt(totalWorkloadPhysicalHours());
  refs.statAllocatedWorkloadHours.textContent = `${fmt(totalAllocatedPhysicalHours())} / ${fmt(totalWorkloadPhysicalHours())}`;
  refs.statTotalStandardHours.textContent = fmt(totalWorkloadStandardHours());
  refs.statModePostBtn.classList.toggle("btn-primary", statWorkspaceMode === "post");
  refs.statModePostBtn.classList.toggle("btn-ghost", statWorkspaceMode !== "post");
  refs.statModeWorkloadBtn.classList.toggle("btn-primary", statWorkspaceMode === "workload");
  refs.statModeWorkloadBtn.classList.toggle("btn-ghost", statWorkspaceMode !== "workload");
  refs.statPostSection.hidden = false;
  refs.statWorkloadSection.hidden = false;
}

function renderCourseOptions() {
  const currentValue = refs.workloadCourseSelect.value;
  refs.workloadCourseSelect.innerHTML = [
    `<option value="">Alege disciplina</option>`,
    ...state.courses.map((course) => `<option value="${course.id}">${escapeHtml(course.code || "-")} - ${escapeHtml(course.name)}</option>`),
  ].join("");
  if (currentValue && state.courses.some((course) => String(course.id) === currentValue)) {
    refs.workloadCourseSelect.value = currentValue;
  }
  syncWorkloadCoeffDefaults(false);
}

function renderPersonOptions() {
  refs.positionPersonSelect.innerHTML = [
    `<option value="">Vacant / fara persoana</option>`,
    ...state.people.map((person) => `<option value="${person.id}">${escapeHtml(person.fullName)}</option>`),
  ].join("");
}

function renderWorkloadOptions() {
  const ordered = statSelectableWorkloads();
  refs.allocationWorkloadSelect.innerHTML = [
    `<option value="">Alege disciplina / seria</option>`,
    ...ordered.map((workload) => {
      const selected = workload.id === selectedWorkloadId ? "selected" : "";
      return `<option value="${workload.id}" ${selected}>${escapeHtml(noteEntryLabel(workload))}</option>`;
    }),
  ].join("");
}

function renderCoursesTable() {
  refs.disciplinePanel.classList.toggle("show-advanced", courseShowAdvanced);
  byId<HTMLButtonElement>("courseToggleAdvancedBtn").textContent = courseShowAdvanced
    ? "Ascunde campuri avansate"
    : "Campuri avansate";
  refs.courseSearch.value = courseSearchQuery;

  const ordered = [...state.courses].sort((left, right) => left.id - right.id);
  const query = courseSearchQuery.trim().toLowerCase();
  const filtered = ordered.filter((course) => {
    if (!query) return true;
    return [course.name, course.code || ""]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });

  refs.courseGridMeta.textContent = query
    ? `${filtered.length} discipline afisate din ${ordered.length}.`
    : `${ordered.length} discipline in nomenclator.`;

  const rows: string[] = [];

  if (courseDraft) {
    rows.push(`
      <tr class="course-draft-row" data-id="new">
        <td class="discipline-index-cell">nou</td>
        <td><input data-field="name" value="${escapeHtml(courseDraft.name)}" placeholder="Denumire disciplina" /></td>
        <td><input data-field="code" value="${escapeHtml(courseDraft.code)}" placeholder="Cod scurt" /></td>
        <td class="discipline-advanced-col"><input data-field="language" value="${escapeHtml(courseDraft.language)}" placeholder="RO / LS" /></td>
        <td class="discipline-advanced-col"><span class="discipline-derived-cell">-</span></td>
        <td class="discipline-advanced-col"><span class="discipline-derived-cell">-</span></td>
        <td class="discipline-advanced-col"><span class="discipline-derived-cell">-</span></td>
        <td class="row-actions">
          <button class="btn btn-small btn-primary" data-action="create-course">Creeaza</button>
          <button class="btn btn-small btn-ghost" data-action="cancel-course">Renunta</button>
        </td>
      </tr>
    `);
  }

  if (filtered.length === 0 && !courseDraft) {
    rows.push(`
      <tr>
        <td colspan="${courseShowAdvanced ? 8 : 4}" class="empty-state-cell">
          ${query ? "Nu exista discipline care sa corespunda filtrului." : "Nu exista discipline inca."}
        </td>
      </tr>
    `);
  } else {
    rows.push(...filtered.map((course, index) => `
      <tr data-id="${course.id}">
        <td class="discipline-index-cell">${index + 1}</td>
        <td><input data-field="name" value="${escapeHtml(course.name)}" /></td>
        <td><input data-field="code" value="${escapeHtml(course.code || "")}" /></td>
        <td class="discipline-advanced-col"><input data-field="language" value="${escapeHtml(course.language || "")}" /></td>
        <td class="discipline-advanced-col"><span class="discipline-derived-cell">${escapeHtml(courseFacultySummary(course.id))}</span></td>
        <td class="discipline-advanced-col"><span class="discipline-derived-cell">${escapeHtml(courseYearSummary(course.id))}</span></td>
        <td class="discipline-advanced-col"><span class="discipline-derived-cell">${escapeHtml(courseSeriesSummary(course.id))}</span></td>
        <td class="row-actions">
          <button class="btn btn-small btn-secondary" data-action="save-course">Salveaza</button>
          <button class="btn btn-small btn-danger" data-action="delete-course">Sterge</button>
        </td>
      </tr>
    `));
  }

  refs.coursesTableBody.innerHTML = rows.join("");

  refs.coursesTableBody.querySelectorAll<HTMLInputElement>("tr[data-id='new'] input[data-field]").forEach((input) => {
    input.addEventListener("input", () => {
      if (!courseDraft) return;
      const field = input.dataset.field as keyof CourseDraft;
      courseDraft[field] = input.value;
    });
  });

  refs.coursesTableBody.querySelectorAll<HTMLButtonElement>("button[data-action]").forEach((button) => {
    button.addEventListener("click", async () => {
      const row = button.closest("tr");
      if (!row) return;
      const action = button.dataset.action;

      try {
        if (action === "create-course") {
          const payload = {
            name: getRowValue(row, "name").trim(),
            code: getRowValue(row, "code").trim(),
            cycle: courseDraft?.cycle?.trim() || "",
            language: getRowValue(row, "language").trim(),
          };
          if (!payload.name || !payload.code) {
            refs.courseFormMsg.textContent = "Completeaza cel putin disciplina si codul.";
            return;
          }
          await sendJSON(`${API_BASE}/courses`, "POST", payload);
          courseDraft = null;
          refs.courseFormMsg.textContent = "Disciplina noua a fost salvata.";
          await loadAll();
          return;
        }

        if (action === "cancel-course") {
          courseDraft = null;
          refs.courseFormMsg.textContent = "Adaugarea disciplinei a fost anulata.";
          renderCoursesTable();
          return;
        }

        const id = Number(row.dataset.id);
        if (action === "save-course") {
          const existing = entryById(state.courses, id);
          const payload = {
            name: getRowValue(row, "name").trim(),
            code: getRowValue(row, "code").trim(),
            cycle: existing?.cycle || "",
            language: getRowValue(row, "language").trim(),
          };
          if (!payload.name || !payload.code) {
            refs.courseFormMsg.textContent = "Disciplina si codul nu pot fi goale.";
            return;
          }
          await sendJSON(`${API_BASE}/courses/${id}`, "PUT", payload);
          refs.courseFormMsg.textContent = `Disciplina ${id} actualizata.`;
          await loadAll();
        } else {
          await deleteEntity(`${API_BASE}/courses/${id}`, refs.courseFormMsg, "Disciplina stearsa.");
        }
      } catch (error) {
        refs.courseFormMsg.textContent = errorMessage(error, "Nu am putut salva modificarile la disciplina.");
        console.error(error);
      }
    });
  });
}

function renderGradesTable() {
  const ordered = [...state.grades].sort((left, right) => left.id - right.id);
  refs.gradeGridMeta.textContent = `${ordered.length} grade active in nomenclator.`;

  const rows: string[] = [];

  if (gradeDraft) {
    rows.push(`
      <tr class="grade-draft-row" data-id="new">
        <td class="grade-tip-cell">nou</td>
        <td><input data-field="code" value="${escapeHtml(gradeDraft.code)}" placeholder="Prof. / Conf." /></td>
        <td><input data-field="name" value="${escapeHtml(gradeDraft.name)}" placeholder="Profesor / Conferentiar" /></td>
        <td class="row-actions">
          <button class="btn btn-small btn-primary" data-action="create-grade">Creeaza</button>
          <button class="btn btn-small btn-ghost" data-action="cancel-grade">Renunta</button>
        </td>
      </tr>
    `);
  }

  if (ordered.length === 0 && !gradeDraft) {
    rows.push(`
      <tr>
        <td colspan="4" class="empty-state-cell">Nu exista grade in nomenclator.</td>
      </tr>
    `);
  } else {
    rows.push(...ordered.map((grade) => `
      <tr data-id="${grade.id}">
        <td class="grade-tip-cell">${grade.id}</td>
        <td><input data-field="code" value="${escapeHtml(grade.code)}" /></td>
        <td><input data-field="name" value="${escapeHtml(grade.name)}" /></td>
        <td class="row-actions">
          <button class="btn btn-small btn-secondary" data-action="save-grade">Salveaza</button>
          <button class="btn btn-small btn-danger" data-action="delete-grade">Sterge</button>
        </td>
      </tr>
    `));
  }

  refs.gradesTableBody.innerHTML = rows.join("");

  refs.gradesTableBody.querySelectorAll<HTMLInputElement>("tr[data-id='new'] input[data-field]").forEach((input) => {
    input.addEventListener("input", () => {
      if (!gradeDraft) return;
      const field = input.dataset.field as keyof GradeDraft;
      gradeDraft[field] = input.value;
    });
  });

  refs.gradesTableBody.querySelectorAll<HTMLButtonElement>("button[data-action]").forEach((button) => {
    button.addEventListener("click", async () => {
      const row = button.closest("tr");
      if (!row) return;
      const action = button.dataset.action;

      try {
        if (action === "create-grade") {
          const payload = {
            code: getRowValue(row, "code").trim(),
            name: getRowValue(row, "name").trim(),
          };
          if (!payload.code || !payload.name) {
            refs.gradeFormMsg.textContent = "Completeaza gradul si descrierea.";
            return;
          }
          await sendJSON(`${API_BASE}/grades`, "POST", payload);
          gradeDraft = null;
          refs.gradeFormMsg.textContent = "Gradul nou a fost salvat.";
          await loadAll();
          return;
        }

        if (action === "cancel-grade") {
          gradeDraft = null;
          refs.gradeFormMsg.textContent = "Adaugarea gradului a fost anulata.";
          renderGradesTable();
          return;
        }

        const id = Number(row.dataset.id);
        if (action === "save-grade") {
          const payload = {
            code: getRowValue(row, "code").trim(),
            name: getRowValue(row, "name").trim(),
          };
          if (!payload.code || !payload.name) {
            refs.gradeFormMsg.textContent = "Gradul si descrierea nu pot fi goale.";
            return;
          }
          await sendJSON(`${API_BASE}/grades/${id}`, "PUT", payload);
          refs.gradeFormMsg.textContent = `Gradul ${id} actualizat.`;
          await loadAll();
        } else {
          await deleteEntity(`${API_BASE}/grades/${id}`, refs.gradeFormMsg, "Grad sters.");
        }
      } catch (error) {
        refs.gradeFormMsg.textContent = errorMessage(error, "Nu am putut salva modificarile la grad.");
        console.error(error);
      }
    });
  });
}

function renderPeopleTable() {
  const people = filteredPeople();
  refs.personSearch.value = personSearchQuery;
  refs.personListMeta.textContent = personSearchQuery
    ? `${people.length} persoane afisate din ${state.people.length}.`
    : `${state.people.length} persoane in nomenclator.`;

  refs.peopleListBody.innerHTML = people.length === 0
    ? `
      <tr>
        <td colspan="5" class="empty-state-cell">Nu exista persoane care sa corespunda filtrului.</td>
      </tr>
    `
    : people.map((person) => `
      <tr data-id="${person.id}" class="${person.id === selectedPersonId ? "is-selected" : ""}">
        <td>${person.id}</td>
        <td>${escapeHtml(person.fullName)}</td>
        <td>${escapeHtml(person.gradeCode || "-")}</td>
        <td>${escapeHtml((person.contractType || "DN").toUpperCase() === "DD" ? "DD" : "DN")}</td>
        <td>${escapeHtml(person.status || personStatusFromDraft(personToDraft(person)))}</td>
      </tr>
    `).join("");

  refs.peopleListBody.querySelectorAll<HTMLTableRowElement>("tr[data-id]").forEach((row) => {
    row.addEventListener("click", () => {
      const id = Number(row.dataset.id);
      selectPerson(id);
    });
  });

  const gradeOptions = state.grades
    .slice()
    .sort((left, right) => left.id - right.id)
    .map((grade) => {
      const selected = grade.code === personEditor.gradeCode ? "selected" : "";
      return `<option value="${escapeHtml(grade.code)}" ${selected}>${escapeHtml(grade.code)}</option>`;
    })
    .join("");

  const gradeSelect = byId<HTMLSelectElement>("personGrade");
  gradeSelect.innerHTML = gradeOptions;

  const current = currentPerson();
  byId<HTMLInputElement>("personName").value = personEditor.fullName;
  gradeSelect.value = personEditor.gradeCode || state.grades[0]?.code || "";
  byId<HTMLInputElement>("personTitle").value = personEditor.title;
  byId<HTMLInputElement>("personTenure").value = personEditor.tenureYears;
  byId<HTMLSelectElement>("personContract").value = personEditor.contractType || "DN";
  byId<HTMLInputElement>("personHolder").checked = personEditor.holder;
  byId<HTMLInputElement>("personDeparted").checked = personEditor.departed;
  byId<HTMLInputElement>("personVacant").checked = personEditor.vacant;

  const statusLabel = personStatusFromDraft(personEditor);
  refs.personDerivedStatus.textContent = statusLabel;
  refs.personDerivedStatus.className = `status-badge ${statusBadgeClass(statusLabel)}`;
  refs.personSelectionMeta.textContent = personDraftMode
    ? "Persoana noua. Completeaza fisa si salveaza."
    : current
      ? `Selectat: ${current.fullName} | Grad: ${current.gradeCode || "-"} | Vechime: ${current.tenureYears ?? 0}`
      : "Nu exista o persoana selectata.";

  const ordered = orderedPeople();
  const currentIndex = ordered.findIndex((person) => person.id === selectedPersonId);
  byId<HTMLButtonElement>("personFirstBtn").disabled = personDraftMode || ordered.length === 0 || currentIndex <= 0;
  byId<HTMLButtonElement>("personPrevBtn").disabled = personDraftMode || ordered.length === 0 || currentIndex <= 0;
  byId<HTMLButtonElement>("personNextBtn").disabled = personDraftMode || ordered.length === 0 || currentIndex === -1 || currentIndex >= ordered.length - 1;
  byId<HTMLButtonElement>("personLastBtn").disabled = personDraftMode || ordered.length === 0 || currentIndex >= ordered.length - 1;
  byId<HTMLButtonElement>("personDeleteBtn").disabled = personDraftMode || selectedPersonId === null;
  byId<HTMLButtonElement>("personCancelBtn").disabled = !personDraftMode && current === undefined;
  byId<HTMLButtonElement>("personSaveBtn").textContent = personDraftMode ? "Creeaza" : "Salveaza";
}

function renderConfigTable() {
  refs.configTableBody.innerHTML = state.configEntries.map((entry) => `
    <tr data-id="${entry.id}">
      <td>${entry.id}</td>
      <td><input data-field="entryKey" value="${escapeHtml(entry.entryKey)}" /></td>
      <td><input data-field="entryValue" value="${escapeHtml(entry.entryValue || "")}" /></td>
      <td class="row-actions"><button class="btn btn-small btn-secondary" data-action="save-config">Salveaza</button></td>
    </tr>
  `).join("");

  refs.configTableBody.querySelectorAll<HTMLButtonElement>('button[data-action="save-config"]').forEach((button) => {
    button.addEventListener("click", async () => {
      const row = button.closest("tr");
      if (!row) return;
      const id = Number(row.dataset.id);
      const payload = {
        entryKey: getRowValue(row, "entryKey"),
        entryValue: getRowValue(row, "entryValue"),
      };
      await sendJSON(`${API_BASE}/settings/config/${id}`, "PUT", payload);
      refs.settingsMsg.textContent = `Config ${id} salvat.`;
      await loadAll();
    });
  });
}

function gradeLabelForTip(tip: number): string {
  const grade = state.grades.find((entry) => normalizeGradeTip(entry.code) === tip);
  if (grade?.code) return grade.code;
  return ({ 1: "Prof.", 2: "Conf.", 3: "S.l.", 4: "Asist." } as Record<number, string>)[tip] || `Tip ${tip}`;
}

function positionLoadSettingRows() {
  const byTip = new Map(state.positionLoadSettings.map((entry) => [entry.tip, entry]));
  return [
    { label: "Prof.", hint: "limita unica pentru profesor", setting: byTip.get(1), field: "fizic" as const },
    { label: "Conf.", hint: "limita unica pentru conferentiar", setting: byTip.get(2), field: "fizic" as const },
    { label: "S.l. ocupat", hint: "post ocupat", setting: byTip.get(3), field: "fizic" as const },
    { label: "S.l. vacant", hint: "post vacant", setting: byTip.get(3), field: "vacant" as const },
    { label: "Asist. DN", hint: "durata nedeterminata", setting: byTip.get(4), field: "fizic" as const },
    { label: "Asist. DD", hint: "durata determinata", setting: byTip.get(4), field: "fizicPlecat" as const },
    { label: "Asist. vacant", hint: "post vacant", setting: byTip.get(4), field: "vacant" as const },
  ];
}

function renderSettingsLegend() {
  const tipValues = Array.from(new Set([
    ...state.positionLoadSettings.map((entry) => entry.tip),
    ...state.positionDistributionSettings.map((entry) => entry.tip),
  ])).sort((left, right) => left - right);

  refs.settingsTipLegend.innerHTML = tipValues.map((tip) => `
    <span class="settings-tip-chip">
      <strong>${tip}</strong>
      <span>${escapeHtml(gradeLabelForTip(tip))}</span>
    </span>
  `).join("");
}

function renderSettingsSummary() {
  refs.settingsSummaryBody.innerHTML = positionLoadSettingRows().map((row) => `
    <tr>
      <td>${escapeHtml(row.label)}</td>
      <td>${escapeHtml(fmt(row.setting?.[row.field] ?? 0))}</td>
    </tr>
  `).join("");
}

function renderPositionLoadsTable() {
  refs.positionLoadsTableBody.innerHTML = positionLoadSettingRows().map((row) => `
    <tr data-id="${row.setting?.id ?? ""}" data-setting-field="${row.field}">
      <td class="settings-tip-cell">
        <strong>${escapeHtml(row.label)}</strong>
        <span>${escapeHtml(row.hint)}</span>
      </td>
      <td><input data-field="value" type="number" min="0" value="${row.setting?.[row.field] ?? 0}" /></td>
    </tr>
  `).join("");
}

function renderPositionDistributionsTable() {
  const countByTip = new Map<number, { fizic: number; fizicDn: number; fizicDd: number; fizicPlecat: number; vacant: number }>();
  for (const position of state.positions) {
    const tip = normalizeGradeTip(position.gradeCode);
    if (!tip) continue;
    const counts = countByTip.get(tip) ?? { fizic: 0, fizicDn: 0, fizicDd: 0, fizicPlecat: 0, vacant: 0 };
    if (isVacantPosition(position)) counts.vacant++;
    else if (isDepartedPosition(position)) counts.fizicPlecat++;
    else {
      counts.fizic++;
      if ((position.contractType || "DN").toUpperCase() === "DD") counts.fizicDd++;
      else counts.fizicDn++;
    }
    countByTip.set(tip, counts);
  }

  refs.positionDistributionsTableBody.innerHTML = state.positionDistributionSettings.map((entry) => `
    <tr data-id="${entry.id}">
      <td class="settings-tip-cell">
        <strong>${entry.tip}</strong>
        <span>${escapeHtml(gradeLabelForTip(entry.tip))}</span>
      </td>
      <td><input data-field="fizic" type="number" value="${countByTip.get(entry.tip)?.fizic ?? 0}" readonly /></td>
      <td><input data-field="fizicDn" type="number" value="${countByTip.get(entry.tip)?.fizicDn ?? 0}" readonly /></td>
      <td><input data-field="fizicDd" type="number" value="${countByTip.get(entry.tip)?.fizicDd ?? 0}" readonly /></td>
      <td><input data-field="fizicPlecat" type="number" value="${countByTip.get(entry.tip)?.fizicPlecat ?? 0}" readonly /></td>
      <td><input data-field="vacant" type="number" value="${countByTip.get(entry.tip)?.vacant ?? 0}" readonly /></td>
    </tr>
  `).join("");
}

function renderRulesTable() {
  refs.rulesTableBody.innerHTML = state.rules.map((rule) => `
    <tr data-id="${rule.id}">
      <td>${rule.id}</td>
      <td><input data-field="scope" value="${escapeHtml(rule.scope || "")}" /></td>
      <td><input data-field="key" value="${escapeHtml(rule.key)}" /></td>
      <td><input data-field="value" value="${escapeHtml(rule.value || "")}" /></td>
      <td><input data-field="note" value="${escapeHtml(rule.note || "")}" /></td>
      <td class="row-actions"><button class="btn btn-small btn-secondary" data-action="save-rule">Salveaza</button></td>
    </tr>
  `).join("");

  refs.rulesTableBody.querySelectorAll<HTMLButtonElement>('button[data-action="save-rule"]').forEach((button) => {
    button.addEventListener("click", async () => {
      const row = button.closest("tr");
      if (!row) return;
      const id = Number(row.dataset.id);
      const payload = {
        id,
        scope: getRowValue(row, "scope"),
        key: getRowValue(row, "key"),
        value: getRowValue(row, "value"),
        note: getRowValue(row, "note"),
      };
      await sendJSON(`${API_BASE}/rules/${id}`, "PUT", payload);
      refs.settingsMsg.textContent = "Regula salvata.";
      await loadAll();
    });
  });
}

async function saveLegacySettingsTables() {
  const loadRows = Array.from(refs.positionLoadsTableBody.querySelectorAll<HTMLTableRowElement>("tr[data-id]"));
  const updates = new Map<number, PositionLoadSetting>();

  for (const row of loadRows) {
    const id = Number(row.dataset.id);
    const current = entryById(state.positionLoadSettings, id);
    if (!current) continue;
    const next = updates.get(id) ?? { ...current };
    const field = row.dataset.settingField as keyof Pick<PositionLoadSetting, "fizic" | "fizicPlecat" | "vacant">;
    if (field === "fizic" || field === "fizicPlecat" || field === "vacant") {
      next[field] = numberOrNull(getRowValue(row, "value")) ?? 0;
    }
    updates.set(id, next);
  }

  for (const [id, payload] of updates) {
    await sendJSON(`${API_BASE}/settings/position-loads/${id}`, "PUT", payload);
  }
}

function filteredExistingWorkloads(): Workload[] {
  const summaryById = new Map(state.workloadSummary.map((item) => [item.id, item]));
  return statSelectableWorkloads()
    .filter((workload) => {
      const code = (workload.course?.code || "").toLowerCase();
      const name = (workload.course?.name || "").toLowerCase();
      const faculty = (workload.faculty || "").toLowerCase();
      const program = (workload.program || "").toLowerCase();
      const series = (workload.series || "").toLowerCase();
      if (appliedWorkloadCodeFilter && !code.includes(appliedWorkloadCodeFilter)) return false;
      if (appliedWorkloadNameFilter && !name.includes(appliedWorkloadNameFilter)) return false;
      if (appliedWorkloadFacultyFilter && !faculty.includes(appliedWorkloadFacultyFilter)) return false;
      if (appliedWorkloadProgramFilter && !program.includes(appliedWorkloadProgramFilter)) return false;
      if (appliedWorkloadSeriesFilter && !series.includes(appliedWorkloadSeriesFilter)) return false;
      if (appliedWorkloadYearFilter && String(workload.yearOfStudy ?? "") !== appliedWorkloadYearFilter) return false;
      if (appliedWorkloadSemFilter && String(workload.sem ?? "") !== appliedWorkloadSemFilter) return false;
      return true;
    })
    .sort((left, right) =>
      displayFaculty(left.faculty).localeCompare(displayFaculty(right.faculty), "ro")
      || (left.yearOfStudy ?? 0) - (right.yearOfStudy ?? 0)
      || (left.sem ?? 0) - (right.sem ?? 0)
      || (left.series || "").localeCompare(right.series || "", "ro")
      || workloadCourseName(left).localeCompare(workloadCourseName(right), "ro")
      || workloadCourseCode(left).localeCompare(workloadCourseCode(right), "ro")
      || (left.totalHours ?? summaryById.get(left.id)?.semConvTotal ?? 0) - (right.totalHours ?? summaryById.get(right.id)?.semConvTotal ?? 0)
      || left.id - right.id
    );
}

function renderWorkloadsTable() {
  const summaryById = new Map(state.workloadSummary.map((item) => [item.id, item]));
  const workloads = filteredExistingWorkloads();
  const totalStandard = workloads.reduce((sum, workload) => sum + (workload.totalHours ?? summaryById.get(workload.id)?.semConvTotal ?? 0), 0);
  const totalPhysical = workloads.reduce((sum, workload) =>
    sum
    + activityHoursForWorkload(workload, "C")
    + activityHoursForWorkload(workload, "S")
    + activityHoursForWorkload(workload, "L")
    + activityHoursForWorkload(workload, "P"), 0);
  refs.existingWorkloadsMsg.textContent = `${workloads.length} workload-uri afisate din ${statSelectableWorkloads().length}. Total ore standard: ${fmt(totalStandard)}. Total ore fizice: ${fmt(totalPhysical)}.`;

  refs.workloadsTableBody.innerHTML = workloads.map((workload) => {
    const summary = summaryById.get(workload.id);
    return `
      <tr data-id="${workload.id}">
        <td>${workload.id}</td>
        <td>${escapeHtml(workload.course?.code || "")}</td>
        <td>${escapeHtml(workloadDisciplineNameForTable(workload))}</td>
        <td>${escapeHtml(displayFaculty(workload.faculty))}</td>
        <td>${escapeHtml(workload.program || "")}</td>
        <td>${escapeHtml(toRoman(workload.yearOfStudy))}</td>
        <td>${escapeHtml(workload.series || "")}</td>
        <td>${escapeHtml(workload.sem ?? "")}</td>
        <td>${escapeHtml(workload.groups ?? "")}</td>
        <td>${escapeHtml(workload.subgroups ?? "")}</td>
        <td>${fmt(workload.totalHours ?? summary?.semConvTotal)}</td>
        <td>${fmt(summary?.weeklyConvTotal)}</td>
        <td class="row-actions">
          <button class="btn btn-small btn-secondary" data-action="edit-workload">Editeaza</button>
          <button class="btn btn-small btn-secondary" data-action="select-workload">Vezi in stat</button>
          <button class="btn btn-small btn-danger" data-action="delete-workload">Sterge</button>
        </td>
      </tr>
    `;
  }).join("");

  refs.workloadsTableBody.querySelectorAll<HTMLButtonElement>("button[data-action]").forEach((button) => {
    button.addEventListener("click", async () => {
      const row = button.closest("tr");
      if (!row) return;
      const id = Number(row.dataset.id);
      if (button.dataset.action === "edit-workload") {
        const workload = state.workloads.find((entry) => entry.id === id);
        if (!workload) return;
        editingExistingWorkloadId = id;
        editingWorkloadDraftId = null;
        fillWorkloadFormFromWorkload(workload);
        refs.workloadFormMsg.textContent = "Workload-ul existent a fost incarcat in constructor. Modifica datele si apasa Salveaza modificarile.";
        byId<HTMLButtonElement>("noteDraftAddBtn").textContent = "Salveaza modificarile";
        byId<HTMLButtonElement>("workloadCreateBtn").textContent = "Salveaza modificarile";
        byId<HTMLSelectElement>("workloadCourseSelect").focus();
        return;
      }
      if (button.dataset.action === "select-workload") {
        selectedWorkloadId = id;
        statWorkspaceMode = "workload";
        refs.allocationWorkloadSelect.value = String(id);
        renderWorkloadAllocationsTable();
        renderStatWorkspace();
        switchView("stat");
        return;
      }
      const linkedPositions = state.allocations
        .filter((allocation) => allocation.workload?.id === id)
        .map((allocation) => displayPositionName(allocation.position))
        .filter((name, index, all) => all.indexOf(name) === index);
      if (linkedPositions.length) {
        const confirmed = window.confirm(`Acest workload are ore in posturile: ${linkedPositions.join(", ")}.\n\nDaca il stergi, aceste ore dispar din posturile respective. Continui?`);
        if (!confirmed) return;
      }
      await deleteEntity(`${API_BASE}/workloads/${id}`, refs.workloadFormMsg, "Intrarea din nota a fost stearsa.");
    });
  });
}

function renderWorkloadDraftTable() {
  const genericMessage = editingWorkloadDraftId
    ? "Editezi o linie existenta din nota. Dupa salvare, randul este actualizat."
    : workloadDraftRows.length
      ? `${workloadDraftRows.length} linii pregatite pentru export sau import.`
      : "Nota in lucru este goala.";
  refs.noteDraftMsg.textContent = noteDraftStatusMessage || genericMessage;

  refs.workloadDraftTableBody.innerHTML = workloadDraftRows.length === 0
    ? `<tr><td colspan="12" class="empty-state-cell">Nu ai inca linii in nota standard.</td></tr>`
    : workloadDraftRows.map((draft, index) => `
      <tr data-draft-id="${draft.id}">
        <td>${index + 1}</td>
        <td>${escapeHtml(draft.courseCode)}</td>
        <td>${escapeHtml(draft.courseName)}</td>
        <td>${escapeHtml(draft.faculty)}</td>
        <td>${escapeHtml(draft.program)}</td>
        <td>${escapeHtml(toRoman(numberOrNull(draft.yearOfStudy)))}</td>
        <td>${escapeHtml(draft.series)}</td>
        <td>${escapeHtml(draft.sem)}</td>
        <td>${escapeHtml(draft.groups)}</td>
        <td>${escapeHtml(draft.subgroups)}</td>
        <td>${escapeHtml(draft.totalHours)}</td>
        <td class="row-actions">
          <button class="btn btn-small btn-secondary" data-action="edit-draft">Editeaza</button>
          <button class="btn btn-small btn-danger" data-action="remove-draft">Sterge</button>
        </td>
      </tr>
    `).join("");

  refs.workloadDraftTableBody.querySelectorAll<HTMLButtonElement>("button[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const row = button.closest("tr");
      if (!row) return;
      const draftId = row.dataset.draftId;
      if (!draftId) return;

      if (button.dataset.action === "edit-draft") {
        const draft = workloadDraftRows.find((entry) => entry.id === draftId);
        if (!draft) return;
        editingWorkloadDraftId = draftId;
        noteDraftStatusMessage = "";
        fillWorkloadFormFromDraft(draft);
        refs.workloadFormMsg.textContent = `Linia ${draft.courseCode || draft.courseName} a fost incarcata in formular pentru editare.`;
        renderWorkloadDraftTable();
        byId<HTMLSelectElement>("workloadCourseSelect").focus();
        return;
      }

      workloadDraftRows = workloadDraftRows.filter((entry) => entry.id !== draftId);
      if (editingWorkloadDraftId === draftId) {
        clearWorkloadBuilderForm();
      }
      noteDraftStatusMessage = "Linia a fost eliminata din nota standard.";
      renderWorkloadDraftTable();
    });
  });
}

function renderSummaryTable() {
  refs.summaryTableBody.innerHTML = state.workloadSummary.map((row) => `
    <tr>
      <td>${escapeHtml(row.courseCode || "")}</td>
      <td>${escapeHtml(row.courseName || "")}</td>
      <td>${escapeHtml(row.sem)}</td>
      <td>${escapeHtml(row.groups ?? "")}</td>
      <td>${escapeHtml(row.subgroups ?? "")}</td>
      <td>${fmt(row.weeklyConvC)}</td>
      <td>${fmt(row.weeklyConvS)}</td>
      <td>${fmt(row.weeklyConvL)}</td>
      <td>${fmt(row.weeklyConvP)}</td>
      <td>${fmt(row.weeklyConvTotal)}</td>
      <td>${fmt(row.semConvTotal)}</td>
    </tr>
  `).join("");
}

function configEntryMap(): Map<string, string> {
  return new Map(state.configEntries.map((entry) => [entry.entryKey, entry.entryValue || ""]));
}

function configEntryValue(key: string): string {
  return configEntryMap().get(key)?.trim() || "";
}

function fmtCompact(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "-";
  const rounded = Math.round(Number(value) * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

function reportAcademicYearLabel(): string {
  const explicit = configEntryValue("academic_year_label");
  if (explicit) return explicit;
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  return month >= 10 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
}

function reportFacultyHeader(): string {
  const explicit = configEntryValue("faculty_name");
  if (explicit) return explicit;
  const faculties = [...new Set(
    state.workloads
      .map((workload) => displayFaculty(workload.faculty))
      .filter(Boolean)
  )];
  if (faculties.length === 1) return `Facultatea ${faculties[0]}`;
  if (faculties.length > 1) return `Facultati / programe: ${faculties.join(", ")}`;
  return "Facultatea";
}

function reportDepartmentHeader(): string {
  return configEntryValue("department_name") || "Departament / Catedra";
}

function reportPreparedBy(): string {
  return configEntryValue("prepared_by") || "Intocmit automat din platforma web";
}

function reportApprovedBy(): string {
  return configEntryValue("approved_by") || "Vizat / aprobat";
}

function orderedPositionsForReport(): Position[] {
  return orderedPositionsForStat();
}

function reportDisplayName(position: Position): string {
  const person = personByPosition(position);
  const baseName = displayPositionName(position);
  const title = person?.title?.trim();
  if (!title || isVacantPosition(position)) return baseName;
  return `${title} ${baseName}`.trim();
}

type PrintableReportRow = {
  sortYear: number;
  sortSeries: string;
  sortDiscipline: string;
  sortSem: number;
  activityType: string;
  discipline: string;
  faculty: string;
  year: string;
  series: string;
  students: string;
  groups: string;
  subgroups: string;
  sem: number;
  physicalHours: number;
  loadUnits: number;
};

function reportRowsForPosition(position: Position) {
  const grouped = new Map<string, PrintableReportRow>();

  state.allocations
    .filter((allocation) => allocation.position?.id === position.id && allocation.workload)
    .forEach((allocation) => {
      const workload = allocation.workload;
      if (!workload) return;
      if (!hasNamedCourse(workload)) return;
      const activityType = (allocation.activityType || "").toUpperCase() || "-";
      const key = `${workload.id}|${activityType}`;
      const current = grouped.get(key) ?? {
        sortYear: workload.yearOfStudy ?? 0,
        sortSeries: workload.series || "",
        sortDiscipline: noteEntryBaseLabel(workload),
        sortSem: workload.sem ?? allocation.sem ?? 0,
        activityType,
        discipline: noteEntryBaseLabel(workload),
        faculty: displayFaculty(workload.faculty) || "-",
        year: toRoman(workload.yearOfStudy) || "-",
        series: workload.series || "-",
        students: workload.students === null || workload.students === undefined ? "-" : String(workload.students),
        groups: workload.groups === null || workload.groups === undefined ? "-" : String(workload.groups),
        subgroups: workload.subgroups === null || workload.subgroups === undefined ? "-" : String(workload.subgroups),
        sem: workload.sem ?? allocation.sem ?? 0,
        physicalHours: 0,
        loadUnits: 0,
      };
      current.physicalHours += allocationPhysicalHours(allocation) ?? 0;
      current.loadUnits += allocationLoadUnits(allocation);
      grouped.set(key, current);
    });

  return [...grouped.values()].sort((left, right) =>
    left.sortYear - right.sortYear
    || left.sortSeries.localeCompare(right.sortSeries, "ro")
    || left.sortDiscipline.localeCompare(right.sortDiscipline, "ro")
    || left.sortSem - right.sortSem
    || left.activityType.localeCompare(right.activityType, "ro")
  );
}

function reportRowHtml(row: PrintableReportRow): string {
  const isCourse = row.activityType === "C";
  const sem1Course = row.sem === 1 && isCourse ? fmtCompact(row.physicalHours) : "-";
  const sem1Ap = row.sem === 1 && !isCourse ? fmtCompact(row.physicalHours) : "-";
  const sem1Media = row.sem === 1 ? fmtCompact(row.loadUnits) : "-";
  const sem2Course = row.sem === 2 && isCourse ? fmtCompact(row.physicalHours) : "-";
  const sem2Ap = row.sem === 2 && !isCourse ? fmtCompact(row.physicalHours) : "-";
  const sem2Media = row.sem === 2 ? fmtCompact(row.loadUnits) : "-";
  const totalDidactic = fmtCompact(row.loadUnits);

  return `
    <tr>
      <td>${escapeHtml(row.activityType)}</td>
      <td>${escapeHtml(row.discipline)}</td>
      <td>${escapeHtml(row.faculty)}</td>
      <td>${escapeHtml(row.year)}</td>
      <td>${escapeHtml(row.series)}</td>
      <td>${escapeHtml(row.students)}</td>
      <td>${escapeHtml(row.groups)}</td>
      <td>${escapeHtml(row.subgroups)}</td>
      <td>${escapeHtml(sem1Course)}</td>
      <td>${escapeHtml(sem1Ap)}</td>
      <td>${escapeHtml(sem1Media)}</td>
      <td>${escapeHtml(sem2Course)}</td>
      <td>${escapeHtml(sem2Ap)}</td>
      <td>${escapeHtml(sem2Media)}</td>
      <td>${escapeHtml(totalDidactic)}</td>
    </tr>
  `;
}

function buildPrintableReportHtml(): string {
  const positions = orderedPositionsForReport();
  const faculty = reportFacultyHeader();
  const department = reportDepartmentHeader();
  const academicYear = reportAcademicYearLabel();
  const preparedBy = reportPreparedBy();
  const approvedBy = reportApprovedBy();

  const blocks = positions.map((position) => {
    const person = personByPosition(position);
    const rows = reportRowsForPosition(position);
    const total = rows.reduce((sum, row) => sum + row.loadUnits, 0);
    const grade = position.gradeCode || person?.gradeCode || "-";
    const title = reportDisplayName(position);
    const tenureYears = person?.tenureYears ?? position.tenureYears ?? 0;
    const titular = person?.holder ? "da" : "nu";

    return `
      <section class="report-position">
        <div class="position-meta">
          <strong>${escapeHtml(title)}</strong>
          <span>Grad: ${escapeHtml(grade)}</span>
          <span>Vechime: ${escapeHtml(String(tenureYears))} ani</span>
          <span>Titular: ${escapeHtml(titular)}</span>
        </div>
        <table class="report-table">
          <thead>
            <tr>
              <th rowspan="2">Tip</th>
              <th rowspan="2">Denumire activitate</th>
              <th rowspan="2">Fac.</th>
              <th rowspan="2">An</th>
              <th rowspan="2">Serie</th>
              <th rowspan="2">Nr. studenti</th>
              <th rowspan="2">Nr. gr.</th>
              <th rowspan="2">Nr. sgr.</th>
              <th colspan="3">Sem. 1</th>
              <th colspan="3">Sem. 2</th>
              <th rowspan="2">Medie ore did.</th>
            </tr>
            <tr>
              <th>Curs</th>
              <th>Ap.</th>
              <th>Medie</th>
              <th>Curs</th>
              <th>Ap.</th>
              <th>Medie</th>
            </tr>
          </thead>
          <tbody>
            ${rows.length
              ? rows.map((row) => reportRowHtml(row)).join("")
              : `<tr><td colspan="15" class="report-empty">Post fara alocari.</td></tr>`}
            <tr class="report-total-row">
              <td colspan="14">Total</td>
              <td>${escapeHtml(fmtCompact(total))}</td>
            </tr>
          </tbody>
        </table>
      </section>
    `;
  }).join("");

  return `<!doctype html>
<html lang="ro">
<head>
  <meta charset="utf-8" />
  <title>Raport stat de functii</title>
  <style>
    @page { size: A4 landscape; margin: 12mm; }
    :root {
      color-scheme: light;
      --ink: #102742;
      --muted: #5f7186;
      --line: #9aadc0;
      --line-strong: #5f7186;
      --surface: #ffffff;
      --accent: #164d6e;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Segoe UI", Calibri, Arial, sans-serif;
      color: var(--ink);
      background: #eef3f9;
    }
    .report-shell {
      max-width: 1380px;
      margin: 0 auto;
      padding: 20px;
      background: var(--surface);
    }
    .report-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-bottom: 16px;
    }
    .report-actions button {
      border: 1px solid #c7d5e4;
      border-radius: 999px;
      background: white;
      color: var(--ink);
      padding: 10px 16px;
      font: inherit;
      cursor: pointer;
    }
    .report-head {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 12px;
      align-items: start;
      margin-bottom: 18px;
      font-size: 14px;
    }
    .report-head p { margin: 0 0 2px; }
    .report-title {
      text-align: center;
      font-size: 22px;
      font-weight: 800;
      margin: 8px 0 18px;
      letter-spacing: 0.02em;
    }
    .report-position {
      margin-bottom: 16px;
      break-inside: avoid;
    }
    .position-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 10px 18px;
      align-items: baseline;
      padding: 6px 8px;
      border: 1px solid var(--line-strong);
      border-bottom: none;
      font-size: 13px;
    }
    .position-meta strong {
      margin-right: auto;
      font-size: 15px;
    }
    .report-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: 12px;
    }
    .report-table th,
    .report-table td {
      border: 1px solid var(--line);
      padding: 4px 6px;
      vertical-align: middle;
      text-align: center;
    }
    .report-table th:nth-child(2),
    .report-table td:nth-child(2) {
      text-align: left;
      width: 18%;
    }
    .report-table thead th {
      background: #f5f8fb;
      font-weight: 700;
    }
    .report-empty {
      text-align: center;
      color: var(--muted);
      padding: 16px 8px;
    }
    .report-total-row td {
      font-weight: 700;
      background: #f8fbff;
    }
    .report-foot {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-top: 28px;
      font-size: 13px;
    }
    .report-foot div {
      padding-top: 14px;
      border-top: 1px solid var(--line);
    }
    @media print {
      body { background: white; }
      .report-shell { padding: 0; max-width: none; }
      .report-actions { display: none; }
    }
  </style>
</head>
<body>
  <div class="report-shell">
    <div class="report-actions">
      <button type="button" onclick="window.print()">Printeaza / Salveaza PDF</button>
      <button type="button" onclick="window.close()">Inchide</button>
    </div>
    <header class="report-head">
      <div>
        <p>${escapeHtml(faculty)}</p>
        <p>${escapeHtml(department)}</p>
      </div>
      <div><p>Anul universitar ${escapeHtml(academicYear)}</p></div>
    </header>
    <div class="report-title">Stat de functii</div>
    ${blocks}
    <footer class="report-foot">
      <div>${escapeHtml(approvedBy)}</div>
      <div>${escapeHtml(preparedBy)}</div>
    </footer>
  </div>
</body>
</html>`;
}

function openPrintableReport() {
  const popup = window.open("", "_blank");
  if (!popup) {
    throw new Error("Browserul a blocat deschiderea ferestrei de raport.");
  }
  popup.document.open();
  popup.document.write(buildPrintableReportHtml());
  popup.document.close();
}

function gradeOrder(): Grade[] {
  return [...state.grades].sort((left, right) => left.id - right.id);
}

function positionsUsedByGrade(): Map<string, number> {
  const usedPositionIds = new Set(
    state.allocations
      .map((allocation) => allocation.position?.id ?? null)
      .filter((value): value is number => value !== null)
  );
  const result = new Map<string, number>();
  state.positions
    .filter((position) => usedPositionIds.has(position.id))
    .forEach((position) => {
      const grade = position.gradeCode || "-";
      result.set(grade, (result.get(grade) || 0) + 1);
    });
  return result;
}

function renderOptimizeResultBox() {
  refs.optimizeBox.classList.remove("is-error", "is-busy");

  if (optimizeRunning) {
    refs.optimizeBox.classList.add("is-busy");
    refs.optimizeBox.innerHTML = `
      <p class="supporting">
        Rulez optimizarea pe baza workload-urilor, posturilor si setarilor curente.
        Dupa finalizare, solutia ramane vizibila direct in acest tab.
      </p>
    `;
    return;
  }

  if (optimizeLastError) {
    refs.optimizeBox.classList.add("is-error");
    refs.optimizeBox.innerHTML = `
      <strong>Eroare la optimizare</strong>
      <p class="supporting">${escapeHtml(optimizeLastError)}</p>
    `;
    return;
  }

  const currentUsedPositions = new Set(
    state.allocations
      .map((allocation) => allocation.position?.id ?? null)
      .filter((value): value is number => value !== null)
  ).size;

  const allocations = optimizeLastResult?.allocations ?? state.allocations.length;
  const positionsUsed = optimizeLastResult?.positionsUsed ?? currentUsedPositions;
  const algorithm = optimizeLastResult?.algorithm
    ? optimizeLastResult.algorithm.replaceAll("_", " ").toLowerCase()
    : null;
  const extraStats = optimizeLastResult
    ? [
        ["Algoritm", algorithm || "-"],
        ["Status", optimizeLastResult.status || "-"],
        ["Posturi vacante create", String(optimizeLastResult.createdVacantPositions ?? "-")],
        ["Alocari automate create", String(optimizeLastResult.createdAutoAllocations ?? "-")],
        ["Split-uri penalizate", String(optimizeLastResult.splitPenalty ?? "-")],
        ["Noduri vizitate", String(optimizeLastResult.visitedNodes ?? "-")],
      ]
    : [];
  const note = optimizeLastMessage || (
    state.allocations.length
      ? "Aceasta este solutia curenta din baza. Poti rerula optimizarea daca ai modificat nota de sarcini, posturile sau setarile."
      : "Nu exista inca o solutie generata. Dupa rulare, rezultatul ramane disponibil aici si se reflecta apoi in Stat de functii."
  );

  refs.optimizeBox.innerHTML = `
    <div class="preview-grid">
      <div><span>Alocari create</span><strong>${escapeHtml(String(allocations))}</strong></div>
      <div><span>Posturi folosite</span><strong>${escapeHtml(String(positionsUsed))}</strong></div>
      ${extraStats.map(([label, value]) => `
        <div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>
      `).join("")}
    </div>
    <p class="supporting">${escapeHtml(note)}</p>
  `;
}

function renderOptimizePanel() {
  const config = configEntryMap();
  refs.optimizeFormula.textContent = config.get("f") || "-";

  const params = [
    ["Nr ore calculate", config.get("nr_ore_calculate") || "-"],
    ["Var explicite", config.get("var_explicite") || "-"],
    ["Var implicite", config.get("var_implicite") || "-"],
    ["Nr iteratii", config.get("nr_iteratii") || "-"],
    ["Val max F", config.get("max_f") || "-"],
    ["Beta", config.get("beta") || "-"],
  ];
  refs.optimizeParams.innerHTML = params.map(([label, value]) => `
    <div class="optimize-param-card">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </div>
  `).join("");

  const constraintIndexes = Array.from({ length: 15 }, (_, index) => index + 1)
    .filter((index) => {
      const g = (config.get(`g${index}`) || "").trim();
      const h = (config.get(`h${index}`) || "").trim();
      return !(index === 5) && !!(g || h) && !(g === "0" && h === "0");
    });
  refs.optimizeConstraintsBody.innerHTML = constraintIndexes.map((index) => `
    <tr>
      <td>${escapeHtml(config.get(`g${index}`) || "-")}</td>
      <td>x${index}</td>
      <td>${escapeHtml(config.get(`h${index}`) || "-")}</td>
    </tr>
  `).join("") || `<tr><td colspan="3" class="empty-state-cell">Nu exista restrictii configurate.</td></tr>`;

  const implicitRows = Array.from(config.entries())
    .filter(([key, value]) => /^x\d+$/.test(key) && /x/i.test(value))
    .sort((left, right) => Number(left[0].slice(1)) - Number(right[0].slice(1)));
  refs.optimizeImplicitBody.innerHTML = implicitRows.map(([key, value]) => `
    <tr>
      <td>${escapeHtml(key)}</td>
      <td>${escapeHtml(value)}</td>
    </tr>
  `).join("") || `<tr><td colspan="2" class="empty-state-cell">Nu exista variabile implicite.</td></tr>`;

  const usedPositions = new Set(
    state.allocations
      .map((allocation) => allocation.position?.id ?? null)
      .filter((value): value is number => value !== null)
  ).size;
  const runStats = [
    ["Workload-uri", String(state.workloads.length)],
    ["Chunk-uri alocate", String(state.allocations.length)],
    ["Posturi totale", String(state.positions.length)],
    ["Posturi folosite", String(usedPositions)],
  ];
  refs.optimizeRunStats.innerHTML = runStats.map(([label, value]) => `
    <div class="optimize-stat-card">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </div>
  `).join("");

  const grades = gradeOrder();
  refs.optimizeInitialBody.innerHTML = grades.map((grade, index) => `
    <tr>
      <td>x${index + 1} - ${escapeHtml(grade.code)}</td>
      <td>${escapeHtml(config.get(`x${index + 1}`) || "0")}</td>
    </tr>
  `).join("");

  const usedByGrade = positionsUsedByGrade();
  refs.optimizeSolutionBody.innerHTML = grades.map((grade, index) => `
    <tr>
      <td>x${index + 1} - ${escapeHtml(grade.code)}</td>
      <td>${escapeHtml(String(usedByGrade.get(grade.code) || 0))}</td>
    </tr>
  `).join("");
  renderOptimizeResultBox();
}

function renderValidationList() {
  if (!state.validations.length) {
    refs.validationList.innerHTML = `<div class="issue issue-ok">Nu exista probleme raportate.</div>`;
    return;
  }

  refs.validationList.innerHTML = state.validations.map((issue) => `
    <article class="issue ${issue.severity === "ERROR" ? "issue-error" : "issue-warn"}">
      <div class="issue-head"><strong>${escapeHtml(issue.severity)}</strong><span>${escapeHtml(issue.courseCode || "-")}</span></div>
      <p>${escapeHtml(issue.message)}</p>
    </article>
  `).join("");
}

function renderPositionsTable() {
  refs.statPositionSearch.value = statPositionSearchQuery;
  const query = statPositionSearchQuery.trim().toLowerCase();
  const ordered = orderedPositionsForStat();
  const filtered = ordered.filter((position) => {
    if (!query) return true;
    return [
      displayPositionName(position),
      position.gradeCode || "",
      position.status || "",
      position.type || "",
    ].join(" ").toLowerCase().includes(query);
  });

  refs.positionsTableBody.innerHTML = filtered.map((position) => `
    <tr data-id="${position.id}" draggable="true" class="${position.id === selectedPositionId ? "is-selected" : ""}">
      <td>${statPositionNumber(position.id) ?? "-"}</td>
      <td>${escapeHtml(displayPositionName(position))}</td>
      <td>${escapeHtml(position.gradeCode || "-")}</td>
    </tr>
  `).join("") || `<tr><td colspan="3" class="empty-state-cell">Nu exista posturi care sa corespunda filtrului.</td></tr>`;

  refs.positionsTableBody.querySelectorAll<HTMLTableRowElement>("tr[data-id]").forEach((row) => {
    row.addEventListener("dragstart", (event) => {
      event.dataTransfer?.setData("text/plain", row.dataset.id || "");
      event.dataTransfer?.setDragImage(row, 12, 12);
    });
    row.addEventListener("dragover", (event) => {
      event.preventDefault();
    });
    row.addEventListener("drop", async (event) => {
      event.preventDefault();
      const draggedId = Number(event.dataTransfer?.getData("text/plain"));
      const targetId = Number(row.dataset.id);
      if (!draggedId || !targetId || draggedId === targetId) return;
      await movePositionTo(draggedId, targetId);
    });
    row.addEventListener("click", () => {
      selectedPositionId = Number(row.dataset.id);
      statWorkspaceMode = "post";
      refs.allocationMsg.textContent = "";
      renderPositionsTable();
      renderAllocationsTable();
      renderWorkloadAllocationsTable();
      renderStatWorkspace();
    });
  });

  const selectedPosition = state.positions.find((position) => position.id === selectedPositionId) ?? null;
  const person = personByPosition(selectedPosition);
  const selectedIndex = selectedPosition ? ordered.findIndex((position) => position.id === selectedPosition.id) : -1;
  refs.positionDetailsBox.innerHTML = selectedPosition ? `
    <h4>Detalii post selectat</h4>
    <dl class="stat-detail-list">
      <div><dt>Nr. post</dt><dd>${escapeHtml(String(statPositionNumber(selectedPosition.id) ?? "-"))}</dd></div>
      <div><dt>Nume</dt><dd>${escapeHtml(displayPositionName(selectedPosition))}</dd></div>
      <div><dt>Grad</dt><dd>${escapeHtml(selectedPosition.gradeCode || "-")}</dd></div>
      <div><dt>Titlu</dt><dd>${escapeHtml(person?.title || "-")}</dd></div>
      <div><dt>Vechime</dt><dd>${escapeHtml(String(person?.tenureYears ?? selectedPosition.tenureYears ?? "-"))}</dd></div>
      <div><dt>Durata contract</dt><dd><select id="selectedPositionContract" class="inline-select"><option value="DN" ${(selectedPosition.contractType || "DN").toUpperCase() !== "DD" ? "selected" : ""}>DN</option><option value="DD" ${(selectedPosition.contractType || "").toUpperCase() === "DD" ? "selected" : ""}>DD</option></select></dd></div>
      <div><dt>Titular</dt><dd>${person?.holder ? "da" : "nu"}</dd></div>
      <div><dt>Plecat</dt><dd>${person?.departed ? "da" : "nu"}</dd></div>
      <div><dt>Vacant</dt><dd>${isVacantPosition(selectedPosition) ? "da" : "nu"}</dd></div>
      <div><dt>ID post</dt><dd>${selectedPosition.id}</dd></div>
    </dl>
  ` : `
    <h4>Detalii post selectat</h4>
    <p class="supporting">Alege un post din lista pentru a vedea detaliile personale si starea lui curenta.</p>
  `;

  refs.statPositionUpBtn.disabled = !selectedPosition || selectedIndex <= 0;
  refs.statPositionDownBtn.disabled = !selectedPosition || selectedIndex < 0 || selectedIndex >= ordered.length - 1;
  refs.statDeletePositionBtn.disabled = !selectedPosition;
  refs.statClearPositionBtn.disabled = !selectedPosition;

  document.getElementById("selectedPositionContract")?.addEventListener("change", async (event) => {
    if (!selectedPosition) return;
    const contractType = (event.target as HTMLSelectElement).value;
    try {
      await sendJSON(`${API_BASE}/positions/${selectedPosition.id}`, "PUT", { ...selectedPosition, contractType });
      refs.positionOrderMsg.textContent = "Durata contractului a fost actualizata.";
      await loadAll();
    } catch (error) {
      refs.positionOrderMsg.textContent = errorMessage(error, "Nu am putut actualiza durata contractului.");
      console.error(error);
    }
  });
}

function allocationsForSelectedPosition(): Allocation[] {
  return state.allocations
    .filter((allocation) => allocation.position?.id === selectedPositionId)
    .sort((a, b) => (a.sortIndex ?? Number.MAX_SAFE_INTEGER) - (b.sortIndex ?? Number.MAX_SAFE_INTEGER) || a.id - b.id);
}

function isDoctoralWorkload(workload: Workload | null | undefined): boolean {
  const label = [
    workload?.course?.name || "",
    workload?.course?.code || "",
    workload?.course?.cycle || "",
  ].join(" ").toLowerCase();
  return label.includes("doctorat") || label.includes("conducere") || /\bdr\b/.test(label);
}

function activitySortRank(workload: Workload | null | undefined, activityType: string): number {
  if (isDoctoralWorkload(workload)) return 3;
  return (activityType || "").toUpperCase() === "C" ? 0 : 1;
}

type PositionAllocationGroup = {
  key: string;
  workloadId: number | null;
  activityType: "C" | "S" | "L" | "P";
  workload: Workload | null;
  allocations: Allocation[];
  sortIndex: number;
  physicalHours: number;
  loadUnits: number;
};

function positionAllocationGroups(): PositionAllocationGroup[] {
  const groups = new Map<string, PositionAllocationGroup>();
  allocationsForSelectedPosition().forEach((allocation) => {
    const workload = allocation.workload ?? null;
    const activityType = ((allocation.activityType || "C").toUpperCase() as "C" | "S" | "L" | "P");
    const key = `${workload?.id ?? "none"}|${activityType}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        workloadId: workload?.id ?? null,
        activityType,
        workload,
        allocations: [],
        sortIndex: allocation.sortIndex ?? Number.MAX_SAFE_INTEGER,
        physicalHours: 0,
        loadUnits: 0,
      });
    }
    const group = groups.get(key)!;
    group.allocations.push(allocation);
    group.sortIndex = Math.min(group.sortIndex, allocation.sortIndex ?? Number.MAX_SAFE_INTEGER);
    group.physicalHours += allocationPhysicalHours(allocation) ?? 0;
    group.loadUnits += allocationLoadUnits(allocation);
  });

  return [...groups.values()].sort((left, right) =>
    activitySortRank(left.workload, left.activityType) - activitySortRank(right.workload, right.activityType)
    || (left.workload?.yearOfStudy ?? 0) - (right.workload?.yearOfStudy ?? 0)
    || (left.workload?.sem ?? 0) - (right.workload?.sem ?? 0)
    || (left.workload?.series || "").localeCompare(right.workload?.series || "", "ro")
    || noteEntryBaseLabel(left.workload).localeCompare(noteEntryBaseLabel(right.workload), "ro")
    || left.activityType.localeCompare(right.activityType, "ro")
    || left.sortIndex - right.sortIndex
  );
}

function renderAllocationsTable() {
  const selectedPosition = state.positions.find((position) => position.id === selectedPositionId) ?? null;
  const allocationGroups = positionAllocationGroups();
  const currentLoad = positionLoadUnits(selectedPosition?.id);
  const cap = positionWeeklyCap(selectedPosition);

  refs.statSelectedName.textContent = selectedPosition ? displayPositionName(selectedPosition) : "Alege un post";
  refs.statSelectedGrade.textContent = selectedPosition?.gradeCode || "-";
  refs.statSelectedLoad.textContent = fmt(currentLoad);
  refs.statSelectedCap.textContent = fmt(cap);
  const isOverloaded = Boolean(selectedPosition) && cap > 0 && currentLoad > cap + 0.0001;
  refs.statSelectedLoad.classList.toggle("is-overload", isOverloaded);
  refs.statSelectedLoad.parentElement?.classList.toggle("is-overload", isOverloaded);

  refs.allocationMeta.textContent = selectedPosition
    ? `Post selectat: ${displayPositionName(selectedPosition)} | Grad: ${selectedPosition.gradeCode || "-"} | Incarcare curenta: ${fmt(currentLoad)} | Incarcare maxima: ${fmt(cap)}${isOverloaded ? " | ATENTIE: depasire de incarcare" : ""}`
    : "Alege un post din tabelul de mai sus pentru a vedea alocarile.";

  if (!selectedPosition) {
    refs.allocationsTableBody.innerHTML = `<tr><td colspan="9">Nu exista post selectat.</td></tr>`;
    byId<HTMLButtonElement>("saveAllocationOrderBtn").disabled = true;
    return;
  }

  if (!allocationGroups.length) {
    refs.allocationsTableBody.innerHTML = `<tr><td colspan="9">Postul selectat nu are alocari.</td></tr>`;
    byId<HTMLButtonElement>("saveAllocationOrderBtn").disabled = true;
    return;
  }

  byId<HTMLButtonElement>("saveAllocationOrderBtn").disabled = false;

  refs.allocationsTableBody.innerHTML = allocationGroups.map((group) => `
    <tr
      data-key="${escapeHtml(group.key)}"
      data-workload-id="${group.workloadId ?? ""}"
      data-activity-type="${escapeHtml(group.activityType)}"
      class="${group.workloadId === selectedWorkloadId && group.activityType === selectedStatActivityType ? "is-selected" : ""}"
    >
      <td>${escapeHtml(group.activityType)}</td>
      <td>${escapeHtml(noteEntryBaseLabel(group.workload))}</td>
      <td>${escapeHtml(workloadYearSeries(group.workload))}</td>
      <td>${escapeHtml(group.workload?.groups ?? "")}</td>
      <td>${escapeHtml(group.workload?.subgroups ?? "")}</td>
      <td>${escapeHtml(`${fmt(group.physicalHours)} ore ${activityLabel(group.activityType)}`)}</td>
      <td>${fmt(group.loadUnits)}</td>
      <td class="row-actions order-actions">
        <button class="btn btn-small btn-ghost" data-action="move-allocation-up">Sus</button>
        <button class="btn btn-small btn-ghost" data-action="move-allocation-down">Jos</button>
      </td>
      <td class="row-actions">
        <button class="btn btn-small btn-danger" data-action="clear-allocation">Sterge</button>
      </td>
    </tr>
  `).join("");

  refs.allocationsTableBody.querySelectorAll<HTMLTableRowElement>("tr[data-key]").forEach((row) => {
    row.addEventListener("click", (event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("button")) return;
      const workloadId = row.dataset.workloadId ? Number(row.dataset.workloadId) : null;
      const activityType = (row.dataset.activityType || "C") as "C" | "S" | "L" | "P";
      const workload = workloadId !== null ? state.workloads.find((entry) => entry.id === workloadId) ?? null : null;
      if (workloadId !== null && hasNamedCourse(workload)) {
        selectedWorkloadId = workloadId;
        selectedStatActivityType = activityType;
        statWorkspaceMode = "workload";
        refs.allocationWorkloadSelect.value = String(workloadId);
        refs.workloadAllocationMsg.textContent = "";
        renderAllocationsTable();
        renderWorkloadAllocationsTable();
        renderStatWorkspace();
      }
    });
  });

  refs.allocationsTableBody.querySelectorAll<HTMLButtonElement>("button[data-action]").forEach((button) => {
    button.addEventListener("click", async () => {
      const row = button.closest("tr");
      if (!row) return;
      const key = row.dataset.key || "";
      const action = button.dataset.action;
      if (action === "move-allocation-up") {
        moveAllocationGroup(key, -1);
        return;
      }
      if (action === "move-allocation-down") {
        moveAllocationGroup(key, 1);
        return;
      }
      refs.allocationMsg.textContent = "Sterg alocarea...";
      try {
        const targetGroup = allocationGroups.find((group) => group.key === key);
        if (!targetGroup) return;
        await Promise.all(targetGroup.allocations.map((allocation) => sendJSON(`${API_BASE}/allocations/${allocation.id}/clear`, "POST")));
        refs.allocationMsg.textContent = "Alocarea a fost stearsa.";
        await loadAll();
      } catch (error) {
        refs.allocationMsg.textContent = "Nu am putut sterge alocarea.";
        console.error(error);
      }
    });
  });
}

function workloadLabel(workload: Workload | null | undefined): string {
  if (!workload) return "-";
  return noteEntryLabel(workload);
}

function allocationsForSelectedWorkload(): Allocation[] {
  return state.allocations
    .filter((allocation) => allocation.workload?.id === selectedWorkloadId)
    .sort((a, b) => (a.sortIndex ?? Number.MAX_SAFE_INTEGER) - (b.sortIndex ?? Number.MAX_SAFE_INTEGER) || a.id - b.id);
}

type WorkloadAllocationGroup = {
  positionId: number | null;
  positionLabel: string;
  personLabel: string;
  gradeLabel: string;
  allocations: Allocation[];
  sortIndex: number;
  typesLabel: string;
  hoursLabel: string;
  media: number;
};

function workloadAllocationGroups(): WorkloadAllocationGroup[] {
  const groups = new Map<string, WorkloadAllocationGroup>();
  allocationsForSelectedWorkload().forEach((allocation) => {
    const positionId = allocation.position?.id ?? null;
    const key = String(positionId ?? `vacant-${allocation.id}`);
    const position = positionId !== null ? state.positions.find((item) => item.id === positionId) : undefined;
    if (!groups.has(key)) {
      groups.set(key, {
        positionId,
        positionLabel: position?.gradeCode || position?.type || "-",
        personLabel: position ? displayPositionName(position) : "Vacant",
        gradeLabel: position?.gradeCode || position?.type || "-",
        allocations: [],
        sortIndex: allocation.sortIndex ?? Number.MAX_SAFE_INTEGER,
        typesLabel: "",
        hoursLabel: "",
        media: 0,
      });
    }
    const group = groups.get(key)!;
    group.allocations.push(allocation);
    group.sortIndex = Math.min(group.sortIndex, allocation.sortIndex ?? Number.MAX_SAFE_INTEGER);
  });

  return [...groups.values()]
    .map((group) => {
      const typeParts = group.allocations
        .map((allocation) => (allocation.activityType || "").toUpperCase())
        .filter((value, index, array) => array.indexOf(value) === index);
      const parts = group.allocations.reduce((acc, allocation) => {
        const type = (allocation.activityType || "").toUpperCase() || "-";
        const hours = allocationPhysicalHours(allocation) ?? 0;
        acc.set(type, (acc.get(type) ?? 0) + hours);
        return acc;
      }, new Map<string, number>());
      const hoursLabel = [...parts.entries()]
        .sort((left, right) => left[0].localeCompare(right[0], "ro"))
        .map(([type, hours]) => `${type} ${fmt(hours)}`)
        .join(", ");
      const media = group.allocations.reduce((sum, allocation) => sum + allocationLoadUnits(allocation), 0);
      return { ...group, typesLabel: typeParts.join(", "), hoursLabel, media };
    })
    .sort((left, right) =>
      (statPositionNumber(left.positionId) ?? Number.MAX_SAFE_INTEGER) - (statPositionNumber(right.positionId) ?? Number.MAX_SAFE_INTEGER)
      || left.sortIndex - right.sortIndex
      || (left.positionId ?? Number.MAX_SAFE_INTEGER) - (right.positionId ?? Number.MAX_SAFE_INTEGER)
    );
}

function renderWorkloadAllocationsTable() {
  const selectedWorkload = selectedNoteEntry();
  ensureSelectedStatActivityType(selectedWorkload);
  const groups = workloadAllocationGroups();
  const selectedPosition = state.positions.find((position) => position.id === selectedPositionId) ?? null;
  const totalForType = activityHoursForWorkload(selectedWorkload, selectedStatActivityType);
  const remainingForType = availableHoursForSelectedActivity();
  const freeForType = statFreeHoursForSelectedActivity();
  const summaryByType = (activityType: "C" | "S" | "L" | "P") => {
    const total = activityHoursForWorkload(selectedWorkload, activityType);
    const weekly = weeklyHoursForWorkload(selectedWorkload, activityType);
    const allocated = allocatedPhysicalHoursForWorkload(selectedWorkload?.id ?? null, activityType);
    const remaining = Math.max(total - allocated, 0);
    return `
      <div><dt>${activityLabel(activityType)}</dt><dd>${fmt(weekly)} / sapt. | ${fmt(total)} total | ${fmt(allocated)} alocate | ${fmt(remaining)} ramase</dd></div>
    `;
  };

  refs.workloadAllocationMeta.textContent = selectedWorkload
    ? `Intrare selectata din nota: ${workloadLabel(selectedWorkload)} | An/serie: ${workloadYearSeries(selectedWorkload)} | Grupe: ${selectedWorkload.groups ?? "-"} | Semigrupe: ${selectedWorkload.subgroups ?? "-"}`
    : "Alege o disciplina exacta din nota pentru a vedea persoanele alocate pe materia respectiva.";
  refs.statSituationName.textContent = selectedWorkload
    ? `Materia selectata: ${workloadLabel(selectedWorkload)}`
    : "";

  refs.statActivityButtons.querySelectorAll<HTMLButtonElement>("button[data-activity]").forEach((button) => {
    const activity = (button.dataset.activity || "C") as "C" | "S" | "L" | "P";
    button.classList.toggle("btn-primary", activity === selectedStatActivityType);
    button.classList.toggle("btn-ghost", activity !== selectedStatActivityType);
    button.disabled = activityHoursForWorkload(selectedWorkload, activity) <= 0;
  });

  refs.statAvailableHours.textContent = fmt(remainingForType);
  refs.statTotalHours.textContent = fmt(totalForType);
  refs.statHoursToAdd.innerHTML = statHourOptions(remainingForType)
    .map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`)
    .join("");
  refs.statHoursToAdd.disabled = !selectedWorkload || remainingForType <= 0;
  refs.statAddHoursBtn.disabled = !selectedWorkload || !selectedPosition || remainingForType <= 0;

  refs.statWorkloadDetails.innerHTML = selectedWorkload ? `
    <h4>Detalii disciplina</h4>
    <dl class="stat-detail-list">
      <div><dt>An / Serie</dt><dd>${escapeHtml(workloadYearSeries(selectedWorkload))}</dd></div>
      <div><dt>Nr studenti</dt><dd>${escapeHtml(String(selectedWorkload.students ?? "-"))}</dd></div>
      <div><dt>Nr grupe</dt><dd>${escapeHtml(String(selectedWorkload.groups ?? "-"))}</dd></div>
      <div><dt>Nr semigrupe</dt><dd>${escapeHtml(String(selectedWorkload.subgroups ?? "-"))}</dd></div>
      ${summaryByType("C")}
      ${summaryByType("S")}
      ${summaryByType("L")}
      ${summaryByType("P")}
    </dl>
    <p class="supporting">
      Post selectat: ${escapeHtml(selectedPosition ? displayPositionName(selectedPosition) : "niciun post selectat")} | Tip curent: ${escapeHtml(selectedStatActivityType)} |
      Ore ramase pe disciplina: ${escapeHtml(fmt(remainingForType))} | Ore libere pe post inainte de cap: ${escapeHtml(fmt(freeForType))}
    </p>
  ` : `
    <h4>Detalii disciplina</h4>
    <p class="supporting">Alege o disciplina exacta din nota de sarcini pentru a vedea situatia ei si pentru a adauga ore.</p>
  `;

  if (!selectedWorkload) {
    refs.workloadAllocationsTableBody.innerHTML = `<tr><td colspan="8">Nu exista o disciplina selectata din nota.</td></tr>`;
    byId<HTMLButtonElement>("saveWorkloadAllocationOrderBtn").disabled = true;
    return;
  }

  if (!groups.length) {
    refs.workloadAllocationsTableBody.innerHTML = `<tr><td colspan="8">Disciplina selectata nu are inca alocari.</td></tr>`;
    byId<HTMLButtonElement>("saveWorkloadAllocationOrderBtn").disabled = true;
    return;
  }

  byId<HTMLButtonElement>("saveWorkloadAllocationOrderBtn").disabled = false;

  refs.workloadAllocationsTableBody.innerHTML = groups.map((group, index) => {
    const firstAllocation = group.allocations[0];
    return `
      <tr
        data-position-id="${group.positionId ?? ""}"
        data-first-allocation-id="${firstAllocation.id}"
        data-first-activity-type="${escapeHtml((firstAllocation.activityType || "").toUpperCase())}"
        class="${group.positionId !== null && group.positionId === selectedPositionId ? "is-selected" : ""}"
      >
        <td>${index + 1}</td>
        <td>${escapeHtml(group.personLabel)}</td>
        <td>${escapeHtml(group.typesLabel)}</td>
        <td>${escapeHtml(group.gradeLabel)}</td>
        <td>${escapeHtml(group.hoursLabel)}</td>
        <td>${fmt(group.media)}</td>
        <td class="row-actions order-actions">
          <button class="btn btn-small btn-ghost" data-action="move-workload-up">Sus</button>
          <button class="btn btn-small btn-ghost" data-action="move-workload-down">Jos</button>
        </td>
        <td class="row-actions">
          <button class="btn btn-small btn-danger" data-action="clear-workload-allocation">Sterge titular</button>
        </td>
      </tr>
    `;
  }).join("");

  refs.workloadAllocationsTableBody.querySelectorAll<HTMLTableRowElement>("tr[data-first-allocation-id]").forEach((row) => {
    row.addEventListener("click", (event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("button")) return;
      const positionId = row.dataset.positionId ? Number(row.dataset.positionId) : null;
      const activityType = (row.dataset.firstActivityType || "C") as "C" | "S" | "L" | "P";
      if (positionId !== null) {
        selectedPositionId = positionId;
        selectedStatActivityType = activityType;
        statWorkspaceMode = "post";
        refs.allocationMsg.textContent = "";
        renderPositionsTable();
        renderAllocationsTable();
        renderWorkloadAllocationsTable();
        renderStatWorkspace();
      }
    });
  });

  refs.workloadAllocationsTableBody.querySelectorAll<HTMLButtonElement>("button[data-action]").forEach((button) => {
    button.addEventListener("click", async () => {
      const row = button.closest("tr");
      if (!row) return;
      const positionId = row.dataset.positionId ? Number(row.dataset.positionId) : null;
      const action = button.dataset.action;
      if (action === "move-workload-up") {
        moveWorkloadAllocationGroup(positionId, -1);
        return;
      }
      if (action === "move-workload-down") {
        moveWorkloadAllocationGroup(positionId, 1);
        return;
      }
      refs.workloadAllocationMsg.textContent = "Sterg alocarea de pe materie...";
      try {
        const targetGroup = groups.find((group) => group.positionId === positionId);
        if (!targetGroup) return;
        await Promise.all(targetGroup.allocations.map((allocation) => sendJSON(`${API_BASE}/allocations/${allocation.id}/clear`, "POST")));
        refs.workloadAllocationMsg.textContent = "Titularul/alocarea a fost stearsa de pe materie.";
        await loadAll();
      } catch (error) {
        refs.workloadAllocationMsg.textContent = "Nu am putut sterge alocarea de pe materie.";
        console.error(error);
      }
    });
  });
}

function movePosition(id: number, delta: number) {
  const ordered = orderedPositionsForStat();
  const currentIndex = ordered.findIndex((position) => position.id === id);
  if (currentIndex < 0) return;
  const nextIndex = currentIndex + delta;
  if (nextIndex < 0 || nextIndex >= ordered.length) return;
  const reordered = [...ordered];
  const [item] = reordered.splice(currentIndex, 1);
  reordered.splice(nextIndex, 0, item);
  const indexById = new Map(reordered.map((position, index) => [position.id, index + 1]));
  state.positions = state.positions.map((position) => ({
    ...position,
    sortIndex: indexById.get(position.id) ?? position.sortIndex,
  }));
  refs.positionOrderMsg.textContent = "Ordinea posturilor a fost schimbata local. Apasa «Salveaza ordinea».";
  renderPositionsTable();
  renderAllocationsTable();
  renderWorkloadAllocationsTable();
}

async function movePositionTo(id: number, targetId: number) {
  const ordered = orderedPositionsForStat();
  const currentIndex = ordered.findIndex((position) => position.id === id);
  const targetIndex = ordered.findIndex((position) => position.id === targetId);
  if (currentIndex < 0 || targetIndex < 0 || currentIndex === targetIndex) return;

  const reordered = [...ordered];
  const [item] = reordered.splice(currentIndex, 1);
  reordered.splice(targetIndex, 0, item);
  const indexById = new Map(reordered.map((position, index) => [position.id, index + 1]));
  state.positions = state.positions.map((position) => ({
    ...position,
    sortIndex: indexById.get(position.id) ?? position.sortIndex,
  }));
  renderPositionsTable();
  renderAllocationsTable();
  renderWorkloadAllocationsTable();

  try {
    await sendJSON(`${API_BASE}/positions/reorder`, "POST", { orderedPositionIds: reordered.map((position) => position.id) });
    refs.positionOrderMsg.textContent = "Ordinea posturilor a fost salvata.";
    await loadAll();
  } catch (error) {
    refs.positionOrderMsg.textContent = errorMessage(error, "Nu am putut salva ordinea.");
    console.error(error);
  }
}

function moveAllocationGroup(key: string, delta: number) {
  if (!selectedPositionId) return;
  const currentGroups = positionAllocationGroups();
  const currentIndex = currentGroups.findIndex((group) => group.key === key);
  if (currentIndex < 0) return;

  const nextIndex = currentIndex + delta;
  if (nextIndex < 0 || nextIndex >= currentGroups.length) return;

  const reorderedGroups = [...currentGroups];
  const [item] = reorderedGroups.splice(currentIndex, 1);
  reorderedGroups.splice(nextIndex, 0, item);
  const reordered = reorderedGroups.flatMap((group) => group.allocations);

  const otherAllocations = state.allocations.filter((allocation) => allocation.position?.id !== selectedPositionId);
  state.allocations = [
    ...otherAllocations,
    ...reordered.map((allocation, index) => ({ ...allocation, sortIndex: index + 1 })),
  ];

  refs.allocationMsg.textContent = "Ordinea alocarilor a fost schimbata local. Apasa «Salveaza ordinea alocarilor».";
  renderAllocationsTable();
  renderWorkloadAllocationsTable();
}

function moveWorkloadAllocationGroup(positionId: number | null, delta: number) {
  if (!selectedWorkloadId) return;
  const groups = workloadAllocationGroups();
  const currentIndex = groups.findIndex((group) => group.positionId === positionId);
  if (currentIndex < 0) return;

  const nextIndex = currentIndex + delta;
  if (nextIndex < 0 || nextIndex >= groups.length) return;

  const reorderedGroups = [...groups];
  const [item] = reorderedGroups.splice(currentIndex, 1);
  reorderedGroups.splice(nextIndex, 0, item);

  const reorderedAllocations = reorderedGroups.flatMap((group) => group.allocations);
  const otherAllocations = state.allocations.filter((allocation) => allocation.workload?.id !== selectedWorkloadId);
  state.allocations = [...otherAllocations, ...reorderedAllocations.map((allocation, index) => ({ ...allocation, sortIndex: index + 1 }))];

  refs.workloadAllocationMsg.textContent = "Ordinea pe materie a fost schimbata local. Apasa «Salveaza ordinea pe materie».";
  renderWorkloadAllocationsTable();
  renderAllocationsTable();
}

function getRowValue(row: HTMLTableRowElement, field: string): string {
  const input = row.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-field="${field}"]`);
  return input?.value ?? "";
}

function statusBadgeClass(status: string): string {
  switch (status.toUpperCase()) {
    case "VACANT":
      return "is-error";
    case "PLECAT":
      return "is-idle";
    case "TITULAR":
      return "is-ok";
    default:
      return "is-idle";
  }
}

function entryById<T extends { id: number }>(items: T[], id: number): T | undefined {
  return items.find((item) => item.id === id);
}

async function deleteEntity(url: string, target: HTMLElement, successMessage: string) {
  try {
    await sendJSON(url, "DELETE");
    target.textContent = successMessage;
    await loadAll();
  } catch (error) {
    target.textContent = errorMessage(error, "Operatia a esuat.");
    console.error(error);
  }
}

async function withLoading<T>(btn: HTMLButtonElement, fn: () => Promise<T>): Promise<T> {
  btn.classList.add("btn-loading");
  btn.disabled = true;
  try {
    return await fn();
  } finally {
    btn.classList.remove("btn-loading");
    btn.disabled = false;
  }
}

function readInput(id: string): string {
  const node = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null;
  return node?.value?.trim() || "";
}

function selectedWorkloadCourse(): Course | undefined {
  const courseId = numberOrNull(readInput("workloadCourseSelect"));
  return courseId === null ? undefined : state.courses.find((course) => course.id === courseId);
}

function buildWorkloadPayload() {
  const courseId = numberOrNull(readInput("workloadCourseSelect"));
  return {
    course: courseId ? { id: courseId } : null,
    program: readInput("workloadProgram"),
    faculty: readInput("workloadFaculty"),
    series: readInput("workloadSeries"),
    yearOfStudy: numberOrNull(readInput("workloadYear")),
    sem: numberOrNull(readInput("workloadSem")),
    students: numberOrNull(readInput("workloadStudents")),
    groups: numberOrNull(readInput("workloadGroups")),
    subgroups: numberOrNull(readInput("workloadSubgroups")),
    hrsCWeek: numberOrNull(readInput("workloadHrsC")),
    hrsSWeek: numberOrNull(readInput("workloadHrsS")),
    hrsLWeek: numberOrNull(readInput("workloadHrsL")),
    hrsPWeek: numberOrNull(readInput("workloadHrsP")),
    coeffC: numberOrNull(readInput("workloadCoeffC")),
    coeffS: numberOrNull(readInput("workloadCoeffS")),
    coeffL: numberOrNull(readInput("workloadCoeffL")),
    coeffP: numberOrNull(readInput("workloadCoeffP")),
    coeffLanguage: numberOrNull(readInput("workloadCoeffLanguage")),
    coeffExtra: numberOrNull(readInput("workloadCoeffExtra")),
    examType: readInput("workloadExamType"),
    totalHours: numberOrNull(readInput("workloadFormulaTotal")),
  };
}

function workloadDraftKeyFromValues(values: {
  courseCode?: string | null;
  courseName?: string | null;
  faculty?: string | null;
  program?: string | null;
  yearOfStudy?: string | number | null;
  series?: string | null;
  sem?: string | number | null;
  groups?: string | number | null;
  subgroups?: string | number | null;
  hrsCWeek?: string | number | null;
  hrsSWeek?: string | number | null;
  hrsLWeek?: string | number | null;
  hrsPWeek?: string | number | null;
  coeffC?: string | number | null;
  coeffS?: string | number | null;
  coeffL?: string | number | null;
  coeffP?: string | number | null;
  coeffLanguage?: string | number | null;
  coeffExtra?: string | number | null;
}): string {
  return [
    normalizeKey(values.courseCode),
    normalizeKey(values.courseName),
    normalizeKey(values.faculty),
    normalizeKey(values.program),
    normalizeNumberKey(values.yearOfStudy),
    normalizeKey(values.series),
    normalizeNumberKey(values.sem),
    normalizeNumberKey(values.groups),
    normalizeNumberKey(values.subgroups),
    normalizeNumberKey(values.hrsCWeek),
    normalizeNumberKey(values.hrsSWeek),
    normalizeNumberKey(values.hrsLWeek),
    normalizeNumberKey(values.hrsPWeek),
    normalizeNumberKey(values.coeffC),
    normalizeNumberKey(values.coeffS),
    normalizeNumberKey(values.coeffL),
    normalizeNumberKey(values.coeffP),
    normalizeNumberKey(values.coeffLanguage),
    normalizeNumberKey(values.coeffExtra),
  ].join("|");
}

function workloadDraftKeyFromWorkload(workload: Workload): string {
  return workloadDraftKeyFromValues({
    courseCode: workload.course?.code,
    courseName: workload.course?.name,
    faculty: workload.faculty,
    program: workload.program,
    yearOfStudy: workload.yearOfStudy,
    series: workload.series,
    sem: workload.sem,
    groups: workload.groups,
    subgroups: workload.subgroups,
    hrsCWeek: workload.hrsCWeek,
    hrsSWeek: workload.hrsSWeek,
    hrsLWeek: workload.hrsLWeek,
    hrsPWeek: workload.hrsPWeek,
    coeffC: workload.coeffC,
    coeffS: workload.coeffS,
    coeffL: workload.coeffL,
    coeffP: workload.coeffP,
    coeffLanguage: workload.coeffLanguage,
    coeffExtra: workload.coeffExtra,
  });
}

function workloadDraftKeyFromDraft(draft: WorkloadDraftRow): string {
  return workloadDraftKeyFromValues({
    courseCode: draft.courseCode,
    courseName: draft.courseName,
    faculty: draft.faculty,
    program: draft.program,
    yearOfStudy: draft.yearOfStudy,
    series: draft.series,
    sem: draft.sem,
    groups: draft.groups,
    subgroups: draft.subgroups,
    hrsCWeek: draft.hrsCWeek,
    hrsSWeek: draft.hrsSWeek,
    hrsLWeek: draft.hrsLWeek,
    hrsPWeek: draft.hrsPWeek,
    coeffC: draft.coeffC,
    coeffS: draft.coeffS,
    coeffL: draft.coeffL,
    coeffP: draft.coeffP,
    coeffLanguage: draft.coeffLanguage,
    coeffExtra: draft.coeffExtra,
  });
}

function normalizeKey(value: unknown): string {
  return String(value ?? "").trim().toLowerCase();
}

function normalizeNumberKey(value: unknown): string {
  if (value === null || value === undefined || value === "") return "0";
  const parsed = Number(String(value).replace(",", "."));
  if (!Number.isFinite(parsed)) return String(value).trim().toLowerCase();
  return parsed.toString();
}

function workloadDraftId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `draft-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

async function ensureWorkloadPreview(updateMessage = false): Promise<WorkloadSummary> {
  const result = await sendJSON<WorkloadSummary>(`${API_BASE}/workloads/preview`, "POST", buildWorkloadPayload());
  if (!result) throw new Error("Preview indisponibil");
  refs.previewBox.innerHTML = `
    <div class="preview-grid">
      <div><span>Conv C</span><strong>${fmt(result.weeklyConvC)}</strong></div>
      <div><span>Conv S</span><strong>${fmt(result.weeklyConvS)}</strong></div>
      <div><span>Conv L</span><strong>${fmt(result.weeklyConvL)}</strong></div>
      <div><span>Conv P</span><strong>${fmt(result.weeklyConvP)}</strong></div>
      <div><span>Total / sapt.</span><strong>${fmt(result.weeklyConvTotal)}</strong></div>
      <div><span>Total / sem.</span><strong>${fmt(result.semConvTotal)}</strong></div>
    </div>
  `;
  refs.workloadFormulaTotal.value = fmt(result.semConvTotal);
  if (updateMessage) {
    refs.workloadFormMsg.textContent = "Preview calculat.";
  }
  return result;
}

async function buildWorkloadDraftFromForm(): Promise<WorkloadDraftRow | null> {
  const course = selectedWorkloadCourse();
  if (!course) {
    refs.workloadFormMsg.textContent = "Alege mai intai disciplina din nomenclator.";
    return null;
  }

  const faculty = readInput("workloadFaculty");
  const year = readInput("workloadYear");
  const series = readInput("workloadSeries");
  const sem = readInput("workloadSem");
  const groups = readInput("workloadGroups");
  const subgroups = readInput("workloadSubgroups");

  if (!faculty || !year || !series || !sem || !groups || !subgroups) {
    refs.workloadFormMsg.textContent = "Completeaza cel putin facultatea, anul, seria, semestrul, grupele si subgrupele.";
    return null;
  }

  let totalHours = readInput("workloadFormulaTotal");
  if (!totalHours) {
    try {
      const preview = await ensureWorkloadPreview(false);
      totalHours = fmt(preview.semConvTotal);
    } catch (error) {
      refs.workloadFormMsg.textContent = "Nu am putut calcula totalul pentru linia standard.";
      console.error(error);
      return null;
    }
  }

  return {
    id: editingWorkloadDraftId || workloadDraftId(),
    courseId: course.id,
    courseCode: course.code || "",
    courseName: course.name,
    language: course.language || "RO",
    faculty,
    program: readInput("workloadProgram"),
    yearOfStudy: year,
    series,
    sem,
    students: readInput("workloadStudents"),
    groups,
    subgroups,
    hrsCWeek: readInput("workloadHrsC"),
    hrsSWeek: readInput("workloadHrsS"),
    hrsLWeek: readInput("workloadHrsL"),
    hrsPWeek: readInput("workloadHrsP"),
    coeffC: readInput("workloadCoeffC") || "1",
    coeffS: readInput("workloadCoeffS") || "1",
    coeffL: readInput("workloadCoeffL") || "1",
    coeffP: readInput("workloadCoeffP") || "1",
    coeffLanguage: readInput("workloadCoeffLanguage") || "1",
    coeffExtra: readInput("workloadCoeffExtra") || "1",
    examType: readInput("workloadExamType"),
    totalHours,
  };
}

function fillWorkloadFormFromDraft(draft: WorkloadDraftRow) {
  refs.workloadCourseSelect.value = String(draft.courseId);
  byId<HTMLInputElement>("workloadProgram").value = draft.program;
  byId<HTMLInputElement>("workloadFaculty").value = draft.faculty;
  byId<HTMLInputElement>("workloadYear").value = draft.yearOfStudy;
  byId<HTMLInputElement>("workloadSeries").value = draft.series;
  byId<HTMLInputElement>("workloadSem").value = draft.sem;
  byId<HTMLInputElement>("workloadStudents").value = draft.students;
  byId<HTMLInputElement>("workloadGroups").value = draft.groups;
  byId<HTMLInputElement>("workloadSubgroups").value = draft.subgroups;
  byId<HTMLInputElement>("workloadHrsC").value = draft.hrsCWeek;
  byId<HTMLInputElement>("workloadHrsS").value = draft.hrsSWeek;
  byId<HTMLInputElement>("workloadHrsL").value = draft.hrsLWeek;
  byId<HTMLInputElement>("workloadHrsP").value = draft.hrsPWeek;
  byId<HTMLInputElement>("workloadCoeffC").value = draft.coeffC;
  byId<HTMLInputElement>("workloadCoeffS").value = draft.coeffS;
  byId<HTMLInputElement>("workloadCoeffL").value = draft.coeffL;
  byId<HTMLInputElement>("workloadCoeffP").value = draft.coeffP;
  byId<HTMLInputElement>("workloadCoeffLanguage").value = draft.coeffLanguage;
  byId<HTMLInputElement>("workloadCoeffExtra").value = draft.coeffExtra;
  byId<HTMLInputElement>("workloadExamType").value = draft.examType;
  refs.workloadFormulaTotal.value = draft.totalHours;
}

function fillWorkloadFormFromWorkload(workload: Workload) {
  const summary = state.workloadSummary.find((item) => item.id === workload.id);
  refs.workloadCourseSelect.value = workload.course?.id ? String(workload.course.id) : "";
  byId<HTMLInputElement>("workloadProgram").value = workload.program || "";
  byId<HTMLInputElement>("workloadFaculty").value = workload.faculty || "";
  byId<HTMLInputElement>("workloadYear").value = workload.yearOfStudy === null || workload.yearOfStudy === undefined ? "" : String(workload.yearOfStudy);
  byId<HTMLInputElement>("workloadSeries").value = workload.series || "";
  byId<HTMLInputElement>("workloadSem").value = workload.sem === null || workload.sem === undefined ? "" : String(workload.sem);
  byId<HTMLInputElement>("workloadStudents").value = workload.students === null || workload.students === undefined ? "" : String(workload.students);
  byId<HTMLInputElement>("workloadGroups").value = workload.groups === null || workload.groups === undefined ? "" : String(workload.groups);
  byId<HTMLInputElement>("workloadSubgroups").value = workload.subgroups === null || workload.subgroups === undefined ? "" : String(workload.subgroups);
  byId<HTMLInputElement>("workloadHrsC").value = workload.hrsCWeek === null || workload.hrsCWeek === undefined ? "" : String(workload.hrsCWeek);
  byId<HTMLInputElement>("workloadHrsS").value = workload.hrsSWeek === null || workload.hrsSWeek === undefined ? "" : String(workload.hrsSWeek);
  byId<HTMLInputElement>("workloadHrsL").value = workload.hrsLWeek === null || workload.hrsLWeek === undefined ? "" : String(workload.hrsLWeek);
  byId<HTMLInputElement>("workloadHrsP").value = workload.hrsPWeek === null || workload.hrsPWeek === undefined ? "" : String(workload.hrsPWeek);
  byId<HTMLInputElement>("workloadCoeffC").value = workload.coeffC === null || workload.coeffC === undefined ? "" : String(workload.coeffC);
  byId<HTMLInputElement>("workloadCoeffS").value = workload.coeffS === null || workload.coeffS === undefined ? "" : String(workload.coeffS);
  byId<HTMLInputElement>("workloadCoeffL").value = workload.coeffL === null || workload.coeffL === undefined ? "" : String(workload.coeffL);
  byId<HTMLInputElement>("workloadCoeffP").value = workload.coeffP === null || workload.coeffP === undefined ? "" : String(workload.coeffP);
  byId<HTMLInputElement>("workloadCoeffLanguage").value = workload.coeffLanguage === null || workload.coeffLanguage === undefined ? "1" : String(workload.coeffLanguage);
  byId<HTMLInputElement>("workloadCoeffExtra").value = workload.coeffExtra === null || workload.coeffExtra === undefined ? "1" : String(workload.coeffExtra);
  byId<HTMLInputElement>("workloadExamType").value = workload.examType || "";
  refs.workloadFormulaTotal.value = fmt(workload.totalHours ?? summary?.semConvTotal);
}

function clearWorkloadBuilderForm() {
  clearInputs([
    "workloadCourseSelect",
    "workloadProgram",
    "workloadFaculty",
    "workloadYear",
    "workloadSeries",
    "workloadSem",
    "workloadStudents",
    "workloadGroups",
    "workloadSubgroups",
    "workloadHrsC",
    "workloadHrsS",
    "workloadHrsL",
    "workloadHrsP",
    "workloadExamType",
    "workloadCoeffLanguage",
    "workloadCoeffExtra",
  ]);
  syncWorkloadCoeffDefaults(true);
  refs.workloadFormulaTotal.value = "";
  refs.previewBox.innerHTML = "";
  editingWorkloadDraftId = null;
  editingExistingWorkloadId = null;
  byId<HTMLButtonElement>("noteDraftAddBtn").textContent = "Adauga in workload";
  byId<HTMLButtonElement>("workloadCreateBtn").textContent = "Salveaza direct in baza";
}

function workloadPayloadFromDraft(draft: WorkloadDraftRow) {
  return {
    course: { id: draft.courseId },
    program: draft.program,
    faculty: draft.faculty,
    series: draft.series,
    yearOfStudy: numberOrNull(draft.yearOfStudy),
    sem: numberOrNull(draft.sem),
    students: numberOrNull(draft.students),
    groups: numberOrNull(draft.groups),
    subgroups: numberOrNull(draft.subgroups),
    hrsCWeek: numberOrNull(draft.hrsCWeek),
    hrsSWeek: numberOrNull(draft.hrsSWeek),
    hrsLWeek: numberOrNull(draft.hrsLWeek),
    hrsPWeek: numberOrNull(draft.hrsPWeek),
    coeffC: numberOrNull(draft.coeffC),
    coeffS: numberOrNull(draft.coeffS),
    coeffL: numberOrNull(draft.coeffL),
    coeffP: numberOrNull(draft.coeffP),
    coeffLanguage: numberOrNull(draft.coeffLanguage),
    coeffExtra: numberOrNull(draft.coeffExtra),
    examType: draft.examType,
    totalHours: numberOrNull(draft.totalHours),
  };
}

function csvEscape(value: unknown): string {
  const raw = String(value ?? "");
  if (!/[",\n]/.test(raw)) return raw;
  return `"${raw.replaceAll('"', '""')}"`;
}

function draftCsvRow(draft: WorkloadDraftRow): string {
  const row = [
    draft.courseCode,
    draft.courseName,
    draft.faculty,
    draft.program,
    draft.yearOfStudy,
    draft.series,
    draft.sem,
    draft.students,
    draft.groups,
    draft.subgroups,
    draft.hrsCWeek,
    draft.hrsSWeek,
    draft.hrsLWeek,
    draft.hrsPWeek,
    draft.coeffC,
    draft.coeffS,
    draft.coeffL,
    draft.coeffP,
    draft.coeffLanguage,
    draft.coeffExtra,
    draft.examType,
    draft.totalHours,
    draft.language,
  ];
  return row.map(csvEscape).join(",");
}

function workloadCsvRow(workload: Workload): string {
  const summary = state.workloadSummary.find((item) => item.id === workload.id);
  const row = [
    workload.course?.code || "",
    workload.course?.name || "",
    workload.faculty || "",
    workload.program || "",
    workload.yearOfStudy ?? "",
    workload.series || "",
    workload.sem ?? "",
    workload.students ?? "",
    workload.groups ?? "",
    workload.subgroups ?? "",
    workload.hrsCWeek ?? "",
    workload.hrsSWeek ?? "",
    workload.hrsLWeek ?? "",
    workload.hrsPWeek ?? "",
    workload.coeffC ?? "",
    workload.coeffS ?? "",
    workload.coeffL ?? "",
    workload.coeffP ?? "",
    workload.coeffLanguage ?? "",
    workload.coeffExtra ?? "",
    workload.examType || "",
    workload.totalHours ?? summary?.semConvTotal ?? "",
    workload.course?.language || "",
  ];
  return row.map(csvEscape).join(",");
}

function exportPeopleListCsv() {
  const rows = [
    ["grad", "nume", "titlu", "vechime", "contract", "statut"].join(","),
    ...filteredPeople().map((person) => [
      person.gradeCode || "",
      person.fullName,
      person.title || "",
      person.tenureYears ?? "",
      (person.contractType || "DN").toUpperCase() === "DD" ? "DD" : "DN",
      person.status || personStatusFromDraft(personToDraft(person)),
    ].map(csvEscape).join(",")),
  ].join("\n");

  triggerDownload(new Blob([rows], { type: "text/csv;charset=utf-8" }), "lista_personal.csv");
}

function clearInputs(ids: string[]) {
  for (const id of ids) {
    const node = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null;
    if (!node) continue;
    if (node instanceof HTMLInputElement && node.type === "checkbox") {
      node.checked = false;
      continue;
    }
    node.value = "";
  }
}

function optimizerButtons() {
  return [
    byId<HTMLButtonElement>("optimizeBtn"),
    byId<HTMLButtonElement>("optimizeGreedyBtn"),
    refs.statOptimizeBtn,
    refs.statOptimizeGreedyBtn,
  ];
}

function setOptimizerButtonsDisabled(disabled: boolean) {
  optimizerButtons().forEach((btn) => {
    btn.disabled = disabled;
  });
}

async function runOptimizationFromUi(
  button: HTMLButtonElement,
  targetMessage?: HTMLElement,
  algorithm: "backtracking" | "greedy" = "backtracking",
) {
  const label = algorithm === "backtracking" ? "backtracking" : "greedy";
  const endpoint = algorithm === "backtracking" ? "run-backtracking" : "run-greedy";
  if (algorithm === "backtracking") {
    const confirmed = window.confirm(
      "Optimizarea cu backtracking cauta o solutie mai riguroasa, dar poate dura extrem de mult pe seturi mari de date, inclusiv peste 30 de minute.\n\nPornesti optimizarea cu backtracking?"
    );
    if (!confirmed) {
      const message = "Optimizarea cu backtracking a fost anulata.";
      optimizeLastMessage = message;
      optimizeLastError = "";
      if (targetMessage) targetMessage.textContent = message;
      renderOptimizeResultBox();
      return;
    }
  }
  try {
    optimizeRunning = true;
    optimizeLastError = "";
    optimizeLastMessage = "";
    button.disabled = true;
    setOptimizerButtonsDisabled(true);
    if (targetMessage) targetMessage.textContent = `Rulez optimizarea cu ${label}...`;
    renderOptimizeResultBox();

    const response = await fetch(`${API_BASE}/optimize/${endpoint}`, { method: "POST" });
    if (!response.ok) {
      const message = await readApiError(response);
      throw new Error(message);
    }
    const result = await response.json() as OptimizeResult;
    optimizeLastResult = result;
    optimizeLastMessage = `Optimizarea cu ${label} a rulat cu succes. Solutia a fost reincarcata in statul de functii.`;
    if (targetMessage) targetMessage.textContent = optimizeLastMessage;
    await loadAll();
  } catch (error) {
    optimizeLastResult = null;
    optimizeLastMessage = "";
    optimizeLastError = error instanceof Error ? error.message : "Optimizarea a esuat.";
    if (targetMessage) targetMessage.textContent = optimizeLastError;
    renderOptimizeResultBox();
    console.error(error);
  } finally {
    optimizeRunning = false;
    setOptimizerButtonsDisabled(false);
    renderOptimizeResultBox();
  }
}

function bindActions() {
  bindNavigation();

  byId<HTMLButtonElement>("themeToggleBtn").addEventListener("click", () => {
    const nextTheme: ThemeMode = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
  });

  byId<HTMLButtonElement>("courseAddRowBtn").addEventListener("click", () => {
    courseDraft = courseDraft || { name: "", code: "", cycle: "", language: "" };
    refs.courseFormMsg.textContent = "Completeaza randul nou si salveaza-l din tabel.";
    renderCoursesTable();
    refs.coursesTableBody.querySelector<HTMLInputElement>("tr[data-id='new'] input[data-field='name']")?.focus();
  });

  byId<HTMLButtonElement>("courseToggleAdvancedBtn").addEventListener("click", () => {
    courseShowAdvanced = !courseShowAdvanced;
    renderCoursesTable();
  });

  refs.courseSearch.addEventListener("input", () => {
    courseSearchQuery = refs.courseSearch.value.trim();
    renderCoursesTable();
  });

  byId<HTMLButtonElement>("gradeAddRowBtn").addEventListener("click", () => {
    gradeDraft = gradeDraft || { code: "", name: "" };
    refs.gradeFormMsg.textContent = "Completeaza randul nou si salveaza-l din tabel.";
    renderGradesTable();
    refs.gradesTableBody.querySelector<HTMLInputElement>("tr[data-id='new'] input[data-field='code']")?.focus();
  });

  refs.personSearch.addEventListener("input", () => {
    personSearchQuery = refs.personSearch.value.trim();
    renderPeopleTable();
  });

  byId<HTMLButtonElement>("exportPeopleBtn").addEventListener("click", () => {
    exportPeopleListCsv();
    refs.personFormMsg.textContent = "Lista afisata a fost exportata.";
  });

  byId<HTMLButtonElement>("importPeopleBtn").addEventListener("click", () => {
    byId<HTMLInputElement>("importPeopleCsvInput").click();
  });

  byId<HTMLButtonElement>("downloadPeopleTemplateBtn").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = `${API_BASE}/people/import-csv-template`;
    a.download = "lista_personal_template.csv";
    a.click();
  });

  byId<HTMLInputElement>("importPeopleCsvInput").addEventListener("change", async (event) => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    input.value = "";
    const importBtn = byId<HTMLButtonElement>("importPeopleBtn");
    await withLoading(importBtn, async () => {
      try {
        refs.personFormMsg.textContent = "Se importa...";
        const formData = new FormData();
        formData.append("file", file);
        const response = await fetch(`${API_BASE}/people/import-csv`, { method: "POST", body: formData });
        if (!response.ok) throw new Error(await response.text());
        const result = await response.json() as ImportResult;
        refs.personFormMsg.textContent =
          `Importat: ${result.importedCount} persoane, sarite: ${result.duplicateCount}.`;
        await loadAll();
      } catch (error) {
        refs.personFormMsg.textContent = errorMessage(error, "Importul a esuat.");
        console.error(error);
      }
    });
  });

  refs.personTenureMinusBtn.addEventListener("click", async () => {
    const confirmed = window.confirm("Scazi vechimea tuturor persoanelor cu 1 an? Valorile nu coboara sub 0.");
    if (!confirmed) return;
    await sendJSON(`${API_BASE}/people/tenure-adjust?delta=-1`, "POST");
    refs.personFormMsg.textContent = "Vechimea a fost scazuta cu 1 an.";
    await loadAll();
  });

  refs.personTenurePlusBtn.addEventListener("click", async () => {
    const confirmed = window.confirm("Creste vechimea tuturor persoanelor cu 1 an?");
    if (!confirmed) return;
    await sendJSON(`${API_BASE}/people/tenure-adjust?delta=1`, "POST");
    refs.personFormMsg.textContent = "Vechimea a fost crescuta cu 1 an.";
    await loadAll();
  });

  refs.statPositionSearch.addEventListener("input", () => {
    statPositionSearchQuery = refs.statPositionSearch.value.trim();
    renderPositionsTable();
  });

  refs.workloadCourseSelect.addEventListener("change", () => {
    syncWorkloadCoeffDefaults(true);
  });

  byId<HTMLInputElement>("personName").addEventListener("input", (event) => {
    personEditor.fullName = (event.target as HTMLInputElement).value;
  });
  byId<HTMLSelectElement>("personGrade").addEventListener("change", (event) => {
    personEditor.gradeCode = (event.target as HTMLSelectElement).value;
    renderPeopleTable();
  });
  byId<HTMLInputElement>("personTitle").addEventListener("input", (event) => {
    personEditor.title = (event.target as HTMLInputElement).value;
  });
  byId<HTMLInputElement>("personTenure").addEventListener("input", (event) => {
    personEditor.tenureYears = (event.target as HTMLInputElement).value;
  });
  byId<HTMLSelectElement>("personContract").addEventListener("change", (event) => {
    personEditor.contractType = (event.target as HTMLSelectElement).value;
    renderPeopleTable();
  });
  byId<HTMLInputElement>("personHolder").addEventListener("change", (event) => {
    personEditor.holder = (event.target as HTMLInputElement).checked;
    syncPersonCheckboxes("holder");
    renderPeopleTable();
  });
  byId<HTMLInputElement>("personDeparted").addEventListener("change", (event) => {
    personEditor.departed = (event.target as HTMLInputElement).checked;
    syncPersonCheckboxes("departed");
    renderPeopleTable();
  });
  byId<HTMLInputElement>("personVacant").addEventListener("change", (event) => {
    personEditor.vacant = (event.target as HTMLInputElement).checked;
    syncPersonCheckboxes("vacant");
    renderPeopleTable();
  });

  byId<HTMLButtonElement>("personFirstBtn").addEventListener("click", () => {
    const ordered = orderedPeople();
    if (ordered.length) selectPerson(ordered[0].id);
  });
  byId<HTMLButtonElement>("personPrevBtn").addEventListener("click", () => {
    const ordered = orderedPeople();
    const index = ordered.findIndex((person) => person.id === selectedPersonId);
    if (index > 0) selectPerson(ordered[index - 1].id);
  });
  byId<HTMLButtonElement>("personNextBtn").addEventListener("click", () => {
    const ordered = orderedPeople();
    const index = ordered.findIndex((person) => person.id === selectedPersonId);
    if (index >= 0 && index < ordered.length - 1) selectPerson(ordered[index + 1].id);
  });
  byId<HTMLButtonElement>("personLastBtn").addEventListener("click", () => {
    const ordered = orderedPeople();
    if (ordered.length) selectPerson(ordered[ordered.length - 1].id);
  });
  byId<HTMLButtonElement>("personNewBtn").addEventListener("click", () => {
    personDraftMode = true;
    selectedPersonId = null;
    personEditor = emptyPersonDraft();
    refs.personFormMsg.textContent = "Fișa a fost pregătită pentru o persoană nouă.";
    renderPeopleTable();
    byId<HTMLInputElement>("personName").focus();
  });
  byId<HTMLButtonElement>("personCancelBtn").addEventListener("click", () => {
    if (personDraftMode) {
      personDraftMode = false;
      ensureSelectedPerson();
      refs.personFormMsg.textContent = "Modificările neconfirmate au fost anulate.";
      renderPeopleTable();
      return;
    }
    loadSelectedPersonIntoEditor();
    refs.personFormMsg.textContent = "Modificările neconfirmate au fost anulate.";
    renderPeopleTable();
  });
  byId<HTMLButtonElement>("personDeleteBtn").addEventListener("click", async () => {
    if (personDraftMode) {
      personDraftMode = false;
      personEditor = emptyPersonDraft();
      ensureSelectedPerson();
      refs.personFormMsg.textContent = "Persoana nouă a fost eliminată din editor.";
      renderPeopleTable();
      return;
    }
    if (selectedPersonId === null) return;
    const preDeleteOrdered = orderedPeople();
    const preDeleteIndex = preDeleteOrdered.findIndex((p) => p.id === selectedPersonId);
    const personLabel = preDeleteOrdered[preDeleteIndex]?.fullName ?? "persoana selectata";
    if (!window.confirm(`Stergi definitiv pe ${personLabel}? Operatia nu poate fi anulata.`)) return;
    try {
      await sendJSON(`${API_BASE}/people/${selectedPersonId}`, "DELETE");
      refs.personFormMsg.textContent = "Persoana stearsa.";
      selectedPersonId = null;
      await loadAll();
      const postDeleteOrdered = orderedPeople();
      if (postDeleteOrdered.length > 0) {
        const targetIndex = Math.min(Math.max(preDeleteIndex, 0), postDeleteOrdered.length - 1);
        selectedPersonId = postDeleteOrdered[targetIndex].id;
        loadSelectedPersonIntoEditor();
        renderPeopleTable();
      }
    } catch (error) {
      refs.personFormMsg.textContent = errorMessage(error, "Nu am putut sterge persoana.");
      console.error(error);
    }
  });
  byId<HTMLButtonElement>("personSaveBtn").addEventListener("click", async () => {
    try {
      const payload = {
        fullName: personEditor.fullName.trim(),
        gradeCode: personEditor.gradeCode.trim(),
        appointmentCode: personEditor.gradeCode.trim(),
        title: personEditor.title.trim(),
        tenureYears: numberOrNull(personEditor.tenureYears),
        contractType: personEditor.contractType || "DN",
        status: personStatusFromDraft(personEditor),
        holder: personEditor.holder,
        departed: personEditor.departed,
        vacant: personEditor.vacant,
      };
      if (!payload.fullName || !payload.gradeCode) {
        refs.personFormMsg.textContent = "Completeaza cel putin numele si gradul.";
        return;
      }

      if (personDraftMode || selectedPersonId === null) {
        const created = await sendJSON<Person>(`${API_BASE}/people`, "POST", payload);
        personDraftMode = false;
        selectedPersonId = created?.id ?? null;
        refs.personFormMsg.textContent = "Persoana a fost creată.";
      } else {
        await sendJSON(`${API_BASE}/people/${selectedPersonId}`, "PUT", payload);
        refs.personFormMsg.textContent = "Persoana a fost actualizată.";
      }
      await loadAll();
    } catch (error) {
      refs.personFormMsg.textContent = errorMessage(error, "Nu am putut salva persoana.");
      console.error(error);
    }
  });

  byId<HTMLButtonElement>("settingsViewGradesBtn").addEventListener("click", () => {
    switchView("grade");
  });

  byId<HTMLButtonElement>("settingsReloadBtn").addEventListener("click", async () => {
    refs.settingsMsg.textContent = "Reincarc setarile...";
    await loadAll();
    refs.settingsMsg.textContent = "Setarile au fost reincarcate.";
  });

  byId<HTMLButtonElement>("settingsUpdateBtn").addEventListener("click", async () => {
    try {
      refs.gradeFormMsg.textContent = "Actualizez setarile de incarcare...";
      await saveLegacySettingsTables();
      refs.gradeFormMsg.textContent = "Setarile de incarcare au fost actualizate.";
      await loadAll();
    } catch (error) {
      refs.gradeFormMsg.textContent = errorMessage(error, "Nu am putut actualiza setarile de incarcare.");
      console.error(error);
    }
  });

  byId<HTMLButtonElement>("manualCourseCreateBtn").addEventListener("click", async () => {
    try {
      const created = await sendJSON<Course>(`${API_BASE}/courses`, "POST", {
        code: readInput("manualCourseCode"),
        name: readInput("manualCourseName"),
        cycle: readInput("manualCourseCycle"),
        language: readInput("manualCourseLang"),
      });
      refs.manualCourseMsg.textContent = "Materia a fost adaugata in nomenclator.";
      clearInputs(["manualCourseCode", "manualCourseName", "manualCourseCycle", "manualCourseLang"]);
      await loadAll();
      if (created?.id) {
        refs.workloadCourseSelect.value = String(created.id);
        syncWorkloadCoeffDefaults(true);
      }
    } catch (error) {
      refs.manualCourseMsg.textContent = errorMessage(error, "Nu am putut adauga materia.");
      console.error(error);
    }
  });

  byId<HTMLButtonElement>("downloadWorkloadTemplateBtn").addEventListener("click", async () => {
    try {
      refs.uploadMsg.textContent = "Descarc template-ul standard...";
      await downloadWorkloadTemplate();
      refs.uploadMsg.textContent = "Template-ul standard a fost descarcat.";
    } catch (error) {
      refs.uploadMsg.textContent = error instanceof Error ? error.message : "Nu am putut descarca template-ul.";
      console.error(error);
    }
  });

  byId<HTMLInputElement>("fileInput").addEventListener("change", async (event) => {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;
    try {
      refs.uploadMsg.textContent = "Import in curs...";
      const result = await uploadCsv(file);
      refs.uploadMsg.textContent = result.duplicateCount
        ? `CSV importat: ${result.importedCount} randuri noi, ${result.duplicateCount} duplicate sarite.`
        : `CSV importat: ${result.importedCount} randuri noi.`;
      target.value = "";
      await loadAll();
    } catch (error) {
      refs.uploadMsg.textContent = error instanceof Error ? error.message : "Importul CSV a esuat.";
      target.value = "";
      console.error(error);
    }
  });

  byId<HTMLButtonElement>("previewBtn").addEventListener("click", async () => {
    try {
      await ensureWorkloadPreview(true);
    } catch (error) {
      refs.workloadFormulaTotal.value = "";
      refs.workloadFormMsg.textContent = errorMessage(error, "Preview esuat.");
      console.error(error);
    }
  });

  byId<HTMLButtonElement>("noteDraftAddBtn").addEventListener("click", () => {
    byId<HTMLButtonElement>("workloadCreateBtn").click();
  });

  byId<HTMLButtonElement>("noteBuilderResetBtn").addEventListener("click", () => {
    clearWorkloadBuilderForm();
    refs.workloadFormMsg.textContent = "Formularul a fost resetat.";
  });

  byId<HTMLButtonElement>("workloadCreateBtn").addEventListener("click", async () => {
    try {
      const draft = await buildWorkloadDraftFromForm();
      if (!draft) return;
      const duplicate = state.workloads.find((entry) =>
        entry.id !== editingExistingWorkloadId && workloadDraftKeyFromWorkload(entry) === workloadDraftKeyFromDraft(draft)
      );
      if (duplicate) {
        refs.workloadFormMsg.textContent = "Linia exista deja in baza de workload-uri.";
        return;
      }
      const oldWorkload = editingExistingWorkloadId
        ? state.workloads.find((entry) => entry.id === editingExistingWorkloadId)
        : null;
      const oldTotal = oldWorkload
        ? activityHoursForWorkload(oldWorkload, "C") + activityHoursForWorkload(oldWorkload, "S") + activityHoursForWorkload(oldWorkload, "L") + activityHoursForWorkload(oldWorkload, "P")
        : 0;
      const draftGroups = Number(draft.groups || 0);
      const draftSubgroups = Number(draft.subgroups || 0);
      const newTotal = Number(draft.hrsCWeek || 0)
        + Number(draft.hrsSWeek || 0) * draftGroups
        + Number(draft.hrsLWeek || 0) * draftSubgroups
        + Number(draft.hrsPWeek || 0) * draftGroups;

      if (editingExistingWorkloadId && oldWorkload && newTotal < oldTotal) {
        const affectedPositions = state.allocations
          .filter((allocation) => allocation.workload?.id === editingExistingWorkloadId)
          .map((allocation) => displayPositionName(allocation.position))
          .filter((name, index, all) => all.indexOf(name) === index);
        const detail = affectedPositions.length ? `\n\nVor fi ajustate alocarile din posturile: ${affectedPositions.join(", ")}.` : "";
        const confirmed = window.confirm(`Ai redus numarul de ore pentru acest workload. Orele in minus vor fi sterse automat intai din posturi vacante Asist./S.l., apoi din posturi cu nume.${detail}\n\nContinui?`);
        if (!confirmed) {
          refs.workloadFormMsg.textContent = "Modificarea workload-ului a fost anulata.";
          return;
        }
      }

      if (editingExistingWorkloadId) {
        await sendJSON(`${API_BASE}/workloads/${editingExistingWorkloadId}`, "PUT", buildWorkloadPayload());
      } else {
        await sendJSON(`${API_BASE}/workloads`, "POST", buildWorkloadPayload());
      }
      if (editingWorkloadDraftId) {
        workloadDraftRows = workloadDraftRows.filter((entry) => entry.id !== editingWorkloadDraftId);
        noteDraftStatusMessage = "Linia editata a fost scoasa din nota in lucru dupa salvarea directa.";
      }
      refs.workloadFormMsg.textContent = editingExistingWorkloadId
        ? (newTotal > oldTotal
          ? "Workload actualizat. Ai crescut orele, deci este recomandat sa rulezi optimizarea din Stat de functii."
          : newTotal < oldTotal
            ? "Workload actualizat. Orele in minus au fost scazute automat din ultimele posturi care le contineau, pe acelasi tip de activitate."
            : "Workload actualizat.")
        : "Workload salvat.";
      clearWorkloadBuilderForm();
      await loadAll();
    } catch (error) {
      refs.workloadFormMsg.textContent = errorMessage(error, "Nu am putut salva workload-ul.");
      console.error(error);
    }
  });

  byId<HTMLButtonElement>("exportWorkloadDraftBtn").addEventListener("click", () => {
    if (!workloadDraftRows.length) {
      noteDraftStatusMessage = "Nu exista linii de exportat.";
      renderWorkloadDraftTable();
      return;
    }

    const csv = [
      WORKLOAD_CSV_HEADERS.join(","),
      ...workloadDraftRows.map(draftCsvRow),
    ].join("\n");
    triggerDownload(new Blob([csv], { type: "text/csv;charset=utf-8" }), "nota_sarcini_standard.csv");
    noteDraftStatusMessage = "CSV-ul standard a fost generat.";
    renderWorkloadDraftTable();
  });

  byId<HTMLButtonElement>("exportExistingWorkloadsBtn").addEventListener("click", () => {
    const workloads = filteredExistingWorkloads();
    if (!workloads.length) {
      refs.existingWorkloadsMsg.textContent = "Nu exista workload-uri de exportat.";
      return;
    }
    const csv = [
      WORKLOAD_CSV_HEADERS.join(","),
      ...workloads.map(workloadCsvRow),
    ].join("\n");
    triggerDownload(new Blob([csv], { type: "text/csv;charset=utf-8" }), "workloaduri_existente_standard.csv");
    refs.existingWorkloadsMsg.textContent = `CSV standard generat pentru ${workloads.length} workload-uri.`;
  });

  byId<HTMLButtonElement>("clearExistingWorkloadsBtn").addEventListener("click", async () => {
    if (!state.workloads.length) {
      refs.existingWorkloadsMsg.textContent = "Workload-ul este deja gol.";
      return;
    }
    const confirmed = window.confirm(
      "Atentie: aceasta operatie goleste complet nota de sarcini/workload-ul.\n\n" +
      "Se vor sterge toate disciplinele incarcate in workload si toate orele deja alocate in statul de functii. " +
      "Dupa confirmare, statul ramane fara alocari pana reimporti nota de sarcini sau o reconstruesti manual.\n\nContinui?"
    );
    if (!confirmed) return;
    await deleteEntity(`${API_BASE}/workloads`, refs.existingWorkloadsMsg, "Workload-ul a fost golit.");
  });

  byId<HTMLButtonElement>("saveWorkloadDraftBtn").addEventListener("click", async (event) => {
    if (!workloadDraftRows.length) {
      noteDraftStatusMessage = "Nu exista linii de importat.";
      renderWorkloadDraftTable();
      return;
    }
    const btn = event.currentTarget as HTMLButtonElement;
    await withLoading(btn, async () => {
      try {
        const existingKeys = new Set(state.workloads.map(workloadDraftKeyFromWorkload));
        let imported = 0;
        let skipped = 0;

        for (const draft of workloadDraftRows) {
          const draftKey = workloadDraftKeyFromDraft(draft);
          if (existingKeys.has(draftKey)) {
            skipped++;
            continue;
          }
          await sendJSON(`${API_BASE}/workloads`, "POST", workloadPayloadFromDraft(draft));
          existingKeys.add(draftKey);
          imported++;
        }

        workloadDraftRows = [];
        editingWorkloadDraftId = null;
        noteDraftStatusMessage = skipped
          ? `Nota a fost importata: ${imported} linii noi, ${skipped} duplicate sarite.`
          : `Nota a fost importata: ${imported} linii noi.`;
        clearWorkloadBuilderForm();
        await loadAll();
      } catch (error) {
        noteDraftStatusMessage = errorMessage(error, "Nu am putut importa nota standard in baza.");
        renderWorkloadDraftTable();
        console.error(error);
      }
    });
  });

  byId<HTMLButtonElement>("clearWorkloadDraftBtn").addEventListener("click", () => {
    workloadDraftRows = [];
    editingWorkloadDraftId = null;
    clearWorkloadBuilderForm();
    noteDraftStatusMessage = "Nota standard in lucru a fost golita.";
    renderWorkloadDraftTable();
  });

  byId<HTMLButtonElement>("optimizeBtn").addEventListener("click", async () => {
    await runOptimizationFromUi(byId<HTMLButtonElement>("optimizeBtn"), undefined, "backtracking");
  });

  byId<HTMLButtonElement>("optimizeGreedyBtn").addEventListener("click", async () => {
    await runOptimizationFromUi(byId<HTMLButtonElement>("optimizeGreedyBtn"), undefined, "greedy");
  });

  refs.statOptimizeBtn.addEventListener("click", async () => {
    await runOptimizationFromUi(refs.statOptimizeBtn, refs.positionOrderMsg, "backtracking");
  });

  refs.statOptimizeGreedyBtn.addEventListener("click", async () => {
    await runOptimizationFromUi(refs.statOptimizeGreedyBtn, refs.positionOrderMsg, "greedy");
  });

  byId<HTMLButtonElement>("positionCreateBtn").addEventListener("click", async () => {
    try {
      await sendJSON(`${API_BASE}/positions`, "POST", {
        year: numberOrNull(readInput("positionYear")),
        term: numberOrNull(readInput("positionTerm")),
        type: readInput("positionType"),
        status: readInput("positionStatus"),
        gradeCode: readInput("positionGrade"),
        contractType: readInput("positionContract"),
        tenureYears: numberOrNull(readInput("positionTenure")),
        faculty: readInput("positionFaculty"),
        personId: numberOrNull(readInput("positionPersonSelect")),
        sortIndex: state.positions.length + 1,
      });
      refs.positionFormMsg.textContent = "Post salvat.";
      clearInputs(["positionType", "positionStatus", "positionGrade", "positionContract", "positionTenure", "positionFaculty"]);
      await loadAll();
    } catch (error) {
      refs.positionFormMsg.textContent = errorMessage(error, "Nu am putut salva postul.");
      console.error(error);
    }
  });

  byId<HTMLButtonElement>("vacantPositionCreateBtn").addEventListener("click", async () => {
    try {
      await sendJSON(`${API_BASE}/positions`, "POST", {
        year: numberOrNull(readInput("positionYear")) ?? new Date().getFullYear(),
        term: 0,
        type: "VACANT",
        status: "VACANT",
        gradeCode: readInput("vacantPositionGrade"),
        contractType: "DN",
        tenureYears: null,
        faculty: readInput("positionFaculty"),
        personId: null,
        sortIndex: state.positions.length + 1,
      });
      refs.positionFormMsg.textContent = "Postul vacant a fost adaugat la finalul listei.";
      await loadAll();
    } catch (error) {
      refs.positionFormMsg.textContent = errorMessage(error, "Nu am putut adauga postul vacant.");
      console.error(error);
    }
  });

  refs.statPositionUpBtn.addEventListener("click", () => {
    if (selectedPositionId !== null) movePosition(selectedPositionId, -1);
  });

  refs.statPositionDownBtn.addEventListener("click", () => {
    if (selectedPositionId !== null) movePosition(selectedPositionId, 1);
  });

  refs.statDeletePositionBtn.addEventListener("click", async () => {
    if (selectedPositionId === null) {
      refs.positionFormMsg.textContent = "Selecteaza mai intai un post.";
      return;
    }
    const pos = state.positions.find((p) => p.id === selectedPositionId);
    const label = pos?.personName ? `postul lui ${pos.personName}` : "postul selectat";
    if (!window.confirm(`Stergi definitiv ${label}? Operatia nu poate fi anulata.`)) return;
    await deleteEntity(`${API_BASE}/positions/${selectedPositionId}`, refs.positionFormMsg, "Post sters.");
  });

  refs.statClearPositionBtn.addEventListener("click", async () => {
    if (selectedPositionId === null) {
      refs.positionOrderMsg.textContent = "Selecteaza mai intai un post.";
      return;
    }
    if (!window.confirm("Stergi toate orele alocate din postul selectat? Operatia nu poate fi anulata.")) return;
    try {
      await sendJSON(`${API_BASE}/positions/${selectedPositionId}/allocations`, "DELETE");
      refs.positionOrderMsg.textContent = "Orele din post au fost sterse.";
      await loadAll();
    } catch (error) {
      refs.positionOrderMsg.textContent = errorMessage(error, "Nu am putut sterge orele din post.");
      console.error(error);
    }
  });

  byId<HTMLButtonElement>("savePositionOrderBtn").addEventListener("click", async () => {
    try {
      await sendJSON(`${API_BASE}/positions/reorder`, "POST", { orderedPositionIds: orderedPositionsForStat().map((position) => position.id) });
      refs.positionOrderMsg.textContent = "Ordinea posturilor a fost salvata.";
      await loadAll();
    } catch (error) {
      refs.positionOrderMsg.textContent = errorMessage(error, "Nu am putut salva ordinea.");
      console.error(error);
    }
  });

  refs.allocationWorkloadSelect.addEventListener("change", () => {
    selectedWorkloadId = numberOrNull(refs.allocationWorkloadSelect.value);
    statWorkspaceMode = "workload";
    refs.workloadAllocationMsg.textContent = "";
    renderWorkloadAllocationsTable();
    renderStatWorkspace();
  });

  refs.statModePostBtn.addEventListener("click", () => {
    statWorkspaceMode = "post";
    renderStatWorkspace();
  });

  refs.statModeWorkloadBtn.addEventListener("click", () => {
    statWorkspaceMode = "workload";
    renderStatWorkspace();
  });

  refs.statActivityButtons.querySelectorAll<HTMLButtonElement>("button[data-activity]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedStatActivityType = (button.dataset.activity || "C") as "C" | "S" | "L" | "P";
      renderWorkloadAllocationsTable();
    });
  });

  refs.statAddHoursBtn.addEventListener("click", async () => {
    const selectedPosition = state.positions.find((position) => position.id === selectedPositionId) ?? null;
    const selectedWorkload = selectedNoteEntry();
    if (!selectedPosition || !selectedWorkload) {
      refs.workloadAllocationMsg.textContent = "Selecteaza un post si o disciplina din nota.";
      return;
    }

    const hoursToAdd = Number((refs.statHoursToAdd.value || "0").replace(",", "."));
    if (!Number.isFinite(hoursToAdd) || hoursToAdd <= 0) {
      refs.workloadAllocationMsg.textContent = "Alege un numar valid de ore de adaugat.";
      return;
    }

    const maxAllowed = availableHoursForSelectedActivity();
    if (hoursToAdd > maxAllowed + 0.0001) {
      refs.workloadAllocationMsg.textContent = "Numarul de ore depaseste orele ramase nealocate pe disciplina selectata.";
      renderWorkloadAllocationsTable();
      return;
    }

    const coeff = workloadActivityFactor(selectedWorkload, selectedStatActivityType);
    if (!coeff) {
      refs.workloadAllocationMsg.textContent = "Disciplina selectata nu are coeficient configurat pentru tipul ales.";
      return;
    }

    try {
      refs.workloadAllocationMsg.textContent = "Adaug ore pe postul selectat...";
      await sendJSON(`${API_BASE}/allocations`, "POST", {
        positionId: selectedPosition.id,
        workloadId: selectedWorkload.id,
        activityType: selectedStatActivityType,
        sem: selectedWorkload.sem,
        weeklyConv: Number((hoursToAdd * coeff).toFixed(2)),
      });
      refs.workloadAllocationMsg.textContent = "Orele au fost adaugate pe postul selectat.";
      await loadAll();
    } catch (error) {
      refs.workloadAllocationMsg.textContent = errorMessage(error, "Nu am putut adauga orele pe postul selectat.");
      console.error(error);
    }
  });

  refs.statWorkloadHelpBtn.addEventListener("click", () => {
    statWorkspaceMode = "workload";
    renderStatWorkspace();
    refs.workloadAllocationsTableBody.closest(".stat-situation-panel")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  byId<HTMLButtonElement>("saveAllocationOrderBtn").addEventListener("click", async () => {
    const orderedAllocationIds = allocationsForSelectedPosition().map((allocation) => allocation.id);
    if (!orderedAllocationIds.length) {
      refs.allocationMsg.textContent = "Postul selectat nu are alocari de salvat.";
      return;
    }

    try {
      await sendJSON(`${API_BASE}/allocations/reorder`, "POST", { orderedAllocationIds });
      refs.allocationMsg.textContent = "Ordinea alocarilor a fost salvata.";
      await loadAll();
    } catch (error) {
      refs.allocationMsg.textContent = errorMessage(error, "Nu am putut salva ordinea alocarilor.");
      console.error(error);
    }
  });

  byId<HTMLButtonElement>("saveWorkloadAllocationOrderBtn").addEventListener("click", async () => {
    const orderedAllocationIds = allocationsForSelectedWorkload().map((allocation) => allocation.id);
    if (!orderedAllocationIds.length) {
      refs.workloadAllocationMsg.textContent = "Disciplina selectata nu are alocari de salvat.";
      return;
    }

    try {
      await sendJSON(`${API_BASE}/allocations/reorder`, "POST", { orderedAllocationIds });
      refs.workloadAllocationMsg.textContent = "Ordinea persoanelor pe materie a fost salvata.";
      await loadAll();
    } catch (error) {
      refs.workloadAllocationMsg.textContent = errorMessage(error, "Nu am putut salva ordinea pe materie.");
      console.error(error);
    }
  });

  byId<HTMLButtonElement>("exportBtn").addEventListener("click", async () => {
    try {
      refs.exportMsg.textContent = "Generez fisierul Excel...";
      const response = await fetch(`${API_BASE}/export/stat-excel`);
      if (!response.ok) throw new Error(await readApiError(response));
      const blob = await response.blob();
      triggerDownload(blob, "Stat_functii_export.xlsx");
      refs.exportMsg.textContent = "Export finalizat.";
    } catch (error) {
      refs.exportMsg.textContent = errorMessage(error, "Exportul a esuat.");
      console.error(error);
    }
  });

  byId<HTMLInputElement>("statImportInput").addEventListener("change", async (event) => {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    const confirmed = window.confirm(
      "Importul statului Excel va inlocui alocarile curente din statul de functii. Continui?"
    );
    if (!confirmed) {
      target.value = "";
      refs.statImportMsg.textContent = "Importul statului Excel a fost anulat.";
      return;
    }

    try {
      refs.statImportMsg.textContent = "Import stat Excel in curs...";
      const result = await uploadStatExcel(file);
      const skipped = result.skippedRows
        ? ` ${result.skippedRows} randuri au fost sarite: ${result.skippedSamples.join(" | ")}`
        : "";
      refs.statImportMsg.textContent =
        `Import finalizat: ${result.importedAllocations} alocari, ${result.createdPositions} posturi create.${skipped}`;
      target.value = "";
      await loadAll();
    } catch (error) {
      refs.statImportMsg.textContent = errorMessage(error, "Importul statului Excel a esuat.");
      target.value = "";
      console.error(error);
    }
  });

  byId<HTMLButtonElement>("printReportBtn").addEventListener("click", () => {
    try {
      refs.printReportMsg.textContent = "Deschid previzualizarea tiparibila...";
      openPrintableReport();
      refs.printReportMsg.textContent = "Raportul a fost deschis intr-o fila noua.";
    } catch (error) {
      refs.printReportMsg.textContent = errorMessage(error, "Nu am putut deschide raportul tiparibil.");
      console.error(error);
    }
  });

  byId<HTMLButtonElement>("searchWorkloadsBtn").addEventListener("click", () => {
    appliedWorkloadCodeFilter = refs.workloadSearchCode.value.trim().toLowerCase();
    appliedWorkloadNameFilter = refs.workloadSearchName.value.trim().toLowerCase();
    appliedWorkloadFacultyFilter = refs.workloadSearchFaculty.value.trim().toLowerCase();
    appliedWorkloadProgramFilter = refs.workloadSearchProgram.value.trim().toLowerCase();
    appliedWorkloadSeriesFilter = refs.workloadSearchSeries.value.trim().toLowerCase();
    appliedWorkloadYearFilter = refs.workloadSearchYear.value.trim();
    appliedWorkloadSemFilter = refs.workloadSearchSem.value.trim();
    renderWorkloadsTable();
  });
  byId<HTMLButtonElement>("clearWorkloadFiltersBtn").addEventListener("click", () => {
    refs.workloadSearchCode.value = "";
    refs.workloadSearchName.value = "";
    refs.workloadSearchFaculty.value = "";
    refs.workloadSearchProgram.value = "";
    refs.workloadSearchSeries.value = "";
    refs.workloadSearchYear.value = "";
    refs.workloadSearchSem.value = "";
    appliedWorkloadCodeFilter = "";
    appliedWorkloadNameFilter = "";
    appliedWorkloadFacultyFilter = "";
    appliedWorkloadProgramFilter = "";
    appliedWorkloadSeriesFilter = "";
    appliedWorkloadYearFilter = "";
    appliedWorkloadSemFilter = "";
    renderWorkloadsTable();
  });
}

bindActions();
switchView(activeView);
loadAll();
