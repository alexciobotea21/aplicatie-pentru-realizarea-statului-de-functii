(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const d of r.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&i(d)}).observe(document,{childList:!0,subtree:!0});function a(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=a(s);fetch(s.href,r)}})();const g="/api",p={courses:[],grades:[],people:[],rules:[],workloads:[],configEntries:[],positionLoadSettings:[],positionDistributionSettings:[],workloadSummary:[],validations:[],positions:[],allocations:[]},se=["course_code","course_name","faculty","program","year_of_study","series","sem","students","groups","subgroups","hrs_c_week","hrs_s_week","hrs_l_week","hrs_p_week","coeff_c","coeff_s","coeff_l","coeff_p","coeff_language","coeff_extra","exam_type","total_hours","language"];let k=null,W=null,x=null,Tt="",$t="",Lt="",Bt="",Pt="",Mt="",At="",Vt="",mt=!1,N=null,H=null,Et="",$=!1,h=zt(),P=[],V=null,G=null,R="",_t=!1,D=null,et="",at="",jt="",M="C",I="post";const ye=document.querySelector("#app");if(!ye)throw new Error("Root #app missing");const Ce="stat-functii-theme";function Se(){return localStorage.getItem(Ce)==="dark"?"dark":"light"}function Jt(t){document.documentElement.dataset.theme=t,localStorage.setItem(Ce,t);const e=document.getElementById("themeToggleBtn");e&&(e.textContent=t==="dark"?"Light mode":"Dark mode")}Jt(Se());ye.innerHTML=`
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
`;const o={backendStatus:n("backendStatus"),metricCourses:n("metricCourses"),metricPeople:n("metricPeople"),metricWorkloads:n("metricWorkloads"),metricIssues:n("metricIssues"),disciplinePanel:n("disciplinePanel"),gradePanel:n("gradePanel"),coursesTableBody:n("coursesTableBody"),gradesTableBody:n("gradesTableBody"),peopleListBody:n("peopleListBody"),rulesTableBody:n("rulesTableBody"),configTableBody:n("configTableBody"),positionLoadsTableBody:n("positionLoadsTableBody"),positionDistributionsTableBody:n("positionDistributionsTableBody"),settingsMsg:n("settingsMsg"),settingsTipLegend:n("settingsTipLegend"),settingsSummaryBody:n("settingsSummaryBody"),workloadsTableBody:n("workloadsTableBody"),summaryTableBody:n("summaryTableBody"),positionsTableBody:n("positionsTableBody"),allocationsTableBody:n("allocationsTableBody"),workloadAllocationsTableBody:n("workloadAllocationsTableBody"),validationList:n("validationList"),courseSearch:n("courseSearch"),courseGridMeta:n("courseGridMeta"),courseFormMsg:n("courseFormMsg"),gradeGridMeta:n("gradeGridMeta"),gradeFormMsg:n("gradeFormMsg"),personSearch:n("personSearch"),personListMeta:n("personListMeta"),personSelectionMeta:n("personSelectionMeta"),personDerivedStatus:n("personDerivedStatus"),personFormMsg:n("personFormMsg"),personTenureMinusBtn:n("personTenureMinusBtn"),personTenurePlusBtn:n("personTenurePlusBtn"),workloadFormMsg:n("workloadFormMsg"),noteDraftMsg:n("noteDraftMsg"),existingWorkloadsMsg:n("existingWorkloadsMsg"),previewBox:n("previewBox"),optimizeBox:n("optimizeBox"),optimizeFormula:n("optimizeFormula"),optimizeParams:n("optimizeParams"),optimizeConstraintsBody:n("optimizeConstraintsBody"),optimizeImplicitBody:n("optimizeImplicitBody"),optimizeRunStats:n("optimizeRunStats"),optimizeInitialBody:n("optimizeInitialBody"),optimizeSolutionBody:n("optimizeSolutionBody"),positionFormMsg:n("positionFormMsg"),positionOrderMsg:n("positionOrderMsg"),statPositionSearch:n("statPositionSearch"),positionDetailsBox:n("positionDetailsBox"),statSelectedName:n("statSelectedName"),statSelectedGrade:n("statSelectedGrade"),statSelectedLoad:n("statSelectedLoad"),statSelectedCap:n("statSelectedCap"),statTotalWorkloadHours:n("statTotalWorkloadHours"),statAllocatedWorkloadHours:n("statAllocatedWorkloadHours"),statTotalStandardHours:n("statTotalStandardHours"),statOptimizeBtn:n("statOptimizeBtn"),statOptimizeGreedyBtn:n("statOptimizeGreedyBtn"),allocationMsg:n("allocationMsg"),allocationMeta:n("allocationMeta"),workloadAllocationMsg:n("workloadAllocationMsg"),workloadAllocationMeta:n("workloadAllocationMeta"),statWorkloadDetails:n("statWorkloadDetails"),statSituationName:n("statSituationName"),statActivityButtons:n("statActivityButtons"),statAvailableHours:n("statAvailableHours"),statTotalHours:n("statTotalHours"),statHoursToAdd:n("statHoursToAdd"),exportMsg:n("exportMsg"),statImportMsg:n("statImportMsg"),printReportMsg:n("printReportMsg"),uploadMsg:n("uploadMsg"),manualCourseMsg:n("manualCourseMsg"),workloadCourseSelect:n("workloadCourseSelect"),positionPersonSelect:n("positionPersonSelect"),allocationWorkloadSelect:n("allocationWorkloadSelect"),workloadSearchCode:n("workloadSearchCode"),workloadSearchName:n("workloadSearchName"),workloadSearchFaculty:n("workloadSearchFaculty"),workloadSearchProgram:n("workloadSearchProgram"),workloadSearchSeries:n("workloadSearchSeries"),workloadSearchYear:n("workloadSearchYear"),workloadSearchSem:n("workloadSearchSem"),workloadFormulaTotal:n("workloadFormulaTotal"),workloadDraftTableBody:n("workloadDraftTableBody"),statPositionUpBtn:n("statPositionUpBtn"),statPositionDownBtn:n("statPositionDownBtn"),statDeletePositionBtn:n("statDeletePositionBtn"),statClearPositionBtn:n("statClearPositionBtn"),statAddHoursBtn:n("statAddHoursBtn"),statWorkloadHelpBtn:n("statWorkloadHelpBtn"),statModePostBtn:n("statModePostBtn"),statModeWorkloadBtn:n("statModeWorkloadBtn"),statPostSection:n("statPostSection"),statWorkloadSection:n("statWorkloadSection")};Jt(Se());let ke="discipline";function n(t){const e=document.getElementById(t);if(!e)throw new Error(`Missing element #${t}`);return e}function l(t){return String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")}function v(t){return t==null||Number.isNaN(t)?"":Number(t).toFixed(2)}function b(t){const e=t.trim();if(!e)return null;const a=Number(e);return Number.isFinite(a)?a:null}function it(t){switch(t){case 1:return"I";case 2:return"II";case 3:return"III";case 4:return"IV";case 5:return"V";case 6:return"VI";default:return t?String(t):""}}function zt(){return{fullName:"",gradeCode:p.grades[0]?.code||"",title:"",tenureYears:"",contractType:"DN",holder:!1,departed:!1,vacant:!1}}function Nt(t){return t.vacant?"VACANT":t.departed?"PLECAT":t.holder?"TITULAR":"ASOCIAT"}function w(t,e){return t instanceof Error&&t.message.trim()?t.message:e}function je(t){return(t||"").trim().toUpperCase().replace(/\s+/g,"").replace(/\./g,"")}function Dt(t){const e=je(t);return e.startsWith("PROF")?1:e.startsWith("CONF")?2:e==="SL"||e.startsWith("LECT")?3:e.startsWith("AS")?4:99}function re(t){return t?!!t.vacant||(t.status||"").trim().toUpperCase()==="VACANT"||(t.fullName||"").trim().toUpperCase().startsWith("VACANT"):!1}function j(){return[...p.people].sort((t,e)=>Dt(t.gradeCode)-Dt(e.gradeCode)||Number(re(t))-Number(re(e))||(e.tenureYears??0)-(t.tenureYears??0)||t.fullName.localeCompare(e.fullName,"ro")||t.id-e.id)}function we(){const t=Et.trim().toLowerCase(),e=j();return t?e.filter(a=>[a.fullName,a.gradeCode||"",a.title||"",a.status||""].join(" ").toLowerCase().includes(t)):e}function Qt(t){return{fullName:t.fullName||"",gradeCode:t.gradeCode||t.appointmentCode||p.grades[0]?.code||"",title:t.title||"",tenureYears:t.tenureYears===null||t.tenureYears===void 0?"":String(t.tenureYears),contractType:(t.contractType||"DN").toUpperCase()==="DD"?"DD":"DN",holder:!!t.holder,departed:!!t.departed,vacant:!!t.vacant}}function xe(){return x===null?void 0:p.people.find(t=>t.id===x)}function bt(){const t=xe();$=!1,h=t?Qt(t):zt()}function Ut(){if($)return;const t=j();if(x!==null&&t.some(e=>e.id===x)){bt();return}x=t[0]?.id??null,bt()}function dt(t){x=t,bt(),E()}function Gt(t){t==="vacant"&&h.vacant&&(h.holder=!1,h.departed=!1),t==="departed"&&h.departed&&(h.vacant=!1),t==="holder"&&h.holder&&(h.vacant=!1)}function Te(t){switch((t||"").toUpperCase()){case"C":return"curs";case"S":return"seminar";case"L":return"laborator";case"P":return"proiect";default:return t||"-"}}function yt(t){const e=t.weeklyConv??null;if(e===null)return null;const a=oe(t.workload,(t.activityType||"").toUpperCase()||"C");return a?e/a:e}function Ft(t){return(t.weeklyConv??0)/2}function Yt(t){return t&&[it(t.yearOfStudy),t.series||""].filter(Boolean).join(" / ")||"-"}function Zt(t){return!!(t?.course&&((t.course.code||"").trim()||(t.course.name||"").trim()))}function q(t){return(t||"").trim().replace(/\.+$/,"")}function te(t){return t.length?t.join(", "):"-"}function ee(t){return p.workloads.filter(e=>e.course?.id===t)}function Ue(t){return te([...new Set(ee(t).map(e=>q(e.faculty)).filter(Boolean))].sort((e,a)=>e.localeCompare(a,"ro")))}function Ye(t){return te([...new Set(ee(t).map(e=>e.yearOfStudy).filter(e=>e!=null))].sort((e,a)=>e-a).map(e=>it(e)).filter(Boolean))}function qe(t){return te([...new Set(ee(t).map(e=>(e.series||"").trim()).filter(Boolean))].sort((e,a)=>e.localeCompare(a,"ro")))}function Ke(t){const e=(t||"").trim().toUpperCase();return["LS","EN","E","FR","F","DE","GER","G"].includes(e)}function ct(t,e){const a=Ke(e);return t==="C"?a?2.5:2:a?1.25:1}function Xe(){return Ge()?.language||"RO"}function It(t=!1){const e=Xe();[["C","workloadCoeffC"],["S","workloadCoeffS"],["L","workloadCoeffL"],["P","workloadCoeffP"]].forEach(([r,d])=>{const c=n(d);(t||!c.value.trim())&&(c.value=String(ct(r,e)))});const i=n("workloadCoeffLanguage"),s=n("workloadCoeffExtra");(t||!i.value.trim())&&(i.value="1"),(t||!s.value.trim())&&(s.value="1")}function vt(t){return t?(t.course?.code||t.course?.name||"Disciplina nedefinita").trim():"Disciplina nedefinita"}function ot(t){return(t?.course?.code||"").trim()}function nt(t){return(t?.course?.name||"").trim()}function Je(t){const e=ot(t).toLowerCase(),a=nt(t);return a?a.toLowerCase()===e?"-":a:"-"}function Ct(){return[...p.workloads].filter(t=>Zt(t)).sort((t,e)=>q(t.faculty).localeCompare(q(e.faculty),"ro")||(t.yearOfStudy??0)-(e.yearOfStudy??0)||(t.sem??0)-(e.sem??0)||nt(t).localeCompare(nt(e),"ro")||ot(t).localeCompare(ot(e),"ro")||(t.series||"").localeCompare(e.series||"","ro")||t.id-e.id)}function St(){return Ct().find(t=>t.id===W)??null}function $e(t){if(!t)return"-";const e=ot(t)||"Disciplina",a=nt(t),i=(t.series||"").trim(),s=`${e}${i?` - ${i}`:""}${a&&a.toLowerCase()!==e.toLowerCase()?` (${a})`:""}`,r=[t.yearOfStudy?`An ${it(t.yearOfStudy)}`:"",t.sem?`Sem ${t.sem}`:"",q(t.faculty)].filter(Boolean).join(" | ");return`${s}${r?` - ${r}`:""}`}function Q(t){return t?.personId?p.people.find(e=>e.id===t.personId)??null:null}function F(t){if(!t)return"Post neinregistrat";const e=Q(t);return e?.fullName?.trim()?e.fullName:t.personName?.trim()?t.personName:(t.status||"").toUpperCase()==="VACANT"||(t.type||"").toUpperCase()==="VACANT"?`Vacant ${t.gradeCode||""}`.trim():`Post ${t.id}`}function ae(t){const e=(t||"").replace(/\s+/g,"").replace(/\./g,"").toUpperCase();return e.startsWith("PROF")?1:e.startsWith("CONF")?2:e==="SL"||e.startsWith("LECT")?3:e.startsWith("AS")?4:null}function Y(t){if(!t)return!1;const e=Q(t);return(t.status||"").toUpperCase()==="VACANT"||(t.type||"").toUpperCase()==="VACANT"||!!e?.vacant}function Qe(t){if(!t||Y(t))return!1;const e=Q(t);return(t.status||"").toUpperCase()==="PLECAT"||!!e?.departed}function Le(t){if(!t)return 0;const e=ae(t.gradeCode);if(!e)return 0;const a=p.positionLoadSettings.find(i=>i.tip===e);return a?e===1||e===2?a.fizic:e===3?Y(t)?a.vacant:a.fizic:e===4?Y(t)?a.vacant:(t.contractType||"DN").toUpperCase()==="DD"?a.fizicPlecat:a.fizic:Y(t)?a.vacant:a.fizic:0}function Be(t){return t?p.allocations.filter(e=>e.position?.id===t).reduce((e,a)=>e+Ft(a),0):0}function T(t,e){if(!t)return 0;switch(e){case"C":return t.hrsCWeek??0;case"S":return(t.hrsSWeek??0)*(t.groups??0);case"L":return(t.hrsLWeek??0)*(t.subgroups??0);case"P":return(t.hrsPWeek??0)*(t.groups??0)}}function Ze(t,e){if(!t)return 0;switch(e){case"C":return t.hrsCWeek??0;case"S":return t.hrsSWeek??0;case"L":return t.hrsLWeek??0;case"P":return t.hrsPWeek??0}}function ta(t,e){if(!t)return 0;switch(e){case"C":return t.coeffC??ct("C",t.course?.language);case"S":return t.coeffS??ct("S",t.course?.language);case"L":return t.coeffL??ct("L",t.course?.language);case"P":return t.coeffP??ct("P",t.course?.language)}}function oe(t,e){if(!t)return 0;const a=ta(t,e),i=t.coeffLanguage??1,s=t.coeffExtra??1;return a*i*s}function Pe(t,e){return t?p.allocations.filter(a=>a.workload?.id===t&&(a.activityType||"").toUpperCase()===e).reduce((a,i)=>a+(yt(i)??0),0):0}function Me(t,e){const a=T(t,e),i=Pe(t?.id??null,e);return Math.max(a-i,0)}function ea(){const t=p.positions.find(s=>s.id===k)??null,e=St(),a=oe(e,M);return a?Math.max(Le(t)-Be(t?.id),0)*2/a:0}function Ae(){const t=St(),e=Me(t,M);return Math.max(e,0)}function aa(){const t=St(),e=Me(t,M);return Math.max(Math.min(ea(),e),0)}function le(){return p.workloads.reduce((t,e)=>t+T(e,"C")+T(e,"S")+T(e,"L")+T(e,"P"),0)}function oa(){const t=new Map(p.workloadSummary.map(e=>[e.id,e]));return p.workloads.reduce((e,a)=>e+(a.totalHours??t.get(a.id)?.semConvTotal??0),0)}function na(){return p.allocations.reduce((t,e)=>t+(yt(e)??0),0)}function de(t){return Q(t)?.tenureYears??t?.tenureYears??0}function Z(){return[...p.positions].sort((t,e)=>Dt(t.gradeCode)-Dt(e.gradeCode)||Number(Y(t))-Number(Y(e))||de(e)-de(t)||(t.sortIndex??Number.MAX_SAFE_INTEGER)-(e.sortIndex??Number.MAX_SAFE_INTEGER)||F(t).localeCompare(F(e),"ro")||t.id-e.id)}function Wt(t){if(!t)return null;const e=Z().findIndex(a=>a.id===t);return e>=0?e+1:null}function ia(t){if(T(t,M)>0)return;M=["C","S","L","P"].find(a=>T(t,a)>0)??"C"}function sa(t){if(t<=0)return["0"];const e=Math.round(t*100)/100,a=Number.isInteger(e)?1:.5,i=[];for(let s=0;s<=e+1e-4;s+=a)i.push(v(Math.round(s*100)/100));return[...new Set(i)]}async function z(t){const e=await fetch(t);if(!e.ok)throw new Error(await tt(e));return e.json()}async function S(t,e,a){const i=await fetch(t,{method:e,headers:a?{"Content-Type":"application/json"}:void 0,body:a?JSON.stringify(a):void 0});if(!i.ok)throw new Error(await tt(i));if(i.status===204)return null;const s=await i.text();return s?JSON.parse(s):null}async function ra(t){const e=new FormData;e.append("file",t);const a=await fetch(`${g}/import/workload-csv`,{method:"POST",body:e});if(!a.ok){const i=await tt(a);throw new Error(i)}return a.json()}async function la(t){const e=new FormData;e.append("file",t);const a=await fetch(`${g}/import/stat-xlsx?replace=true`,{method:"POST",body:e});if(!a.ok)throw new Error(await tt(a));return a.json()}async function da(){const t=await fetch(`${g}/import/workload-template`);if(!t.ok){const a=await tt(t);throw new Error(a)}const e=await t.blob();ft(e,"nota_sarcini_template.csv")}async function tt(t){if((t.headers.get("content-type")||"").includes("application/json"))try{const i=await t.json();return i.detail||i.message||i.error||`HTTP ${t.status}`}catch{return`HTTP ${t.status}`}return(await t.text()).trim()||`HTTP ${t.status}`}function ft(t,e){const a=URL.createObjectURL(t),i=document.createElement("a");i.href=a,i.download=e,i.click(),URL.revokeObjectURL(a)}function Rt(t,e){o.backendStatus.textContent=e,o.backendStatus.className=`status-badge is-${t}`}function ca(){document.querySelectorAll(".module-tab[data-view]").forEach(t=>{t.addEventListener("click",()=>Ot(t.dataset.view||"discipline"))})}function Ot(t){ke=t,document.querySelectorAll(".module-tab[data-view]").forEach(e=>{e.classList.toggle("is-active",e.getAttribute("data-view")===t)}),document.querySelectorAll(".view-panel").forEach(e=>{e.classList.toggle("is-active",e.id===`view-${t}`)})}async function C(){try{Rt("idle","sincronizare");const[t,e,a,i,s,r,d,c,u,m,y,B]=await Promise.all([z(`${g}/courses`),z(`${g}/grades`),z(`${g}/people`),z(`${g}/rules`),z(`${g}/settings/config`),z(`${g}/settings/position-loads`),z(`${g}/settings/position-distributions`),z(`${g}/workloads`),z(`${g}/workloads/summary`),z(`${g}/validation/report`),z(`${g}/positions`),z(`${g}/allocations`)]);p.courses=t,p.grades=e,p.people=a,p.rules=i,p.configEntries=s,p.positionLoadSettings=r,p.positionDistributionSettings=d,p.workloads=c,p.workloadSummary=u,p.validations=m,p.positions=[...y],p.allocations=B,Ut();const _=Z();(!k||!p.positions.some(rt=>rt.id===k))&&(k=_[0]?.id??null);const wt=Ct();(!W||!wt.some(rt=>rt.id===W))&&(W=wt[0]?.id??null),ua(),Rt("ok","online")}catch(t){console.error(t),Rt("error","offline")}}function ua(){o.metricCourses.textContent=String(p.courses.length),o.metricPeople.textContent=String(p.people.length),o.metricWorkloads.textContent=String(p.workloads.length),o.metricIssues.textContent=String(p.validations.length),pa(),ma(),fa(),gt(),ne(),E(),ga(),ba(),va(),ha(),ya(),Ca(),qt(),X(),ka(),Ia(),Wa(),st(),J(),O(),U()}function U(){o.statTotalWorkloadHours.textContent=v(le()),o.statAllocatedWorkloadHours.textContent=`${v(na())} / ${v(le())}`,o.statTotalStandardHours.textContent=v(oa()),o.statModePostBtn.classList.toggle("btn-primary",I==="post"),o.statModePostBtn.classList.toggle("btn-ghost",I!=="post"),o.statModeWorkloadBtn.classList.toggle("btn-primary",I==="workload"),o.statModeWorkloadBtn.classList.toggle("btn-ghost",I!=="workload"),o.statPostSection.hidden=!1,o.statWorkloadSection.hidden=!1}function pa(){const t=o.workloadCourseSelect.value;o.workloadCourseSelect.innerHTML=['<option value="">Alege disciplina</option>',...p.courses.map(e=>`<option value="${e.id}">${l(e.code||"-")} - ${l(e.name)}</option>`)].join(""),t&&p.courses.some(e=>String(e.id)===t)&&(o.workloadCourseSelect.value=t),It(!1)}function ma(){o.positionPersonSelect.innerHTML=['<option value="">Vacant / fara persoana</option>',...p.people.map(t=>`<option value="${t.id}">${l(t.fullName)}</option>`)].join("")}function fa(){const t=Ct();o.allocationWorkloadSelect.innerHTML=['<option value="">Alege disciplina / seria</option>',...t.map(e=>{const a=e.id===W?"selected":"";return`<option value="${e.id}" ${a}>${l($e(e))}</option>`})].join("")}function gt(){o.disciplinePanel.classList.toggle("show-advanced",mt),n("courseToggleAdvancedBtn").textContent=mt?"Ascunde campuri avansate":"Campuri avansate",o.courseSearch.value=Vt;const t=[...p.courses].sort((s,r)=>s.id-r.id),e=Vt.trim().toLowerCase(),a=t.filter(s=>e?[s.name,s.code||""].join(" ").toLowerCase().includes(e):!0);o.courseGridMeta.textContent=e?`${a.length} discipline afisate din ${t.length}.`:`${t.length} discipline in nomenclator.`;const i=[];N&&i.push(`
      <tr class="course-draft-row" data-id="new">
        <td class="discipline-index-cell">nou</td>
        <td><input data-field="name" value="${l(N.name)}" placeholder="Denumire disciplina" /></td>
        <td><input data-field="code" value="${l(N.code)}" placeholder="Cod scurt" /></td>
        <td class="discipline-advanced-col"><input data-field="language" value="${l(N.language)}" placeholder="RO / LS" /></td>
        <td class="discipline-advanced-col"><span class="discipline-derived-cell">-</span></td>
        <td class="discipline-advanced-col"><span class="discipline-derived-cell">-</span></td>
        <td class="discipline-advanced-col"><span class="discipline-derived-cell">-</span></td>
        <td class="row-actions">
          <button class="btn btn-small btn-primary" data-action="create-course">Creeaza</button>
          <button class="btn btn-small btn-ghost" data-action="cancel-course">Renunta</button>
        </td>
      </tr>
    `),a.length===0&&!N?i.push(`
      <tr>
        <td colspan="${mt?8:4}" class="empty-state-cell">
          ${e?"Nu exista discipline care sa corespunda filtrului.":"Nu exista discipline inca."}
        </td>
      </tr>
    `):i.push(...a.map((s,r)=>`
      <tr data-id="${s.id}">
        <td class="discipline-index-cell">${r+1}</td>
        <td><input data-field="name" value="${l(s.name)}" /></td>
        <td><input data-field="code" value="${l(s.code||"")}" /></td>
        <td class="discipline-advanced-col"><input data-field="language" value="${l(s.language||"")}" /></td>
        <td class="discipline-advanced-col"><span class="discipline-derived-cell">${l(Ue(s.id))}</span></td>
        <td class="discipline-advanced-col"><span class="discipline-derived-cell">${l(Ye(s.id))}</span></td>
        <td class="discipline-advanced-col"><span class="discipline-derived-cell">${l(qe(s.id))}</span></td>
        <td class="row-actions">
          <button class="btn btn-small btn-secondary" data-action="save-course">Salveaza</button>
          <button class="btn btn-small btn-danger" data-action="delete-course">Sterge</button>
        </td>
      </tr>
    `)),o.coursesTableBody.innerHTML=i.join(""),o.coursesTableBody.querySelectorAll("tr[data-id='new'] input[data-field]").forEach(s=>{s.addEventListener("input",()=>{if(!N)return;const r=s.dataset.field;N[r]=s.value})}),o.coursesTableBody.querySelectorAll("button[data-action]").forEach(s=>{s.addEventListener("click",async()=>{const r=s.closest("tr");if(!r)return;const d=s.dataset.action;try{if(d==="create-course"){const u={name:L(r,"name").trim(),code:L(r,"code").trim(),cycle:N?.cycle?.trim()||"",language:L(r,"language").trim()};if(!u.name||!u.code){o.courseFormMsg.textContent="Completeaza cel putin disciplina si codul.";return}await S(`${g}/courses`,"POST",u),N=null,o.courseFormMsg.textContent="Disciplina noua a fost salvata.",await C();return}if(d==="cancel-course"){N=null,o.courseFormMsg.textContent="Adaugarea disciplinei a fost anulata.",gt();return}const c=Number(r.dataset.id);if(d==="save-course"){const u=He(p.courses,c),m={name:L(r,"name").trim(),code:L(r,"code").trim(),cycle:u?.cycle||"",language:L(r,"language").trim()};if(!m.name||!m.code){o.courseFormMsg.textContent="Disciplina si codul nu pot fi goale.";return}await S(`${g}/courses/${c}`,"PUT",m),o.courseFormMsg.textContent=`Disciplina ${c} actualizata.`,await C()}else await ht(`${g}/courses/${c}`,o.courseFormMsg,"Disciplina stearsa.")}catch(c){o.courseFormMsg.textContent=w(c,"Nu am putut salva modificarile la disciplina."),console.error(c)}})})}function ne(){const t=[...p.grades].sort((a,i)=>a.id-i.id);o.gradeGridMeta.textContent=`${t.length} grade active in nomenclator.`;const e=[];H&&e.push(`
      <tr class="grade-draft-row" data-id="new">
        <td class="grade-tip-cell">nou</td>
        <td><input data-field="code" value="${l(H.code)}" placeholder="Prof. / Conf." /></td>
        <td><input data-field="name" value="${l(H.name)}" placeholder="Profesor / Conferentiar" /></td>
        <td class="row-actions">
          <button class="btn btn-small btn-primary" data-action="create-grade">Creeaza</button>
          <button class="btn btn-small btn-ghost" data-action="cancel-grade">Renunta</button>
        </td>
      </tr>
    `),t.length===0&&!H?e.push(`
      <tr>
        <td colspan="4" class="empty-state-cell">Nu exista grade in nomenclator.</td>
      </tr>
    `):e.push(...t.map(a=>`
      <tr data-id="${a.id}">
        <td class="grade-tip-cell">${a.id}</td>
        <td><input data-field="code" value="${l(a.code)}" /></td>
        <td><input data-field="name" value="${l(a.name)}" /></td>
        <td class="row-actions">
          <button class="btn btn-small btn-secondary" data-action="save-grade">Salveaza</button>
          <button class="btn btn-small btn-danger" data-action="delete-grade">Sterge</button>
        </td>
      </tr>
    `)),o.gradesTableBody.innerHTML=e.join(""),o.gradesTableBody.querySelectorAll("tr[data-id='new'] input[data-field]").forEach(a=>{a.addEventListener("input",()=>{if(!H)return;const i=a.dataset.field;H[i]=a.value})}),o.gradesTableBody.querySelectorAll("button[data-action]").forEach(a=>{a.addEventListener("click",async()=>{const i=a.closest("tr");if(!i)return;const s=a.dataset.action;try{if(s==="create-grade"){const d={code:L(i,"code").trim(),name:L(i,"name").trim()};if(!d.code||!d.name){o.gradeFormMsg.textContent="Completeaza gradul si descrierea.";return}await S(`${g}/grades`,"POST",d),H=null,o.gradeFormMsg.textContent="Gradul nou a fost salvat.",await C();return}if(s==="cancel-grade"){H=null,o.gradeFormMsg.textContent="Adaugarea gradului a fost anulata.",ne();return}const r=Number(i.dataset.id);if(s==="save-grade"){const d={code:L(i,"code").trim(),name:L(i,"name").trim()};if(!d.code||!d.name){o.gradeFormMsg.textContent="Gradul si descrierea nu pot fi goale.";return}await S(`${g}/grades/${r}`,"PUT",d),o.gradeFormMsg.textContent=`Gradul ${r} actualizat.`,await C()}else await ht(`${g}/grades/${r}`,o.gradeFormMsg,"Grad sters.")}catch(r){o.gradeFormMsg.textContent=w(r,"Nu am putut salva modificarile la grad."),console.error(r)}})})}function E(){const t=we();o.personSearch.value=Et,o.personListMeta.textContent=Et?`${t.length} persoane afisate din ${p.people.length}.`:`${p.people.length} persoane in nomenclator.`,o.peopleListBody.innerHTML=t.length===0?`
      <tr>
        <td colspan="5" class="empty-state-cell">Nu exista persoane care sa corespunda filtrului.</td>
      </tr>
    `:t.map(c=>`
      <tr data-id="${c.id}" class="${c.id===x?"is-selected":""}">
        <td>${c.id}</td>
        <td>${l(c.fullName)}</td>
        <td>${l(c.gradeCode||"-")}</td>
        <td>${l((c.contractType||"DN").toUpperCase()==="DD"?"DD":"DN")}</td>
        <td>${l(c.status||Nt(Qt(c)))}</td>
      </tr>
    `).join(""),o.peopleListBody.querySelectorAll("tr[data-id]").forEach(c=>{c.addEventListener("click",()=>{const u=Number(c.dataset.id);dt(u)})});const e=p.grades.slice().sort((c,u)=>c.id-u.id).map(c=>{const u=c.code===h.gradeCode?"selected":"";return`<option value="${l(c.code)}" ${u}>${l(c.code)}</option>`}).join(""),a=n("personGrade");a.innerHTML=e;const i=xe();n("personName").value=h.fullName,a.value=h.gradeCode||p.grades[0]?.code||"",n("personTitle").value=h.title,n("personTenure").value=h.tenureYears,n("personContract").value=h.contractType||"DN",n("personHolder").checked=h.holder,n("personDeparted").checked=h.departed,n("personVacant").checked=h.vacant;const s=Nt(h);o.personDerivedStatus.textContent=s,o.personDerivedStatus.className=`status-badge ${Ha(s)}`,o.personSelectionMeta.textContent=$?"Persoana noua. Completeaza fisa si salveaza.":i?`Selectat: ${i.fullName} | Grad: ${i.gradeCode||"-"} | Vechime: ${i.tenureYears??0}`:"Nu exista o persoana selectata.";const r=j(),d=r.findIndex(c=>c.id===x);n("personFirstBtn").disabled=$||r.length===0||d<=0,n("personPrevBtn").disabled=$||r.length===0||d<=0,n("personNextBtn").disabled=$||r.length===0||d===-1||d>=r.length-1,n("personLastBtn").disabled=$||r.length===0||d>=r.length-1,n("personDeleteBtn").disabled=$||x===null,n("personCancelBtn").disabled=!$&&i===void 0,n("personSaveBtn").textContent=$?"Creeaza":"Salveaza"}function ga(){o.configTableBody.innerHTML=p.configEntries.map(t=>`
    <tr data-id="${t.id}">
      <td>${t.id}</td>
      <td><input data-field="entryKey" value="${l(t.entryKey)}" /></td>
      <td><input data-field="entryValue" value="${l(t.entryValue||"")}" /></td>
      <td class="row-actions"><button class="btn btn-small btn-secondary" data-action="save-config">Salveaza</button></td>
    </tr>
  `).join(""),o.configTableBody.querySelectorAll('button[data-action="save-config"]').forEach(t=>{t.addEventListener("click",async()=>{const e=t.closest("tr");if(!e)return;const a=Number(e.dataset.id),i={entryKey:L(e,"entryKey"),entryValue:L(e,"entryValue")};await S(`${g}/settings/config/${a}`,"PUT",i),o.settingsMsg.textContent=`Config ${a} salvat.`,await C()})})}function Ee(t){const e=p.grades.find(a=>ae(a.code)===t);return e?.code?e.code:{1:"Prof.",2:"Conf.",3:"S.l.",4:"Asist."}[t]||`Tip ${t}`}function ze(){const t=new Map(p.positionLoadSettings.map(e=>[e.tip,e]));return[{label:"Prof.",hint:"limita unica pentru profesor",setting:t.get(1),field:"fizic"},{label:"Conf.",hint:"limita unica pentru conferentiar",setting:t.get(2),field:"fizic"},{label:"S.l. ocupat",hint:"post ocupat",setting:t.get(3),field:"fizic"},{label:"S.l. vacant",hint:"post vacant",setting:t.get(3),field:"vacant"},{label:"Asist. DN",hint:"durata nedeterminata",setting:t.get(4),field:"fizic"},{label:"Asist. DD",hint:"durata determinata",setting:t.get(4),field:"fizicPlecat"},{label:"Asist. vacant",hint:"post vacant",setting:t.get(4),field:"vacant"}]}function ba(){const t=Array.from(new Set([...p.positionLoadSettings.map(e=>e.tip),...p.positionDistributionSettings.map(e=>e.tip)])).sort((e,a)=>e-a);o.settingsTipLegend.innerHTML=t.map(e=>`
    <span class="settings-tip-chip">
      <strong>${e}</strong>
      <span>${l(Ee(e))}</span>
    </span>
  `).join("")}function va(){o.settingsSummaryBody.innerHTML=ze().map(t=>`
    <tr>
      <td>${l(t.label)}</td>
      <td>${l(v(t.setting?.[t.field]??0))}</td>
    </tr>
  `).join("")}function ha(){o.positionLoadsTableBody.innerHTML=ze().map(t=>`
    <tr data-id="${t.setting?.id??""}" data-setting-field="${t.field}">
      <td class="settings-tip-cell">
        <strong>${l(t.label)}</strong>
        <span>${l(t.hint)}</span>
      </td>
      <td><input data-field="value" type="number" min="0" value="${t.setting?.[t.field]??0}" /></td>
    </tr>
  `).join("")}function ya(){const t=new Map;for(const e of p.positions){const a=ae(e.gradeCode);if(!a)continue;const i=t.get(a)??{fizic:0,fizicDn:0,fizicDd:0,fizicPlecat:0,vacant:0};Y(e)?i.vacant++:Qe(e)?i.fizicPlecat++:(i.fizic++,(e.contractType||"DN").toUpperCase()==="DD"?i.fizicDd++:i.fizicDn++),t.set(a,i)}o.positionDistributionsTableBody.innerHTML=p.positionDistributionSettings.map(e=>`
    <tr data-id="${e.id}">
      <td class="settings-tip-cell">
        <strong>${e.tip}</strong>
        <span>${l(Ee(e.tip))}</span>
      </td>
      <td><input data-field="fizic" type="number" value="${t.get(e.tip)?.fizic??0}" readonly /></td>
      <td><input data-field="fizicDn" type="number" value="${t.get(e.tip)?.fizicDn??0}" readonly /></td>
      <td><input data-field="fizicDd" type="number" value="${t.get(e.tip)?.fizicDd??0}" readonly /></td>
      <td><input data-field="fizicPlecat" type="number" value="${t.get(e.tip)?.fizicPlecat??0}" readonly /></td>
      <td><input data-field="vacant" type="number" value="${t.get(e.tip)?.vacant??0}" readonly /></td>
    </tr>
  `).join("")}function Ca(){o.rulesTableBody.innerHTML=p.rules.map(t=>`
    <tr data-id="${t.id}">
      <td>${t.id}</td>
      <td><input data-field="scope" value="${l(t.scope||"")}" /></td>
      <td><input data-field="key" value="${l(t.key)}" /></td>
      <td><input data-field="value" value="${l(t.value||"")}" /></td>
      <td><input data-field="note" value="${l(t.note||"")}" /></td>
      <td class="row-actions"><button class="btn btn-small btn-secondary" data-action="save-rule">Salveaza</button></td>
    </tr>
  `).join(""),o.rulesTableBody.querySelectorAll('button[data-action="save-rule"]').forEach(t=>{t.addEventListener("click",async()=>{const e=t.closest("tr");if(!e)return;const a=Number(e.dataset.id),i={id:a,scope:L(e,"scope"),key:L(e,"key"),value:L(e,"value"),note:L(e,"note")};await S(`${g}/rules/${a}`,"PUT",i),o.settingsMsg.textContent="Regula salvata.",await C()})})}async function Sa(){const t=Array.from(o.positionLoadsTableBody.querySelectorAll("tr[data-id]")),e=new Map;for(const a of t){const i=Number(a.dataset.id),s=He(p.positionLoadSettings,i);if(!s)continue;const r=e.get(i)??{...s},d=a.dataset.settingField;(d==="fizic"||d==="fizicPlecat"||d==="vacant")&&(r[d]=b(L(a,"value"))??0),e.set(i,r)}for(const[a,i]of e)await S(`${g}/settings/position-loads/${a}`,"PUT",i)}function Ne(){const t=new Map(p.workloadSummary.map(e=>[e.id,e]));return Ct().filter(e=>{const a=(e.course?.code||"").toLowerCase(),i=(e.course?.name||"").toLowerCase(),s=(e.faculty||"").toLowerCase(),r=(e.program||"").toLowerCase(),d=(e.series||"").toLowerCase();return!(Tt&&!a.includes(Tt)||$t&&!i.includes($t)||Lt&&!s.includes(Lt)||Bt&&!r.includes(Bt)||Pt&&!d.includes(Pt)||Mt&&String(e.yearOfStudy??"")!==Mt||At&&String(e.sem??"")!==At)}).sort((e,a)=>q(e.faculty).localeCompare(q(a.faculty),"ro")||(e.yearOfStudy??0)-(a.yearOfStudy??0)||(e.sem??0)-(a.sem??0)||(e.series||"").localeCompare(a.series||"","ro")||nt(e).localeCompare(nt(a),"ro")||ot(e).localeCompare(ot(a),"ro")||(e.totalHours??t.get(e.id)?.semConvTotal??0)-(a.totalHours??t.get(a.id)?.semConvTotal??0)||e.id-a.id)}function qt(){const t=new Map(p.workloadSummary.map(s=>[s.id,s])),e=Ne(),a=e.reduce((s,r)=>s+(r.totalHours??t.get(r.id)?.semConvTotal??0),0),i=e.reduce((s,r)=>s+T(r,"C")+T(r,"S")+T(r,"L")+T(r,"P"),0);o.existingWorkloadsMsg.textContent=`${e.length} workload-uri afisate din ${Ct().length}. Total ore standard: ${v(a)}. Total ore fizice: ${v(i)}.`,o.workloadsTableBody.innerHTML=e.map(s=>{const r=t.get(s.id);return`
      <tr data-id="${s.id}">
        <td>${s.id}</td>
        <td>${l(s.course?.code||"")}</td>
        <td>${l(Je(s))}</td>
        <td>${l(q(s.faculty))}</td>
        <td>${l(s.program||"")}</td>
        <td>${l(it(s.yearOfStudy))}</td>
        <td>${l(s.series||"")}</td>
        <td>${l(s.sem??"")}</td>
        <td>${l(s.groups??"")}</td>
        <td>${l(s.subgroups??"")}</td>
        <td>${v(s.totalHours??r?.semConvTotal)}</td>
        <td>${v(r?.weeklyConvTotal)}</td>
        <td class="row-actions">
          <button class="btn btn-small btn-secondary" data-action="edit-workload">Editeaza</button>
          <button class="btn btn-small btn-secondary" data-action="select-workload">Vezi in stat</button>
          <button class="btn btn-small btn-danger" data-action="delete-workload">Sterge</button>
        </td>
      </tr>
    `}).join(""),o.workloadsTableBody.querySelectorAll("button[data-action]").forEach(s=>{s.addEventListener("click",async()=>{const r=s.closest("tr");if(!r)return;const d=Number(r.dataset.id);if(s.dataset.action==="edit-workload"){const u=p.workloads.find(m=>m.id===d);if(!u)return;G=d,V=null,_a(u),o.workloadFormMsg.textContent="Workload-ul existent a fost incarcat in constructor. Modifica datele si apasa Salveaza modificarile.",n("noteDraftAddBtn").textContent="Salveaza modificarile",n("workloadCreateBtn").textContent="Salveaza modificarile",n("workloadCourseSelect").focus();return}if(s.dataset.action==="select-workload"){W=d,I="workload",o.allocationWorkloadSelect.value=String(d),O(),U(),Ot("stat");return}const c=p.allocations.filter(u=>u.workload?.id===d).map(u=>F(u.position)).filter((u,m,y)=>y.indexOf(u)===m);c.length&&!window.confirm(`Acest workload are ore in posturile: ${c.join(", ")}.

Daca il stergi, aceste ore dispar din posturile respective. Continui?`)||await ht(`${g}/workloads/${d}`,o.workloadFormMsg,"Intrarea din nota a fost stearsa.")})})}function X(){const t=V?"Editezi o linie existenta din nota. Dupa salvare, randul este actualizat.":P.length?`${P.length} linii pregatite pentru export sau import.`:"Nota in lucru este goala.";o.noteDraftMsg.textContent=R||t,o.workloadDraftTableBody.innerHTML=P.length===0?'<tr><td colspan="12" class="empty-state-cell">Nu ai inca linii in nota standard.</td></tr>':P.map((e,a)=>`
      <tr data-draft-id="${e.id}">
        <td>${a+1}</td>
        <td>${l(e.courseCode)}</td>
        <td>${l(e.courseName)}</td>
        <td>${l(e.faculty)}</td>
        <td>${l(e.program)}</td>
        <td>${l(it(b(e.yearOfStudy)))}</td>
        <td>${l(e.series)}</td>
        <td>${l(e.sem)}</td>
        <td>${l(e.groups)}</td>
        <td>${l(e.subgroups)}</td>
        <td>${l(e.totalHours)}</td>
        <td class="row-actions">
          <button class="btn btn-small btn-secondary" data-action="edit-draft">Editeaza</button>
          <button class="btn btn-small btn-danger" data-action="remove-draft">Sterge</button>
        </td>
      </tr>
    `).join(""),o.workloadDraftTableBody.querySelectorAll("button[data-action]").forEach(e=>{e.addEventListener("click",()=>{const a=e.closest("tr");if(!a)return;const i=a.dataset.draftId;if(i){if(e.dataset.action==="edit-draft"){const s=P.find(r=>r.id===i);if(!s)return;V=i,R="",Va(s),o.workloadFormMsg.textContent=`Linia ${s.courseCode||s.courseName} a fost incarcata in formular pentru editare.`,X(),n("workloadCourseSelect").focus();return}P=P.filter(s=>s.id!==i),V===i&&pt(),R="Linia a fost eliminata din nota standard.",X()}})})}function ka(){o.summaryTableBody.innerHTML=p.workloadSummary.map(t=>`
    <tr>
      <td>${l(t.courseCode||"")}</td>
      <td>${l(t.courseName||"")}</td>
      <td>${l(t.sem)}</td>
      <td>${l(t.groups??"")}</td>
      <td>${l(t.subgroups??"")}</td>
      <td>${v(t.weeklyConvC)}</td>
      <td>${v(t.weeklyConvS)}</td>
      <td>${v(t.weeklyConvL)}</td>
      <td>${v(t.weeklyConvP)}</td>
      <td>${v(t.weeklyConvTotal)}</td>
      <td>${v(t.semConvTotal)}</td>
    </tr>
  `).join("")}function De(){return new Map(p.configEntries.map(t=>[t.entryKey,t.entryValue||""]))}function kt(t){return De().get(t)?.trim()||""}function K(t){if(t==null||Number.isNaN(t))return"-";const e=Math.round(Number(t)*100)/100;return Number.isInteger(e)?String(e):e.toFixed(2).replace(/0+$/,"").replace(/\.$/,"")}function wa(){const t=kt("academic_year_label");if(t)return t;const e=new Date,a=e.getFullYear();return e.getMonth()+1>=10?`${a}-${a+1}`:`${a-1}-${a}`}function xa(){const t=kt("faculty_name");if(t)return t;const e=[...new Set(p.workloads.map(a=>q(a.faculty)).filter(Boolean))];return e.length===1?`Facultatea ${e[0]}`:e.length>1?`Facultati / programe: ${e.join(", ")}`:"Facultatea"}function Ta(){return kt("department_name")||"Departament / Catedra"}function $a(){return kt("prepared_by")||"Intocmit automat din platforma web"}function La(){return kt("approved_by")||"Vizat / aprobat"}function Ba(){return Z()}function Pa(t){const e=Q(t),a=F(t),i=e?.title?.trim();return!i||Y(t)?a:`${i} ${a}`.trim()}function Ma(t){const e=new Map;return p.allocations.filter(a=>a.position?.id===t.id&&a.workload).forEach(a=>{const i=a.workload;if(!i||!Zt(i))return;const s=(a.activityType||"").toUpperCase()||"-",r=`${i.id}|${s}`,d=e.get(r)??{sortYear:i.yearOfStudy??0,sortSeries:i.series||"",sortDiscipline:vt(i),sortSem:i.sem??a.sem??0,activityType:s,discipline:vt(i),faculty:q(i.faculty)||"-",year:it(i.yearOfStudy)||"-",series:i.series||"-",students:i.students===null||i.students===void 0?"-":String(i.students),groups:i.groups===null||i.groups===void 0?"-":String(i.groups),subgroups:i.subgroups===null||i.subgroups===void 0?"-":String(i.subgroups),sem:i.sem??a.sem??0,physicalHours:0,loadUnits:0};d.physicalHours+=yt(a)??0,d.loadUnits+=Ft(a),e.set(r,d)}),[...e.values()].sort((a,i)=>a.sortYear-i.sortYear||a.sortSeries.localeCompare(i.sortSeries,"ro")||a.sortDiscipline.localeCompare(i.sortDiscipline,"ro")||a.sortSem-i.sortSem||a.activityType.localeCompare(i.activityType,"ro"))}function Aa(t){const e=t.activityType==="C",a=t.sem===1&&e?K(t.physicalHours):"-",i=t.sem===1&&!e?K(t.physicalHours):"-",s=t.sem===1?K(t.loadUnits):"-",r=t.sem===2&&e?K(t.physicalHours):"-",d=t.sem===2&&!e?K(t.physicalHours):"-",c=t.sem===2?K(t.loadUnits):"-",u=K(t.loadUnits);return`
    <tr>
      <td>${l(t.activityType)}</td>
      <td>${l(t.discipline)}</td>
      <td>${l(t.faculty)}</td>
      <td>${l(t.year)}</td>
      <td>${l(t.series)}</td>
      <td>${l(t.students)}</td>
      <td>${l(t.groups)}</td>
      <td>${l(t.subgroups)}</td>
      <td>${l(a)}</td>
      <td>${l(i)}</td>
      <td>${l(s)}</td>
      <td>${l(r)}</td>
      <td>${l(d)}</td>
      <td>${l(c)}</td>
      <td>${l(u)}</td>
    </tr>
  `}function Ea(){const t=Ba(),e=xa(),a=Ta(),i=wa(),s=$a(),r=La(),d=t.map(c=>{const u=Q(c),m=Ma(c),y=m.reduce((Ht,_e)=>Ht+_e.loadUnits,0),B=c.gradeCode||u?.gradeCode||"-",_=Pa(c),wt=u?.tenureYears??c.tenureYears??0,rt=u?.holder?"da":"nu";return`
      <section class="report-position">
        <div class="position-meta">
          <strong>${l(_)}</strong>
          <span>Grad: ${l(B)}</span>
          <span>Vechime: ${l(String(wt))} ani</span>
          <span>Titular: ${l(rt)}</span>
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
            ${m.length?m.map(Ht=>Aa(Ht)).join(""):'<tr><td colspan="15" class="report-empty">Post fara alocari.</td></tr>'}
            <tr class="report-total-row">
              <td colspan="14">Total</td>
              <td>${l(K(y))}</td>
            </tr>
          </tbody>
        </table>
      </section>
    `}).join("");return`<!doctype html>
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
        <p>${l(e)}</p>
        <p>${l(a)}</p>
      </div>
      <div><p>Anul universitar ${l(i)}</p></div>
    </header>
    <div class="report-title">Stat de functii</div>
    ${d}
    <footer class="report-foot">
      <div>${l(r)}</div>
      <div>${l(s)}</div>
    </footer>
  </div>
</body>
</html>`}function za(){const t=window.open("","_blank");if(!t)throw new Error("Browserul a blocat deschiderea ferestrei de raport.");t.document.open(),t.document.write(Ea()),t.document.close()}function Na(){return[...p.grades].sort((t,e)=>t.id-e.id)}function Da(){const t=new Set(p.allocations.map(a=>a.position?.id??null).filter(a=>a!==null)),e=new Map;return p.positions.filter(a=>t.has(a.id)).forEach(a=>{const i=a.gradeCode||"-";e.set(i,(e.get(i)||0)+1)}),e}function ut(){if(o.optimizeBox.classList.remove("is-error","is-busy"),_t){o.optimizeBox.classList.add("is-busy"),o.optimizeBox.innerHTML=`
      <p class="supporting">
        Rulez optimizarea pe baza workload-urilor, posturilor si setarilor curente.
        Dupa finalizare, solutia ramane vizibila direct in acest tab.
      </p>
    `;return}if(at){o.optimizeBox.classList.add("is-error"),o.optimizeBox.innerHTML=`
      <strong>Eroare la optimizare</strong>
      <p class="supporting">${l(at)}</p>
    `;return}const t=new Set(p.allocations.map(d=>d.position?.id??null).filter(d=>d!==null)).size,e=D?.allocations??p.allocations.length,a=D?.positionsUsed??t,i=D?.algorithm?D.algorithm.replaceAll("_"," ").toLowerCase():null,s=D?[["Algoritm",i||"-"],["Status",D.status||"-"],["Posturi vacante create",String(D.createdVacantPositions??"-")],["Alocari automate create",String(D.createdAutoAllocations??"-")],["Split-uri penalizate",String(D.splitPenalty??"-")],["Noduri vizitate",String(D.visitedNodes??"-")]]:[],r=et||(p.allocations.length?"Aceasta este solutia curenta din baza. Poti rerula optimizarea daca ai modificat nota de sarcini, posturile sau setarile.":"Nu exista inca o solutie generata. Dupa rulare, rezultatul ramane disponibil aici si se reflecta apoi in Stat de functii.");o.optimizeBox.innerHTML=`
    <div class="preview-grid">
      <div><span>Alocari create</span><strong>${l(String(e))}</strong></div>
      <div><span>Posturi folosite</span><strong>${l(String(a))}</strong></div>
      ${s.map(([d,c])=>`
        <div><span>${l(d)}</span><strong>${l(c)}</strong></div>
      `).join("")}
    </div>
    <p class="supporting">${l(r)}</p>
  `}function Ia(){const t=De();o.optimizeFormula.textContent=t.get("f")||"-";const e=[["Nr ore calculate",t.get("nr_ore_calculate")||"-"],["Var explicite",t.get("var_explicite")||"-"],["Var implicite",t.get("var_implicite")||"-"],["Nr iteratii",t.get("nr_iteratii")||"-"],["Val max F",t.get("max_f")||"-"],["Beta",t.get("beta")||"-"]];o.optimizeParams.innerHTML=e.map(([u,m])=>`
    <div class="optimize-param-card">
      <span>${l(u)}</span>
      <strong>${l(m)}</strong>
    </div>
  `).join("");const a=Array.from({length:15},(u,m)=>m+1).filter(u=>{const m=(t.get(`g${u}`)||"").trim(),y=(t.get(`h${u}`)||"").trim();return u!==5&&!!(m||y)&&!(m==="0"&&y==="0")});o.optimizeConstraintsBody.innerHTML=a.map(u=>`
    <tr>
      <td>${l(t.get(`g${u}`)||"-")}</td>
      <td>x${u}</td>
      <td>${l(t.get(`h${u}`)||"-")}</td>
    </tr>
  `).join("")||'<tr><td colspan="3" class="empty-state-cell">Nu exista restrictii configurate.</td></tr>';const i=Array.from(t.entries()).filter(([u,m])=>/^x\d+$/.test(u)&&/x/i.test(m)).sort((u,m)=>Number(u[0].slice(1))-Number(m[0].slice(1)));o.optimizeImplicitBody.innerHTML=i.map(([u,m])=>`
    <tr>
      <td>${l(u)}</td>
      <td>${l(m)}</td>
    </tr>
  `).join("")||'<tr><td colspan="2" class="empty-state-cell">Nu exista variabile implicite.</td></tr>';const s=new Set(p.allocations.map(u=>u.position?.id??null).filter(u=>u!==null)).size,r=[["Workload-uri",String(p.workloads.length)],["Chunk-uri alocate",String(p.allocations.length)],["Posturi totale",String(p.positions.length)],["Posturi folosite",String(s)]];o.optimizeRunStats.innerHTML=r.map(([u,m])=>`
    <div class="optimize-stat-card">
      <span>${l(u)}</span>
      <strong>${l(m)}</strong>
    </div>
  `).join("");const d=Na();o.optimizeInitialBody.innerHTML=d.map((u,m)=>`
    <tr>
      <td>x${m+1} - ${l(u.code)}</td>
      <td>${l(t.get(`x${m+1}`)||"0")}</td>
    </tr>
  `).join("");const c=Da();o.optimizeSolutionBody.innerHTML=d.map((u,m)=>`
    <tr>
      <td>x${m+1} - ${l(u.code)}</td>
      <td>${l(String(c.get(u.code)||0))}</td>
    </tr>
  `).join(""),ut()}function Wa(){if(!p.validations.length){o.validationList.innerHTML='<div class="issue issue-ok">Nu exista probleme raportate.</div>';return}o.validationList.innerHTML=p.validations.map(t=>`
    <article class="issue ${t.severity==="ERROR"?"issue-error":"issue-warn"}">
      <div class="issue-head"><strong>${l(t.severity)}</strong><span>${l(t.courseCode||"-")}</span></div>
      <p>${l(t.message)}</p>
    </article>
  `).join("")}function st(){o.statPositionSearch.value=jt;const t=jt.trim().toLowerCase(),e=Z(),a=e.filter(d=>t?[F(d),d.gradeCode||"",d.status||"",d.type||""].join(" ").toLowerCase().includes(t):!0);o.positionsTableBody.innerHTML=a.map(d=>`
    <tr data-id="${d.id}" draggable="true" class="${d.id===k?"is-selected":""}">
      <td>${Wt(d.id)??"-"}</td>
      <td>${l(F(d))}</td>
      <td>${l(d.gradeCode||"-")}</td>
    </tr>
  `).join("")||'<tr><td colspan="3" class="empty-state-cell">Nu exista posturi care sa corespunda filtrului.</td></tr>',o.positionsTableBody.querySelectorAll("tr[data-id]").forEach(d=>{d.addEventListener("dragstart",c=>{c.dataTransfer?.setData("text/plain",d.dataset.id||""),c.dataTransfer?.setDragImage(d,12,12)}),d.addEventListener("dragover",c=>{c.preventDefault()}),d.addEventListener("drop",async c=>{c.preventDefault();const u=Number(c.dataTransfer?.getData("text/plain")),m=Number(d.dataset.id);!u||!m||u===m||await Oa(u,m)}),d.addEventListener("click",()=>{k=Number(d.dataset.id),I="post",o.allocationMsg.textContent="",st(),J(),O(),U()})});const i=p.positions.find(d=>d.id===k)??null,s=Q(i),r=i?e.findIndex(d=>d.id===i.id):-1;o.positionDetailsBox.innerHTML=i?`
    <h4>Detalii post selectat</h4>
    <dl class="stat-detail-list">
      <div><dt>Nr. post</dt><dd>${l(String(Wt(i.id)??"-"))}</dd></div>
      <div><dt>Nume</dt><dd>${l(F(i))}</dd></div>
      <div><dt>Grad</dt><dd>${l(i.gradeCode||"-")}</dd></div>
      <div><dt>Titlu</dt><dd>${l(s?.title||"-")}</dd></div>
      <div><dt>Vechime</dt><dd>${l(String(s?.tenureYears??i.tenureYears??"-"))}</dd></div>
      <div><dt>Durata contract</dt><dd><select id="selectedPositionContract" class="inline-select"><option value="DN" ${(i.contractType||"DN").toUpperCase()!=="DD"?"selected":""}>DN</option><option value="DD" ${(i.contractType||"").toUpperCase()==="DD"?"selected":""}>DD</option></select></dd></div>
      <div><dt>Titular</dt><dd>${s?.holder?"da":"nu"}</dd></div>
      <div><dt>Plecat</dt><dd>${s?.departed?"da":"nu"}</dd></div>
      <div><dt>Vacant</dt><dd>${Y(i)?"da":"nu"}</dd></div>
      <div><dt>ID post</dt><dd>${i.id}</dd></div>
    </dl>
  `:`
    <h4>Detalii post selectat</h4>
    <p class="supporting">Alege un post din lista pentru a vedea detaliile personale si starea lui curenta.</p>
  `,o.statPositionUpBtn.disabled=!i||r<=0,o.statPositionDownBtn.disabled=!i||r<0||r>=e.length-1,o.statDeletePositionBtn.disabled=!i,o.statClearPositionBtn.disabled=!i,document.getElementById("selectedPositionContract")?.addEventListener("change",async d=>{if(!i)return;const c=d.target.value;try{await S(`${g}/positions/${i.id}`,"PUT",{...i,contractType:c}),o.positionOrderMsg.textContent="Durata contractului a fost actualizata.",await C()}catch(u){o.positionOrderMsg.textContent=w(u,"Nu am putut actualiza durata contractului."),console.error(u)}})}function Ie(){return p.allocations.filter(t=>t.position?.id===k).sort((t,e)=>(t.sortIndex??Number.MAX_SAFE_INTEGER)-(e.sortIndex??Number.MAX_SAFE_INTEGER)||t.id-e.id)}function Fa(t){const e=[t?.course?.name||"",t?.course?.code||"",t?.course?.cycle||""].join(" ").toLowerCase();return e.includes("doctorat")||e.includes("conducere")||/\bdr\b/.test(e)}function ce(t,e){return Fa(t)?3:(e||"").toUpperCase()==="C"?0:1}function We(){const t=new Map;return Ie().forEach(e=>{const a=e.workload??null,i=(e.activityType||"C").toUpperCase(),s=`${a?.id??"none"}|${i}`;t.has(s)||t.set(s,{key:s,workloadId:a?.id??null,activityType:i,workload:a,allocations:[],sortIndex:e.sortIndex??Number.MAX_SAFE_INTEGER,physicalHours:0,loadUnits:0});const r=t.get(s);r.allocations.push(e),r.sortIndex=Math.min(r.sortIndex,e.sortIndex??Number.MAX_SAFE_INTEGER),r.physicalHours+=yt(e)??0,r.loadUnits+=Ft(e)}),[...t.values()].sort((e,a)=>ce(e.workload,e.activityType)-ce(a.workload,a.activityType)||(e.workload?.yearOfStudy??0)-(a.workload?.yearOfStudy??0)||(e.workload?.sem??0)-(a.workload?.sem??0)||(e.workload?.series||"").localeCompare(a.workload?.series||"","ro")||vt(e.workload).localeCompare(vt(a.workload),"ro")||e.activityType.localeCompare(a.activityType,"ro")||e.sortIndex-a.sortIndex)}function J(){const t=p.positions.find(r=>r.id===k)??null,e=We(),a=Be(t?.id),i=Le(t);o.statSelectedName.textContent=t?F(t):"Alege un post",o.statSelectedGrade.textContent=t?.gradeCode||"-",o.statSelectedLoad.textContent=v(a),o.statSelectedCap.textContent=v(i);const s=!!t&&i>0&&a>i+1e-4;if(o.statSelectedLoad.classList.toggle("is-overload",s),o.statSelectedLoad.parentElement?.classList.toggle("is-overload",s),o.allocationMeta.textContent=t?`Post selectat: ${F(t)} | Grad: ${t.gradeCode||"-"} | Incarcare curenta: ${v(a)} | Incarcare maxima: ${v(i)}${s?" | ATENTIE: depasire de incarcare":""}`:"Alege un post din tabelul de mai sus pentru a vedea alocarile.",!t){o.allocationsTableBody.innerHTML='<tr><td colspan="9">Nu exista post selectat.</td></tr>',n("saveAllocationOrderBtn").disabled=!0;return}if(!e.length){o.allocationsTableBody.innerHTML='<tr><td colspan="9">Postul selectat nu are alocari.</td></tr>',n("saveAllocationOrderBtn").disabled=!0;return}n("saveAllocationOrderBtn").disabled=!1,o.allocationsTableBody.innerHTML=e.map(r=>`
    <tr
      data-key="${l(r.key)}"
      data-workload-id="${r.workloadId??""}"
      data-activity-type="${l(r.activityType)}"
      class="${r.workloadId===W&&r.activityType===M?"is-selected":""}"
    >
      <td>${l(r.activityType)}</td>
      <td>${l(vt(r.workload))}</td>
      <td>${l(Yt(r.workload))}</td>
      <td>${l(r.workload?.groups??"")}</td>
      <td>${l(r.workload?.subgroups??"")}</td>
      <td>${l(`${v(r.physicalHours)} ore ${Te(r.activityType)}`)}</td>
      <td>${v(r.loadUnits)}</td>
      <td class="row-actions order-actions">
        <button class="btn btn-small btn-ghost" data-action="move-allocation-up">Sus</button>
        <button class="btn btn-small btn-ghost" data-action="move-allocation-down">Jos</button>
      </td>
      <td class="row-actions">
        <button class="btn btn-small btn-danger" data-action="clear-allocation">Sterge</button>
      </td>
    </tr>
  `).join(""),o.allocationsTableBody.querySelectorAll("tr[data-key]").forEach(r=>{r.addEventListener("click",d=>{if(d.target?.closest("button"))return;const u=r.dataset.workloadId?Number(r.dataset.workloadId):null,m=r.dataset.activityType||"C",y=u!==null?p.workloads.find(B=>B.id===u)??null:null;u!==null&&Zt(y)&&(W=u,M=m,I="workload",o.allocationWorkloadSelect.value=String(u),o.workloadAllocationMsg.textContent="",J(),O(),U())})}),o.allocationsTableBody.querySelectorAll("button[data-action]").forEach(r=>{r.addEventListener("click",async()=>{const d=r.closest("tr");if(!d)return;const c=d.dataset.key||"",u=r.dataset.action;if(u==="move-allocation-up"){me(c,-1);return}if(u==="move-allocation-down"){me(c,1);return}o.allocationMsg.textContent="Sterg alocarea...";try{const m=e.find(y=>y.key===c);if(!m)return;await Promise.all(m.allocations.map(y=>S(`${g}/allocations/${y.id}/clear`,"POST"))),o.allocationMsg.textContent="Alocarea a fost stearsa.",await C()}catch(m){o.allocationMsg.textContent="Nu am putut sterge alocarea.",console.error(m)}})})}function ue(t){return t?$e(t):"-"}function Fe(){return p.allocations.filter(t=>t.workload?.id===W).sort((t,e)=>(t.sortIndex??Number.MAX_SAFE_INTEGER)-(e.sortIndex??Number.MAX_SAFE_INTEGER)||t.id-e.id)}function Oe(){const t=new Map;return Fe().forEach(e=>{const a=e.position?.id??null,i=String(a??`vacant-${e.id}`),s=a!==null?p.positions.find(d=>d.id===a):void 0;t.has(i)||t.set(i,{positionId:a,positionLabel:s?.gradeCode||s?.type||"-",personLabel:s?F(s):"Vacant",gradeLabel:s?.gradeCode||s?.type||"-",allocations:[],sortIndex:e.sortIndex??Number.MAX_SAFE_INTEGER,typesLabel:"",hoursLabel:"",media:0});const r=t.get(i);r.allocations.push(e),r.sortIndex=Math.min(r.sortIndex,e.sortIndex??Number.MAX_SAFE_INTEGER)}),[...t.values()].map(e=>{const a=e.allocations.map(d=>(d.activityType||"").toUpperCase()).filter((d,c,u)=>u.indexOf(d)===c),s=[...e.allocations.reduce((d,c)=>{const u=(c.activityType||"").toUpperCase()||"-",m=yt(c)??0;return d.set(u,(d.get(u)??0)+m),d},new Map).entries()].sort((d,c)=>d[0].localeCompare(c[0],"ro")).map(([d,c])=>`${d} ${v(c)}`).join(", "),r=e.allocations.reduce((d,c)=>d+Ft(c),0);return{...e,typesLabel:a.join(", "),hoursLabel:s,media:r}}).sort((e,a)=>(Wt(e.positionId)??Number.MAX_SAFE_INTEGER)-(Wt(a.positionId)??Number.MAX_SAFE_INTEGER)||e.sortIndex-a.sortIndex||(e.positionId??Number.MAX_SAFE_INTEGER)-(a.positionId??Number.MAX_SAFE_INTEGER))}function O(){const t=St();ia(t);const e=Oe(),a=p.positions.find(c=>c.id===k)??null,i=T(t,M),s=Ae(),r=aa(),d=c=>{const u=T(t,c),m=Ze(t,c),y=Pe(t?.id??null,c),B=Math.max(u-y,0);return`
      <div><dt>${Te(c)}</dt><dd>${v(m)} / sapt. | ${v(u)} total | ${v(y)} alocate | ${v(B)} ramase</dd></div>
    `};if(o.workloadAllocationMeta.textContent=t?`Intrare selectata din nota: ${ue(t)} | An/serie: ${Yt(t)} | Grupe: ${t.groups??"-"} | Semigrupe: ${t.subgroups??"-"}`:"Alege o disciplina exacta din nota pentru a vedea persoanele alocate pe materia respectiva.",o.statSituationName.textContent=t?`Materia selectata: ${ue(t)}`:"",o.statActivityButtons.querySelectorAll("button[data-activity]").forEach(c=>{const u=c.dataset.activity||"C";c.classList.toggle("btn-primary",u===M),c.classList.toggle("btn-ghost",u!==M),c.disabled=T(t,u)<=0}),o.statAvailableHours.textContent=v(s),o.statTotalHours.textContent=v(i),o.statHoursToAdd.innerHTML=sa(s).map(c=>`<option value="${l(c)}">${l(c)}</option>`).join(""),o.statHoursToAdd.disabled=!t||s<=0,o.statAddHoursBtn.disabled=!t||!a||s<=0,o.statWorkloadDetails.innerHTML=t?`
    <h4>Detalii disciplina</h4>
    <dl class="stat-detail-list">
      <div><dt>An / Serie</dt><dd>${l(Yt(t))}</dd></div>
      <div><dt>Nr studenti</dt><dd>${l(String(t.students??"-"))}</dd></div>
      <div><dt>Nr grupe</dt><dd>${l(String(t.groups??"-"))}</dd></div>
      <div><dt>Nr semigrupe</dt><dd>${l(String(t.subgroups??"-"))}</dd></div>
      ${d("C")}
      ${d("S")}
      ${d("L")}
      ${d("P")}
    </dl>
    <p class="supporting">
      Post selectat: ${l(a?F(a):"niciun post selectat")} | Tip curent: ${l(M)} |
      Ore ramase pe disciplina: ${l(v(s))} | Ore libere pe post inainte de cap: ${l(v(r))}
    </p>
  `:`
    <h4>Detalii disciplina</h4>
    <p class="supporting">Alege o disciplina exacta din nota de sarcini pentru a vedea situatia ei si pentru a adauga ore.</p>
  `,!t){o.workloadAllocationsTableBody.innerHTML='<tr><td colspan="8">Nu exista o disciplina selectata din nota.</td></tr>',n("saveWorkloadAllocationOrderBtn").disabled=!0;return}if(!e.length){o.workloadAllocationsTableBody.innerHTML='<tr><td colspan="8">Disciplina selectata nu are inca alocari.</td></tr>',n("saveWorkloadAllocationOrderBtn").disabled=!0;return}n("saveWorkloadAllocationOrderBtn").disabled=!1,o.workloadAllocationsTableBody.innerHTML=e.map((c,u)=>{const m=c.allocations[0];return`
      <tr
        data-position-id="${c.positionId??""}"
        data-first-allocation-id="${m.id}"
        data-first-activity-type="${l((m.activityType||"").toUpperCase())}"
        class="${c.positionId!==null&&c.positionId===k?"is-selected":""}"
      >
        <td>${u+1}</td>
        <td>${l(c.personLabel)}</td>
        <td>${l(c.typesLabel)}</td>
        <td>${l(c.gradeLabel)}</td>
        <td>${l(c.hoursLabel)}</td>
        <td>${v(c.media)}</td>
        <td class="row-actions order-actions">
          <button class="btn btn-small btn-ghost" data-action="move-workload-up">Sus</button>
          <button class="btn btn-small btn-ghost" data-action="move-workload-down">Jos</button>
        </td>
        <td class="row-actions">
          <button class="btn btn-small btn-danger" data-action="clear-workload-allocation">Sterge titular</button>
        </td>
      </tr>
    `}).join(""),o.workloadAllocationsTableBody.querySelectorAll("tr[data-first-allocation-id]").forEach(c=>{c.addEventListener("click",u=>{if(u.target?.closest("button"))return;const y=c.dataset.positionId?Number(c.dataset.positionId):null,B=c.dataset.firstActivityType||"C";y!==null&&(k=y,M=B,I="post",o.allocationMsg.textContent="",st(),J(),O(),U())})}),o.workloadAllocationsTableBody.querySelectorAll("button[data-action]").forEach(c=>{c.addEventListener("click",async()=>{const u=c.closest("tr");if(!u)return;const m=u.dataset.positionId?Number(u.dataset.positionId):null,y=c.dataset.action;if(y==="move-workload-up"){fe(m,-1);return}if(y==="move-workload-down"){fe(m,1);return}o.workloadAllocationMsg.textContent="Sterg alocarea de pe materie...";try{const B=e.find(_=>_.positionId===m);if(!B)return;await Promise.all(B.allocations.map(_=>S(`${g}/allocations/${_.id}/clear`,"POST"))),o.workloadAllocationMsg.textContent="Titularul/alocarea a fost stearsa de pe materie.",await C()}catch(B){o.workloadAllocationMsg.textContent="Nu am putut sterge alocarea de pe materie.",console.error(B)}})})}function pe(t,e){const a=Z(),i=a.findIndex(u=>u.id===t);if(i<0)return;const s=i+e;if(s<0||s>=a.length)return;const r=[...a],[d]=r.splice(i,1);r.splice(s,0,d);const c=new Map(r.map((u,m)=>[u.id,m+1]));p.positions=p.positions.map(u=>({...u,sortIndex:c.get(u.id)??u.sortIndex})),o.positionOrderMsg.textContent="Ordinea posturilor a fost schimbata local. Apasa «Salveaza ordinea».",st(),J(),O()}async function Oa(t,e){const a=Z(),i=a.findIndex(u=>u.id===t),s=a.findIndex(u=>u.id===e);if(i<0||s<0||i===s)return;const r=[...a],[d]=r.splice(i,1);r.splice(s,0,d);const c=new Map(r.map((u,m)=>[u.id,m+1]));p.positions=p.positions.map(u=>({...u,sortIndex:c.get(u.id)??u.sortIndex})),st(),J(),O();try{await S(`${g}/positions/reorder`,"POST",{orderedPositionIds:r.map(u=>u.id)}),o.positionOrderMsg.textContent="Ordinea posturilor a fost salvata.",await C()}catch(u){o.positionOrderMsg.textContent=w(u,"Nu am putut salva ordinea."),console.error(u)}}function me(t,e){if(!k)return;const a=We(),i=a.findIndex(m=>m.key===t);if(i<0)return;const s=i+e;if(s<0||s>=a.length)return;const r=[...a],[d]=r.splice(i,1);r.splice(s,0,d);const c=r.flatMap(m=>m.allocations),u=p.allocations.filter(m=>m.position?.id!==k);p.allocations=[...u,...c.map((m,y)=>({...m,sortIndex:y+1}))],o.allocationMsg.textContent="Ordinea alocarilor a fost schimbata local. Apasa «Salveaza ordinea alocarilor».",J(),O()}function fe(t,e){if(!W)return;const a=Oe(),i=a.findIndex(m=>m.positionId===t);if(i<0)return;const s=i+e;if(s<0||s>=a.length)return;const r=[...a],[d]=r.splice(i,1);r.splice(s,0,d);const c=r.flatMap(m=>m.allocations),u=p.allocations.filter(m=>m.workload?.id!==W);p.allocations=[...u,...c.map((m,y)=>({...m,sortIndex:y+1}))],o.workloadAllocationMsg.textContent="Ordinea pe materie a fost schimbata local. Apasa «Salveaza ordinea pe materie».",O(),J()}function L(t,e){return t.querySelector(`[data-field="${e}"]`)?.value??""}function Ha(t){switch(t.toUpperCase()){case"VACANT":return"is-error";case"PLECAT":return"is-idle";case"TITULAR":return"is-ok";default:return"is-idle"}}function He(t,e){return t.find(a=>a.id===e)}async function ht(t,e,a){try{await S(t,"DELETE"),e.textContent=a,await C()}catch(i){e.textContent=w(i,"Operatia a esuat."),console.error(i)}}async function ge(t,e){t.classList.add("btn-loading"),t.disabled=!0;try{return await e()}finally{t.classList.remove("btn-loading"),t.disabled=!1}}function f(t){return document.getElementById(t)?.value?.trim()||""}function Ge(){const t=b(f("workloadCourseSelect"));return t===null?void 0:p.courses.find(e=>e.id===t)}function Kt(){const t=b(f("workloadCourseSelect"));return{course:t?{id:t}:null,program:f("workloadProgram"),faculty:f("workloadFaculty"),series:f("workloadSeries"),yearOfStudy:b(f("workloadYear")),sem:b(f("workloadSem")),students:b(f("workloadStudents")),groups:b(f("workloadGroups")),subgroups:b(f("workloadSubgroups")),hrsCWeek:b(f("workloadHrsC")),hrsSWeek:b(f("workloadHrsS")),hrsLWeek:b(f("workloadHrsL")),hrsPWeek:b(f("workloadHrsP")),coeffC:b(f("workloadCoeffC")),coeffS:b(f("workloadCoeffS")),coeffL:b(f("workloadCoeffL")),coeffP:b(f("workloadCoeffP")),coeffLanguage:b(f("workloadCoeffLanguage")),coeffExtra:b(f("workloadCoeffExtra")),examType:f("workloadExamType"),totalHours:b(f("workloadFormulaTotal"))}}function Re(t){return[lt(t.courseCode),lt(t.courseName),lt(t.faculty),lt(t.program),A(t.yearOfStudy),lt(t.series),A(t.sem),A(t.groups),A(t.subgroups),A(t.hrsCWeek),A(t.hrsSWeek),A(t.hrsLWeek),A(t.hrsPWeek),A(t.coeffC),A(t.coeffS),A(t.coeffL),A(t.coeffP),A(t.coeffLanguage),A(t.coeffExtra)].join("|")}function be(t){return Re({courseCode:t.course?.code,courseName:t.course?.name,faculty:t.faculty,program:t.program,yearOfStudy:t.yearOfStudy,series:t.series,sem:t.sem,groups:t.groups,subgroups:t.subgroups,hrsCWeek:t.hrsCWeek,hrsSWeek:t.hrsSWeek,hrsLWeek:t.hrsLWeek,hrsPWeek:t.hrsPWeek,coeffC:t.coeffC,coeffS:t.coeffS,coeffL:t.coeffL,coeffP:t.coeffP,coeffLanguage:t.coeffLanguage,coeffExtra:t.coeffExtra})}function ve(t){return Re({courseCode:t.courseCode,courseName:t.courseName,faculty:t.faculty,program:t.program,yearOfStudy:t.yearOfStudy,series:t.series,sem:t.sem,groups:t.groups,subgroups:t.subgroups,hrsCWeek:t.hrsCWeek,hrsSWeek:t.hrsSWeek,hrsLWeek:t.hrsLWeek,hrsPWeek:t.hrsPWeek,coeffC:t.coeffC,coeffS:t.coeffS,coeffL:t.coeffL,coeffP:t.coeffP,coeffLanguage:t.coeffLanguage,coeffExtra:t.coeffExtra})}function lt(t){return String(t??"").trim().toLowerCase()}function A(t){if(t==null||t==="")return"0";const e=Number(String(t).replace(",","."));return Number.isFinite(e)?e.toString():String(t).trim().toLowerCase()}function Ga(){return typeof crypto<"u"&&"randomUUID"in crypto?crypto.randomUUID():`draft-${Date.now()}-${Math.random().toString(16).slice(2)}`}async function Ve(t=!1){const e=await S(`${g}/workloads/preview`,"POST",Kt());if(!e)throw new Error("Preview indisponibil");return o.previewBox.innerHTML=`
    <div class="preview-grid">
      <div><span>Conv C</span><strong>${v(e.weeklyConvC)}</strong></div>
      <div><span>Conv S</span><strong>${v(e.weeklyConvS)}</strong></div>
      <div><span>Conv L</span><strong>${v(e.weeklyConvL)}</strong></div>
      <div><span>Conv P</span><strong>${v(e.weeklyConvP)}</strong></div>
      <div><span>Total / sapt.</span><strong>${v(e.weeklyConvTotal)}</strong></div>
      <div><span>Total / sem.</span><strong>${v(e.semConvTotal)}</strong></div>
    </div>
  `,o.workloadFormulaTotal.value=v(e.semConvTotal),t&&(o.workloadFormMsg.textContent="Preview calculat."),e}async function Ra(){const t=Ge();if(!t)return o.workloadFormMsg.textContent="Alege mai intai disciplina din nomenclator.",null;const e=f("workloadFaculty"),a=f("workloadYear"),i=f("workloadSeries"),s=f("workloadSem"),r=f("workloadGroups"),d=f("workloadSubgroups");if(!e||!a||!i||!s||!r||!d)return o.workloadFormMsg.textContent="Completeaza cel putin facultatea, anul, seria, semestrul, grupele si subgrupele.",null;let c=f("workloadFormulaTotal");if(!c)try{const u=await Ve(!1);c=v(u.semConvTotal)}catch(u){return o.workloadFormMsg.textContent="Nu am putut calcula totalul pentru linia standard.",console.error(u),null}return{id:V||Ga(),courseId:t.id,courseCode:t.code||"",courseName:t.name,language:t.language||"RO",faculty:e,program:f("workloadProgram"),yearOfStudy:a,series:i,sem:s,students:f("workloadStudents"),groups:r,subgroups:d,hrsCWeek:f("workloadHrsC"),hrsSWeek:f("workloadHrsS"),hrsLWeek:f("workloadHrsL"),hrsPWeek:f("workloadHrsP"),coeffC:f("workloadCoeffC")||"1",coeffS:f("workloadCoeffS")||"1",coeffL:f("workloadCoeffL")||"1",coeffP:f("workloadCoeffP")||"1",coeffLanguage:f("workloadCoeffLanguage")||"1",coeffExtra:f("workloadCoeffExtra")||"1",examType:f("workloadExamType"),totalHours:c}}function Va(t){o.workloadCourseSelect.value=String(t.courseId),n("workloadProgram").value=t.program,n("workloadFaculty").value=t.faculty,n("workloadYear").value=t.yearOfStudy,n("workloadSeries").value=t.series,n("workloadSem").value=t.sem,n("workloadStudents").value=t.students,n("workloadGroups").value=t.groups,n("workloadSubgroups").value=t.subgroups,n("workloadHrsC").value=t.hrsCWeek,n("workloadHrsS").value=t.hrsSWeek,n("workloadHrsL").value=t.hrsLWeek,n("workloadHrsP").value=t.hrsPWeek,n("workloadCoeffC").value=t.coeffC,n("workloadCoeffS").value=t.coeffS,n("workloadCoeffL").value=t.coeffL,n("workloadCoeffP").value=t.coeffP,n("workloadCoeffLanguage").value=t.coeffLanguage,n("workloadCoeffExtra").value=t.coeffExtra,n("workloadExamType").value=t.examType,o.workloadFormulaTotal.value=t.totalHours}function _a(t){const e=p.workloadSummary.find(a=>a.id===t.id);o.workloadCourseSelect.value=t.course?.id?String(t.course.id):"",n("workloadProgram").value=t.program||"",n("workloadFaculty").value=t.faculty||"",n("workloadYear").value=t.yearOfStudy===null||t.yearOfStudy===void 0?"":String(t.yearOfStudy),n("workloadSeries").value=t.series||"",n("workloadSem").value=t.sem===null||t.sem===void 0?"":String(t.sem),n("workloadStudents").value=t.students===null||t.students===void 0?"":String(t.students),n("workloadGroups").value=t.groups===null||t.groups===void 0?"":String(t.groups),n("workloadSubgroups").value=t.subgroups===null||t.subgroups===void 0?"":String(t.subgroups),n("workloadHrsC").value=t.hrsCWeek===null||t.hrsCWeek===void 0?"":String(t.hrsCWeek),n("workloadHrsS").value=t.hrsSWeek===null||t.hrsSWeek===void 0?"":String(t.hrsSWeek),n("workloadHrsL").value=t.hrsLWeek===null||t.hrsLWeek===void 0?"":String(t.hrsLWeek),n("workloadHrsP").value=t.hrsPWeek===null||t.hrsPWeek===void 0?"":String(t.hrsPWeek),n("workloadCoeffC").value=t.coeffC===null||t.coeffC===void 0?"":String(t.coeffC),n("workloadCoeffS").value=t.coeffS===null||t.coeffS===void 0?"":String(t.coeffS),n("workloadCoeffL").value=t.coeffL===null||t.coeffL===void 0?"":String(t.coeffL),n("workloadCoeffP").value=t.coeffP===null||t.coeffP===void 0?"":String(t.coeffP),n("workloadCoeffLanguage").value=t.coeffLanguage===null||t.coeffLanguage===void 0?"1":String(t.coeffLanguage),n("workloadCoeffExtra").value=t.coeffExtra===null||t.coeffExtra===void 0?"1":String(t.coeffExtra),n("workloadExamType").value=t.examType||"",o.workloadFormulaTotal.value=v(t.totalHours??e?.semConvTotal)}function pt(){Xt(["workloadCourseSelect","workloadProgram","workloadFaculty","workloadYear","workloadSeries","workloadSem","workloadStudents","workloadGroups","workloadSubgroups","workloadHrsC","workloadHrsS","workloadHrsL","workloadHrsP","workloadExamType","workloadCoeffLanguage","workloadCoeffExtra"]),It(!0),o.workloadFormulaTotal.value="",o.previewBox.innerHTML="",V=null,G=null,n("noteDraftAddBtn").textContent="Adauga in workload",n("workloadCreateBtn").textContent="Salveaza direct in baza"}function ja(t){return{course:{id:t.courseId},program:t.program,faculty:t.faculty,series:t.series,yearOfStudy:b(t.yearOfStudy),sem:b(t.sem),students:b(t.students),groups:b(t.groups),subgroups:b(t.subgroups),hrsCWeek:b(t.hrsCWeek),hrsSWeek:b(t.hrsSWeek),hrsLWeek:b(t.hrsLWeek),hrsPWeek:b(t.hrsPWeek),coeffC:b(t.coeffC),coeffS:b(t.coeffS),coeffL:b(t.coeffL),coeffP:b(t.coeffP),coeffLanguage:b(t.coeffLanguage),coeffExtra:b(t.coeffExtra),examType:t.examType,totalHours:b(t.totalHours)}}function ie(t){const e=String(t??"");return/[",\n]/.test(e)?`"${e.replaceAll('"','""')}"`:e}function Ua(t){return[t.courseCode,t.courseName,t.faculty,t.program,t.yearOfStudy,t.series,t.sem,t.students,t.groups,t.subgroups,t.hrsCWeek,t.hrsSWeek,t.hrsLWeek,t.hrsPWeek,t.coeffC,t.coeffS,t.coeffL,t.coeffP,t.coeffLanguage,t.coeffExtra,t.examType,t.totalHours,t.language].map(ie).join(",")}function Ya(t){const e=p.workloadSummary.find(i=>i.id===t.id);return[t.course?.code||"",t.course?.name||"",t.faculty||"",t.program||"",t.yearOfStudy??"",t.series||"",t.sem??"",t.students??"",t.groups??"",t.subgroups??"",t.hrsCWeek??"",t.hrsSWeek??"",t.hrsLWeek??"",t.hrsPWeek??"",t.coeffC??"",t.coeffS??"",t.coeffL??"",t.coeffP??"",t.coeffLanguage??"",t.coeffExtra??"",t.examType||"",t.totalHours??e?.semConvTotal??"",t.course?.language||""].map(ie).join(",")}function qa(){const t=[["grad","nume","titlu","vechime","contract","statut"].join(","),...we().map(e=>[e.gradeCode||"",e.fullName,e.title||"",e.tenureYears??"",(e.contractType||"DN").toUpperCase()==="DD"?"DD":"DN",e.status||Nt(Qt(e))].map(ie).join(","))].join(`
`);ft(new Blob([t],{type:"text/csv;charset=utf-8"}),"lista_personal.csv")}function Xt(t){for(const e of t){const a=document.getElementById(e);if(a){if(a instanceof HTMLInputElement&&a.type==="checkbox"){a.checked=!1;continue}a.value=""}}}function Ka(){return[n("optimizeBtn"),n("optimizeGreedyBtn"),o.statOptimizeBtn,o.statOptimizeGreedyBtn]}function he(t){Ka().forEach(e=>{e.disabled=t})}async function xt(t,e,a="backtracking"){const i=a==="backtracking"?"backtracking":"greedy",s=a==="backtracking"?"run-backtracking":"run-greedy";if(a==="backtracking"&&!window.confirm(`Optimizarea cu backtracking cauta o solutie mai riguroasa, dar poate dura extrem de mult pe seturi mari de date, inclusiv peste 30 de minute.

Pornesti optimizarea cu backtracking?`)){const d="Optimizarea cu backtracking a fost anulata.";et=d,at="",e&&(e.textContent=d),ut();return}try{_t=!0,at="",et="",t.disabled=!0,he(!0),e&&(e.textContent=`Rulez optimizarea cu ${i}...`),ut();const r=await fetch(`${g}/optimize/${s}`,{method:"POST"});if(!r.ok){const c=await tt(r);throw new Error(c)}D=await r.json(),et=`Optimizarea cu ${i} a rulat cu succes. Solutia a fost reincarcata in statul de functii.`,e&&(e.textContent=et),await C()}catch(r){D=null,et="",at=r instanceof Error?r.message:"Optimizarea a esuat.",e&&(e.textContent=at),ut(),console.error(r)}finally{_t=!1,he(!1),ut()}}function Xa(){ca(),n("themeToggleBtn").addEventListener("click",()=>{const t=document.documentElement.dataset.theme==="dark"?"light":"dark";Jt(t)}),n("courseAddRowBtn").addEventListener("click",()=>{N=N||{name:"",code:"",cycle:"",language:""},o.courseFormMsg.textContent="Completeaza randul nou si salveaza-l din tabel.",gt(),o.coursesTableBody.querySelector("tr[data-id='new'] input[data-field='name']")?.focus()}),n("courseToggleAdvancedBtn").addEventListener("click",()=>{mt=!mt,gt()}),o.courseSearch.addEventListener("input",()=>{Vt=o.courseSearch.value.trim(),gt()}),n("gradeAddRowBtn").addEventListener("click",()=>{H=H||{code:"",name:""},o.gradeFormMsg.textContent="Completeaza randul nou si salveaza-l din tabel.",ne(),o.gradesTableBody.querySelector("tr[data-id='new'] input[data-field='code']")?.focus()}),o.personSearch.addEventListener("input",()=>{Et=o.personSearch.value.trim(),E()}),n("exportPeopleBtn").addEventListener("click",()=>{qa(),o.personFormMsg.textContent="Lista afisata a fost exportata."}),n("importPeopleBtn").addEventListener("click",()=>{n("importPeopleCsvInput").click()}),n("downloadPeopleTemplateBtn").addEventListener("click",()=>{const t=document.createElement("a");t.href=`${g}/people/import-csv-template`,t.download="lista_personal_template.csv",t.click()}),n("importPeopleCsvInput").addEventListener("change",async t=>{const e=t.target,a=e.files?.[0];if(!a)return;e.value="";const i=n("importPeopleBtn");await ge(i,async()=>{try{o.personFormMsg.textContent="Se importa...";const s=new FormData;s.append("file",a);const r=await fetch(`${g}/people/import-csv`,{method:"POST",body:s});if(!r.ok)throw new Error(await r.text());const d=await r.json();o.personFormMsg.textContent=`Importat: ${d.importedCount} persoane, sarite: ${d.duplicateCount}.`,await C()}catch(s){o.personFormMsg.textContent=w(s,"Importul a esuat."),console.error(s)}})}),o.personTenureMinusBtn.addEventListener("click",async()=>{window.confirm("Scazi vechimea tuturor persoanelor cu 1 an? Valorile nu coboara sub 0.")&&(await S(`${g}/people/tenure-adjust?delta=-1`,"POST"),o.personFormMsg.textContent="Vechimea a fost scazuta cu 1 an.",await C())}),o.personTenurePlusBtn.addEventListener("click",async()=>{window.confirm("Creste vechimea tuturor persoanelor cu 1 an?")&&(await S(`${g}/people/tenure-adjust?delta=1`,"POST"),o.personFormMsg.textContent="Vechimea a fost crescuta cu 1 an.",await C())}),o.statPositionSearch.addEventListener("input",()=>{jt=o.statPositionSearch.value.trim(),st()}),o.workloadCourseSelect.addEventListener("change",()=>{It(!0)}),n("personName").addEventListener("input",t=>{h.fullName=t.target.value}),n("personGrade").addEventListener("change",t=>{h.gradeCode=t.target.value,E()}),n("personTitle").addEventListener("input",t=>{h.title=t.target.value}),n("personTenure").addEventListener("input",t=>{h.tenureYears=t.target.value}),n("personContract").addEventListener("change",t=>{h.contractType=t.target.value,E()}),n("personHolder").addEventListener("change",t=>{h.holder=t.target.checked,Gt("holder"),E()}),n("personDeparted").addEventListener("change",t=>{h.departed=t.target.checked,Gt("departed"),E()}),n("personVacant").addEventListener("change",t=>{h.vacant=t.target.checked,Gt("vacant"),E()}),n("personFirstBtn").addEventListener("click",()=>{const t=j();t.length&&dt(t[0].id)}),n("personPrevBtn").addEventListener("click",()=>{const t=j(),e=t.findIndex(a=>a.id===x);e>0&&dt(t[e-1].id)}),n("personNextBtn").addEventListener("click",()=>{const t=j(),e=t.findIndex(a=>a.id===x);e>=0&&e<t.length-1&&dt(t[e+1].id)}),n("personLastBtn").addEventListener("click",()=>{const t=j();t.length&&dt(t[t.length-1].id)}),n("personNewBtn").addEventListener("click",()=>{$=!0,x=null,h=zt(),o.personFormMsg.textContent="Fișa a fost pregătită pentru o persoană nouă.",E(),n("personName").focus()}),n("personCancelBtn").addEventListener("click",()=>{if($){$=!1,Ut(),o.personFormMsg.textContent="Modificările neconfirmate au fost anulate.",E();return}bt(),o.personFormMsg.textContent="Modificările neconfirmate au fost anulate.",E()}),n("personDeleteBtn").addEventListener("click",async()=>{if($){$=!1,h=zt(),Ut(),o.personFormMsg.textContent="Persoana nouă a fost eliminată din editor.",E();return}if(x===null)return;const t=j(),e=t.findIndex(i=>i.id===x),a=t[e]?.fullName??"persoana selectata";if(window.confirm(`Stergi definitiv pe ${a}? Operatia nu poate fi anulata.`))try{await S(`${g}/people/${x}`,"DELETE"),o.personFormMsg.textContent="Persoana stearsa.",x=null,await C();const i=j();if(i.length>0){const s=Math.min(Math.max(e,0),i.length-1);x=i[s].id,bt(),E()}}catch(i){o.personFormMsg.textContent=w(i,"Nu am putut sterge persoana."),console.error(i)}}),n("personSaveBtn").addEventListener("click",async()=>{try{const t={fullName:h.fullName.trim(),gradeCode:h.gradeCode.trim(),appointmentCode:h.gradeCode.trim(),title:h.title.trim(),tenureYears:b(h.tenureYears),contractType:h.contractType||"DN",status:Nt(h),holder:h.holder,departed:h.departed,vacant:h.vacant};if(!t.fullName||!t.gradeCode){o.personFormMsg.textContent="Completeaza cel putin numele si gradul.";return}if($||x===null){const e=await S(`${g}/people`,"POST",t);$=!1,x=e?.id??null,o.personFormMsg.textContent="Persoana a fost creată."}else await S(`${g}/people/${x}`,"PUT",t),o.personFormMsg.textContent="Persoana a fost actualizată.";await C()}catch(t){o.personFormMsg.textContent=w(t,"Nu am putut salva persoana."),console.error(t)}}),n("settingsViewGradesBtn").addEventListener("click",()=>{Ot("grade")}),n("settingsReloadBtn").addEventListener("click",async()=>{o.settingsMsg.textContent="Reincarc setarile...",await C(),o.settingsMsg.textContent="Setarile au fost reincarcate."}),n("settingsUpdateBtn").addEventListener("click",async()=>{try{o.gradeFormMsg.textContent="Actualizez setarile de incarcare...",await Sa(),o.gradeFormMsg.textContent="Setarile de incarcare au fost actualizate.",await C()}catch(t){o.gradeFormMsg.textContent=w(t,"Nu am putut actualiza setarile de incarcare."),console.error(t)}}),n("manualCourseCreateBtn").addEventListener("click",async()=>{try{const t=await S(`${g}/courses`,"POST",{code:f("manualCourseCode"),name:f("manualCourseName"),cycle:f("manualCourseCycle"),language:f("manualCourseLang")});o.manualCourseMsg.textContent="Materia a fost adaugata in nomenclator.",Xt(["manualCourseCode","manualCourseName","manualCourseCycle","manualCourseLang"]),await C(),t?.id&&(o.workloadCourseSelect.value=String(t.id),It(!0))}catch(t){o.manualCourseMsg.textContent=w(t,"Nu am putut adauga materia."),console.error(t)}}),n("downloadWorkloadTemplateBtn").addEventListener("click",async()=>{try{o.uploadMsg.textContent="Descarc template-ul standard...",await da(),o.uploadMsg.textContent="Template-ul standard a fost descarcat."}catch(t){o.uploadMsg.textContent=t instanceof Error?t.message:"Nu am putut descarca template-ul.",console.error(t)}}),n("fileInput").addEventListener("change",async t=>{const e=t.target,a=e.files?.[0];if(a)try{o.uploadMsg.textContent="Import in curs...";const i=await ra(a);o.uploadMsg.textContent=i.duplicateCount?`CSV importat: ${i.importedCount} randuri noi, ${i.duplicateCount} duplicate sarite.`:`CSV importat: ${i.importedCount} randuri noi.`,e.value="",await C()}catch(i){o.uploadMsg.textContent=i instanceof Error?i.message:"Importul CSV a esuat.",e.value="",console.error(i)}}),n("previewBtn").addEventListener("click",async()=>{try{await Ve(!0)}catch(t){o.workloadFormulaTotal.value="",o.workloadFormMsg.textContent=w(t,"Preview esuat."),console.error(t)}}),n("noteDraftAddBtn").addEventListener("click",()=>{n("workloadCreateBtn").click()}),n("noteBuilderResetBtn").addEventListener("click",()=>{pt(),o.workloadFormMsg.textContent="Formularul a fost resetat."}),n("workloadCreateBtn").addEventListener("click",async()=>{try{const t=await Ra();if(!t)return;if(p.workloads.find(c=>c.id!==G&&be(c)===ve(t))){o.workloadFormMsg.textContent="Linia exista deja in baza de workload-uri.";return}const a=G?p.workloads.find(c=>c.id===G):null,i=a?T(a,"C")+T(a,"S")+T(a,"L")+T(a,"P"):0,s=Number(t.groups||0),r=Number(t.subgroups||0),d=Number(t.hrsCWeek||0)+Number(t.hrsSWeek||0)*s+Number(t.hrsLWeek||0)*r+Number(t.hrsPWeek||0)*s;if(G&&a&&d<i){const c=p.allocations.filter(y=>y.workload?.id===G).map(y=>F(y.position)).filter((y,B,_)=>_.indexOf(y)===B),u=c.length?`

Vor fi ajustate alocarile din posturile: ${c.join(", ")}.`:"";if(!window.confirm(`Ai redus numarul de ore pentru acest workload. Orele in minus vor fi sterse automat intai din posturi vacante Asist./S.l., apoi din posturi cu nume.${u}

Continui?`)){o.workloadFormMsg.textContent="Modificarea workload-ului a fost anulata.";return}}G?await S(`${g}/workloads/${G}`,"PUT",Kt()):await S(`${g}/workloads`,"POST",Kt()),V&&(P=P.filter(c=>c.id!==V),R="Linia editata a fost scoasa din nota in lucru dupa salvarea directa."),o.workloadFormMsg.textContent=G?d>i?"Workload actualizat. Ai crescut orele, deci este recomandat sa rulezi optimizarea din Stat de functii.":d<i?"Workload actualizat. Orele in minus au fost scazute automat din ultimele posturi care le contineau, pe acelasi tip de activitate.":"Workload actualizat.":"Workload salvat.",pt(),await C()}catch(t){o.workloadFormMsg.textContent=w(t,"Nu am putut salva workload-ul."),console.error(t)}}),n("exportWorkloadDraftBtn").addEventListener("click",()=>{if(!P.length){R="Nu exista linii de exportat.",X();return}const t=[se.join(","),...P.map(Ua)].join(`
`);ft(new Blob([t],{type:"text/csv;charset=utf-8"}),"nota_sarcini_standard.csv"),R="CSV-ul standard a fost generat.",X()}),n("exportExistingWorkloadsBtn").addEventListener("click",()=>{const t=Ne();if(!t.length){o.existingWorkloadsMsg.textContent="Nu exista workload-uri de exportat.";return}const e=[se.join(","),...t.map(Ya)].join(`
`);ft(new Blob([e],{type:"text/csv;charset=utf-8"}),"workloaduri_existente_standard.csv"),o.existingWorkloadsMsg.textContent=`CSV standard generat pentru ${t.length} workload-uri.`}),n("clearExistingWorkloadsBtn").addEventListener("click",async()=>{if(!p.workloads.length){o.existingWorkloadsMsg.textContent="Workload-ul este deja gol.";return}window.confirm(`Atentie: aceasta operatie goleste complet nota de sarcini/workload-ul.

Se vor sterge toate disciplinele incarcate in workload si toate orele deja alocate in statul de functii. Dupa confirmare, statul ramane fara alocari pana reimporti nota de sarcini sau o reconstruesti manual.

Continui?`)&&await ht(`${g}/workloads`,o.existingWorkloadsMsg,"Workload-ul a fost golit.")}),n("saveWorkloadDraftBtn").addEventListener("click",async t=>{if(!P.length){R="Nu exista linii de importat.",X();return}const e=t.currentTarget;await ge(e,async()=>{try{const a=new Set(p.workloads.map(be));let i=0,s=0;for(const r of P){const d=ve(r);if(a.has(d)){s++;continue}await S(`${g}/workloads`,"POST",ja(r)),a.add(d),i++}P=[],V=null,R=s?`Nota a fost importata: ${i} linii noi, ${s} duplicate sarite.`:`Nota a fost importata: ${i} linii noi.`,pt(),await C()}catch(a){R=w(a,"Nu am putut importa nota standard in baza."),X(),console.error(a)}})}),n("clearWorkloadDraftBtn").addEventListener("click",()=>{P=[],V=null,pt(),R="Nota standard in lucru a fost golita.",X()}),n("optimizeBtn").addEventListener("click",async()=>{await xt(n("optimizeBtn"),void 0,"backtracking")}),n("optimizeGreedyBtn").addEventListener("click",async()=>{await xt(n("optimizeGreedyBtn"),void 0,"greedy")}),o.statOptimizeBtn.addEventListener("click",async()=>{await xt(o.statOptimizeBtn,o.positionOrderMsg,"backtracking")}),o.statOptimizeGreedyBtn.addEventListener("click",async()=>{await xt(o.statOptimizeGreedyBtn,o.positionOrderMsg,"greedy")}),n("positionCreateBtn").addEventListener("click",async()=>{try{await S(`${g}/positions`,"POST",{year:b(f("positionYear")),term:b(f("positionTerm")),type:f("positionType"),status:f("positionStatus"),gradeCode:f("positionGrade"),contractType:f("positionContract"),tenureYears:b(f("positionTenure")),faculty:f("positionFaculty"),personId:b(f("positionPersonSelect")),sortIndex:p.positions.length+1}),o.positionFormMsg.textContent="Post salvat.",Xt(["positionType","positionStatus","positionGrade","positionContract","positionTenure","positionFaculty"]),await C()}catch(t){o.positionFormMsg.textContent=w(t,"Nu am putut salva postul."),console.error(t)}}),n("vacantPositionCreateBtn").addEventListener("click",async()=>{try{await S(`${g}/positions`,"POST",{year:b(f("positionYear"))??new Date().getFullYear(),term:0,type:"VACANT",status:"VACANT",gradeCode:f("vacantPositionGrade"),contractType:"DN",tenureYears:null,faculty:f("positionFaculty"),personId:null,sortIndex:p.positions.length+1}),o.positionFormMsg.textContent="Postul vacant a fost adaugat la finalul listei.",await C()}catch(t){o.positionFormMsg.textContent=w(t,"Nu am putut adauga postul vacant."),console.error(t)}}),o.statPositionUpBtn.addEventListener("click",()=>{k!==null&&pe(k,-1)}),o.statPositionDownBtn.addEventListener("click",()=>{k!==null&&pe(k,1)}),o.statDeletePositionBtn.addEventListener("click",async()=>{if(k===null){o.positionFormMsg.textContent="Selecteaza mai intai un post.";return}const t=p.positions.find(a=>a.id===k),e=t?.personName?`postul lui ${t.personName}`:"postul selectat";window.confirm(`Stergi definitiv ${e}? Operatia nu poate fi anulata.`)&&await ht(`${g}/positions/${k}`,o.positionFormMsg,"Post sters.")}),o.statClearPositionBtn.addEventListener("click",async()=>{if(k===null){o.positionOrderMsg.textContent="Selecteaza mai intai un post.";return}if(window.confirm("Stergi toate orele alocate din postul selectat? Operatia nu poate fi anulata."))try{await S(`${g}/positions/${k}/allocations`,"DELETE"),o.positionOrderMsg.textContent="Orele din post au fost sterse.",await C()}catch(t){o.positionOrderMsg.textContent=w(t,"Nu am putut sterge orele din post."),console.error(t)}}),n("savePositionOrderBtn").addEventListener("click",async()=>{try{await S(`${g}/positions/reorder`,"POST",{orderedPositionIds:Z().map(t=>t.id)}),o.positionOrderMsg.textContent="Ordinea posturilor a fost salvata.",await C()}catch(t){o.positionOrderMsg.textContent=w(t,"Nu am putut salva ordinea."),console.error(t)}}),o.allocationWorkloadSelect.addEventListener("change",()=>{W=b(o.allocationWorkloadSelect.value),I="workload",o.workloadAllocationMsg.textContent="",O(),U()}),o.statModePostBtn.addEventListener("click",()=>{I="post",U()}),o.statModeWorkloadBtn.addEventListener("click",()=>{I="workload",U()}),o.statActivityButtons.querySelectorAll("button[data-activity]").forEach(t=>{t.addEventListener("click",()=>{M=t.dataset.activity||"C",O()})}),o.statAddHoursBtn.addEventListener("click",async()=>{const t=p.positions.find(r=>r.id===k)??null,e=St();if(!t||!e){o.workloadAllocationMsg.textContent="Selecteaza un post si o disciplina din nota.";return}const a=Number((o.statHoursToAdd.value||"0").replace(",","."));if(!Number.isFinite(a)||a<=0){o.workloadAllocationMsg.textContent="Alege un numar valid de ore de adaugat.";return}const i=Ae();if(a>i+1e-4){o.workloadAllocationMsg.textContent="Numarul de ore depaseste orele ramase nealocate pe disciplina selectata.",O();return}const s=oe(e,M);if(!s){o.workloadAllocationMsg.textContent="Disciplina selectata nu are coeficient configurat pentru tipul ales.";return}try{o.workloadAllocationMsg.textContent="Adaug ore pe postul selectat...",await S(`${g}/allocations`,"POST",{positionId:t.id,workloadId:e.id,activityType:M,sem:e.sem,weeklyConv:Number((a*s).toFixed(2))}),o.workloadAllocationMsg.textContent="Orele au fost adaugate pe postul selectat.",await C()}catch(r){o.workloadAllocationMsg.textContent=w(r,"Nu am putut adauga orele pe postul selectat."),console.error(r)}}),o.statWorkloadHelpBtn.addEventListener("click",()=>{I="workload",U(),o.workloadAllocationsTableBody.closest(".stat-situation-panel")?.scrollIntoView({behavior:"smooth",block:"nearest"})}),n("saveAllocationOrderBtn").addEventListener("click",async()=>{const t=Ie().map(e=>e.id);if(!t.length){o.allocationMsg.textContent="Postul selectat nu are alocari de salvat.";return}try{await S(`${g}/allocations/reorder`,"POST",{orderedAllocationIds:t}),o.allocationMsg.textContent="Ordinea alocarilor a fost salvata.",await C()}catch(e){o.allocationMsg.textContent=w(e,"Nu am putut salva ordinea alocarilor."),console.error(e)}}),n("saveWorkloadAllocationOrderBtn").addEventListener("click",async()=>{const t=Fe().map(e=>e.id);if(!t.length){o.workloadAllocationMsg.textContent="Disciplina selectata nu are alocari de salvat.";return}try{await S(`${g}/allocations/reorder`,"POST",{orderedAllocationIds:t}),o.workloadAllocationMsg.textContent="Ordinea persoanelor pe materie a fost salvata.",await C()}catch(e){o.workloadAllocationMsg.textContent=w(e,"Nu am putut salva ordinea pe materie."),console.error(e)}}),n("exportBtn").addEventListener("click",async()=>{try{o.exportMsg.textContent="Generez fisierul Excel...";const t=await fetch(`${g}/export/stat-excel`);if(!t.ok)throw new Error(await tt(t));const e=await t.blob();ft(e,"Stat_functii_export.xlsx"),o.exportMsg.textContent="Export finalizat."}catch(t){o.exportMsg.textContent=w(t,"Exportul a esuat."),console.error(t)}}),n("statImportInput").addEventListener("change",async t=>{const e=t.target,a=e.files?.[0];if(!a)return;if(!window.confirm("Importul statului Excel va inlocui alocarile curente din statul de functii. Continui?")){e.value="",o.statImportMsg.textContent="Importul statului Excel a fost anulat.";return}try{o.statImportMsg.textContent="Import stat Excel in curs...";const s=await la(a),r=s.skippedRows?` ${s.skippedRows} randuri au fost sarite: ${s.skippedSamples.join(" | ")}`:"";o.statImportMsg.textContent=`Import finalizat: ${s.importedAllocations} alocari, ${s.createdPositions} posturi create.${r}`,e.value="",await C()}catch(s){o.statImportMsg.textContent=w(s,"Importul statului Excel a esuat."),e.value="",console.error(s)}}),n("printReportBtn").addEventListener("click",()=>{try{o.printReportMsg.textContent="Deschid previzualizarea tiparibila...",za(),o.printReportMsg.textContent="Raportul a fost deschis intr-o fila noua."}catch(t){o.printReportMsg.textContent=w(t,"Nu am putut deschide raportul tiparibil."),console.error(t)}}),n("searchWorkloadsBtn").addEventListener("click",()=>{Tt=o.workloadSearchCode.value.trim().toLowerCase(),$t=o.workloadSearchName.value.trim().toLowerCase(),Lt=o.workloadSearchFaculty.value.trim().toLowerCase(),Bt=o.workloadSearchProgram.value.trim().toLowerCase(),Pt=o.workloadSearchSeries.value.trim().toLowerCase(),Mt=o.workloadSearchYear.value.trim(),At=o.workloadSearchSem.value.trim(),qt()}),n("clearWorkloadFiltersBtn").addEventListener("click",()=>{o.workloadSearchCode.value="",o.workloadSearchName.value="",o.workloadSearchFaculty.value="",o.workloadSearchProgram.value="",o.workloadSearchSeries.value="",o.workloadSearchYear.value="",o.workloadSearchSem.value="",Tt="",$t="",Lt="",Bt="",Pt="",Mt="",At="",qt()})}Xa();Ot(ke);C();
