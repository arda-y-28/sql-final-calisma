// T-SQL Final Çalışma Rehberi - Uygulama Mantığı, Navigasyon, Arama ve Kalıcılık

(function () {
  const STORAGE_KEYS = {
    theme: "sql_final_theme",
    completed: "sql_final_completed_topics",
    checklist: "sql_final_checklist",
    scores: "sql_final_fib_scores",
    activeTopic: "sql_final_active_topic"
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // ignore storage errors in restricted environments
    }
  }

  let state = {
    theme: localStorage.getItem(STORAGE_KEYS.theme) || "dark",
    completed: loadJson(STORAGE_KEYS.completed, []),
    checklist: loadJson(STORAGE_KEYS.checklist, []),
    scores: loadJson(STORAGE_KEYS.scores, {}),
    activeTopicId: localStorage.getItem(STORAGE_KEYS.activeTopic) || "exam-lab",
    examFilter: "all",
    searchQuery: ""
  };

  // DOM refs
  const sidebar = document.getElementById("sidebar");
  const sidebarOverlay = document.getElementById("sidebarOverlay");
  const menuToggle = document.getElementById("menuToggle");
  const themeToggle = document.getElementById("themeToggle");
  const themeToggleMobile = document.getElementById("themeToggleMobile");
  const searchInput = document.getElementById("searchInput");
  const clearSearch = document.getElementById("clearSearch");
  const navList = document.getElementById("navList");
  const progressText = document.getElementById("progressText");
  const progressFill = document.getElementById("progressFill");
  const resetProgress = document.getElementById("resetProgress");
  const sidebarExamScore = document.getElementById("sidebarExamScore");
  const contentContainer = document.getElementById("contentContainer");
  const topicFooter = document.getElementById("topicFooter");
  const prevTopicBtn = document.getElementById("prevTopicBtn");
  const nextTopicBtn = document.getElementById("nextTopicBtn");
  const markCompleteBtn = document.getElementById("markCompleteBtn");

  // Theme
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const icon = state.theme === "dark" ? "☀️" : "🌙";
    themeToggle.textContent = icon;
    themeToggleMobile.textContent = icon;
    try {
      localStorage.setItem(STORAGE_KEYS.theme, state.theme);
    } catch {}
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
  }

  themeToggle.addEventListener("click", toggleTheme);
  themeToggleMobile.addEventListener("click", toggleTheme);

  // Mobile Drawer
  function closeSidebar() {
    sidebar.classList.remove("open");
    sidebarOverlay.classList.remove("open");
  }

  menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
    sidebarOverlay.classList.toggle("open");
  });
  sidebarOverlay.addEventListener("click", closeSidebar);

  // Score calculation
  function getExamTotals() {
    const totalBlanks = window.SQL_EXERCISES.reduce((acc, ex) => acc + ex.blanks.length, 0);
    let correctBlanks = 0;
    let perfectExercises = 0;
    window.SQL_EXERCISES.forEach((ex) => {
      const rec = state.scores[ex.id];
      if (rec) {
        correctBlanks += rec.correct || 0;
        if (rec.correct === ex.blanks.length) perfectExercises++;
      }
    });
    return {
      totalExercises: window.SQL_EXERCISES.length,
      perfectExercises,
      totalBlanks,
      correctBlanks
    };
  }

  function updateScoreUI() {
    const t = getExamTotals();
    sidebarExamScore.textContent = `${t.correctBlanks} / ${t.totalBlanks} Doğru`;
    const statPerfect = document.getElementById("statPerfect");
    const statBlanks = document.getElementById("statBlanks");
    const statAccuracy = document.getElementById("statAccuracy");
    if (statPerfect) statPerfect.textContent = `${t.perfectExercises} / ${t.totalExercises}`;
    if (statBlanks) statBlanks.textContent = `${t.correctBlanks} / ${t.totalBlanks}`;
    if (statAccuracy) {
      const pct = t.totalBlanks ? Math.round((t.correctBlanks / t.totalBlanks) * 100) : 0;
      statAccuracy.textContent = `%${pct}`;
    }
  }

  function onExerciseScored(exId, correct, total) {
    state.scores[exId] = { correct, total };
    saveJson(STORAGE_KEYS.scores, state.scores);
    updateScoreUI();
  }

  // Progress & Sidebar Nav
  function renderSidebar() {
    const topics = window.SQL_TOPICS;
    const doneCount = state.completed.length;
    progressText.textContent = `${doneCount} / ${topics.length}`;
    progressFill.style.width = `${Math.round((doneCount / topics.length) * 100)}%`;

    navList.innerHTML = "";
    topics.forEach((topic) => {
      const isActive = !state.searchQuery && topic.id === state.activeTopicId;
      const isDone = state.completed.includes(topic.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `nav-item${isActive ? " active" : ""}${isDone ? " completed" : ""}`;
      btn.innerHTML = `
        <span class="nav-num">${topic.num}</span>
        <span class="nav-meta">
          <span class="nav-title">${topic.title}</span>
          <span class="nav-sub">${topic.short}</span>
        </span>
        ${isDone ? '<span class="nav-check">✓</span>' : ""}
      `;
      btn.addEventListener("click", () => {
        state.searchQuery = "";
        searchInput.value = "";
        clearSearch.classList.add("hidden");
        selectTopic(topic.id);
        closeSidebar();
      });
      navList.appendChild(btn);
    });
    updateScoreUI();
  }

  function renderSchemaSection() {
    const sec = document.createElement("section");
    sec.className = "section-block";
    sec.innerHTML = `
      <h3 class="section-title">🗂️ FinalTekrarDB Tablo Şeması (6 Tablo)</h3>
      <div class="schema-grid">
        ${window.SQL_SCHEMA_TABLES.map((tbl) => `
          <div class="schema-table">
            <div class="schema-table-head">
              <span>${tbl.name}</span>
              <span style="font-size:0.7rem; color:var(--text-muted); font-family:var(--font-sans);">${tbl.rows}</span>
            </div>
            <ul class="schema-cols">
              ${tbl.cols.map((c) => `
                <li>
                  <span>${c.name}</span>
                  <span>
                    ${c.tag === "PK" ? '<span class="badge badge-pk">PK</span>' : ""}
                    ${c.tag === "FK" ? '<span class="badge badge-fk">FK</span>' : ""}
                    <span style="color:var(--text-muted); font-size:0.72rem;">${c.type}</span>
                  </span>
                </li>
              `).join("")}
            </ul>
          </div>
        `).join("")}
      </div>
    `;
    return sec;
  }

  function renderQASection(topicId, titleText) {
    const items = topicId === "all"
      ? window.SQL_CONCEPT_QA
      : window.SQL_CONCEPT_QA.filter((q) => q.topicId === topicId);
    if (!items.length) return null;

    const sec = document.createElement("section");
    sec.className = "section-block";
    sec.innerHTML = `<h3 class="section-title">${titleText}</h3>`;

    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "qa-card";
      const badgeCls = item.level === "KOLAY" ? "badge-easy" : item.level === "ORTA" ? "badge-mid" : "badge-hard";
      card.innerHTML = `
        <button type="button" class="qa-q">
          <span>
            <span class="badge ${badgeCls}" style="margin-right:8px;">${item.code}</span>
            ${item.q}
          </span>
          <span class="qa-arrow">▾</span>
        </button>
        <div class="qa-a hidden">${item.a}</div>
      `;
      const btn = card.querySelector(".qa-q");
      const ans = card.querySelector(".qa-a");
      const arrow = card.querySelector(".qa-arrow");
      btn.addEventListener("click", () => {
        const isHidden = ans.classList.toggle("hidden");
        arrow.textContent = isHidden ? "▾" : "▴";
      });
      sec.appendChild(card);
    });
    return sec;
  }

  function renderExamLab() {
    const t = getExamTotals();
    const filters = [
      { id: "all", label: "Tümü (16)" },
      { id: "sp", label: "Stored Procedure (4)" },
      { id: "udf", label: "UDF (3)" },
      { id: "index", label: "Index & SARGable (2)" },
      { id: "trigger", label: "Triggers (3)" },
      { id: "transaction", label: "Transaction (2)" },
      { id: "schema", label: "Şema & WHILE (2)" }
    ];

    const filtered = state.examFilter === "all"
      ? window.SQL_EXERCISES
      : window.SQL_EXERCISES.filter((ex) => ex.topicId === state.examFilter);

    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <div class="exam-dashboard">
        <div class="stat-tile"><span>Tam Doğru Kod Bloğu</span><strong id="statPerfect">${t.perfectExercises} / ${t.totalExercises}</strong></div>
        <div class="stat-tile"><span>Doğru Boşluk</span><strong id="statBlanks">${t.correctBlanks} / ${t.totalBlanks}</strong></div>
        <div class="stat-tile"><span>Genel Başarı</span><strong id="statAccuracy">%${t.totalBlanks ? Math.round((t.correctBlanks / t.totalBlanks) * 100) : 0}</strong></div>
        <div class="stat-tile"><span>Gösterilen Soru</span><strong>${filtered.length}</strong></div>
      </div>
      <div class="pill-tabs" id="examFilterTabs">
        ${filters.map((f) => `<button type="button" class="pill-tab${state.examFilter === f.id ? " active" : ""}" data-filter="${f.id}">${f.label}</button>`).join("")}
      </div>
      <div id="examExercisesList"></div>
    `;

    wrap.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.examFilter = btn.dataset.filter;
        renderCurrentView();
      });
    });

    const listEl = wrap.querySelector("#examExercisesList");
    filtered.forEach((ex) => {
      listEl.appendChild(window.SQLPlaygrounds.renderFillInBlankCard(ex, onExerciseScored));
    });

    return wrap;
  }

  function renderChecklistView() {
    const wrap = document.createElement("div");

    const sec = document.createElement("section");
    sec.className = "section-block";
    sec.innerHTML = `<h3 class="section-title">✅ Sınava Girerken 17 Altın Kural</h3>`;

    window.SQL_CHECKLIST.forEach((text, idx) => {
      const checked = state.checklist.includes(idx);
      const label = document.createElement("label");
      label.className = "checklist-item" + (checked ? " checked" : "");
      label.innerHTML = `
        <input type="checkbox" ${checked ? "checked" : ""} />
        <span>${text}</span>
      `;
      const cb = label.querySelector("input");
      cb.addEventListener("change", () => {
        if (cb.checked) {
          if (!state.checklist.includes(idx)) state.checklist.push(idx);
        } else {
          state.checklist = state.checklist.filter((i) => i !== idx);
        }
        saveJson(STORAGE_KEYS.checklist, state.checklist);
        label.classList.toggle("checked", cb.checked);
      });
      sec.appendChild(label);
    });

    wrap.appendChild(sec);
    const allQA = renderQASection("all", "🧠 Hocanın Tüm Sözel Sınav Soruları (12 Soru - Tıkla & Cevabı Gör)");
    if (allQA) wrap.appendChild(allQA);
    return wrap;
  }

  function renderSearchView(query) {
    const q = query.trim().toLowerCase();
    const hits = [];

    window.SQL_TOPICS.forEach((t) => {
      const hay = `${t.title} ${t.subtitle} ${t.keywords} ${(t.summary || []).join(" ")}`.toLowerCase();
      if (hay.includes(q)) {
        hits.push({
          type: "Konu",
          title: t.title,
          desc: t.subtitle,
          topicId: t.id
        });
      }
    });

    window.SQL_EXERCISES.forEach((ex) => {
      const hay = `${ex.id} ${ex.title} ${ex.prompt} ${ex.template} ${ex.explanation}`.toLowerCase();
      if (hay.includes(q)) {
        hits.push({
          type: `Kod Boşluk (${ex.id})`,
          title: ex.title,
          desc: ex.prompt,
          topicId: ex.topicId
        });
      }
    });

    window.SQL_CONCEPT_QA.forEach((qa) => {
      const hay = `${qa.code} ${qa.q} ${qa.a}`.toLowerCase();
      if (hay.includes(q)) {
        hits.push({
          type: `Sözel (${qa.code})`,
          title: qa.q,
          desc: "İlgili konuya gidip cevabı görüntüle",
          topicId: qa.topicId
        });
      }
    });

    contentContainer.innerHTML = `
      <div class="search-results-banner">
        <h2 style="margin:0;">"${query}" için ${hits.length} sonuç</h2>
      </div>
    `;

    if (!hits.length) {
      contentContainer.innerHTML += `<div class="card">Eşleşen konu veya kod sorusu bulunamadı. Farklı bir terim dene (ör. <code>OUTPUT</code>, <code>SARGable</code>, <code>INSERTED</code>, <code>XACT_STATE</code>).</div>`;
    } else {
      hits.forEach((hit) => {
        const div = document.createElement("div");
        div.className = "search-hit";
        div.innerHTML = `
          <span class="badge badge-pk" style="margin-bottom:6px;">${hit.type}</span>
          <h4 style="margin:4px 0;">${hit.title}</h4>
          <p style="margin:0; font-size:0.86rem; color:var(--text-muted);">${hit.desc}</p>
        `;
        div.addEventListener("click", () => {
          state.searchQuery = "";
          searchInput.value = "";
          clearSearch.classList.add("hidden");
          selectTopic(hit.topicId);
        });
        contentContainer.appendChild(div);
      });
    }
    topicFooter.classList.add("hidden");
  }

  function renderCurrentView() {
    if (state.searchQuery.trim()) {
      renderSearchView(state.searchQuery);
      return;
    }

    topicFooter.classList.remove("hidden");
    const topicIdx = window.SQL_TOPICS.findIndex((t) => t.id === state.activeTopicId);
    const topic = window.SQL_TOPICS[topicIdx] || window.SQL_TOPICS[0];

    contentContainer.innerHTML = "";

    // Hero
    const hero = document.createElement("div");
    hero.className = "topic-hero";
    hero.innerHTML = `
      <div class="topic-kicker">${topic.kicker}</div>
      <h2>${topic.title}</h2>
      <p>${topic.subtitle}</p>
    `;
    contentContainer.appendChild(hero);

    if (topic.isExamLab) {
      contentContainer.appendChild(renderExamLab());
    } else if (topic.isChecklist) {
      contentContainer.appendChild(renderChecklistView());
    } else {
      // Summary
      if (topic.summary && topic.summary.length) {
        const sec = document.createElement("section");
        sec.className = "section-block";
        sec.innerHTML = `
          <h3 class="section-title">📌 Hızlı Konu Özeti</h3>
          <div class="card">
            <ul class="summary-list">
              ${topic.summary.map((s) => `<li>${s}</li>`).join("")}
            </ul>
          </div>
        `;
        contentContainer.appendChild(sec);
      }

      // YouTube Video Lessons
      if (topic.videos && topic.videos.length) {
        const sec = document.createElement("section");
        sec.className = "section-block";
        sec.innerHTML = `
          <h3 class="section-title">🎥 Video Dersler (YouTube)</h3>
          <div class="video-grid">
            ${topic.videos.map((v) => `
              <a class="video-card" href="${v.url}" target="_blank" rel="noopener noreferrer">
                <span class="video-play-icon">▶</span>
                <span class="video-info">
                  <span class="video-title">${v.title}</span>
                  <span class="video-channel">${v.channel}</span>
                </span>
                <span class="video-ext">↗</span>
              </a>
            `).join("")}
          </div>
        `;
        contentContainer.appendChild(sec);
      }

      // Schema visual
      if (topic.showSchema) {
        contentContainer.appendChild(renderSchemaSection());
      }

      // Compare Table
      if (topic.compareTable) {
        const sec = document.createElement("section");
        sec.className = "section-block";
        sec.innerHTML = `
          <h3 class="section-title">⚖️ Karşılaştırma Tablosu</h3>
          <div class="table-wrap">
            <table class="styled-table">
              <thead>
                <tr>${topic.compareTable.headers.map((h) => `<th>${h}</th>`).join("")}</tr>
              </thead>
              <tbody>
                ${topic.compareTable.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}
              </tbody>
            </table>
          </div>
        `;
        contentContainer.appendChild(sec);
      }

      // Comparison Cards
      if (topic.comparisons && topic.comparisons.length) {
        const sec = document.createElement("section");
        sec.className = "section-block";
        sec.innerHTML = `
          <h3 class="section-title">⚖️ Kritik Farklar</h3>
          <div class="grid-2">
            ${topic.comparisons.map((c) => `
              <div class="compare-card ${c.variant || ""}">
                <h4>
                  <span>${c.title}</span>
                  <span class="badge ${c.variant === "green" ? "badge-easy" : "badge-hard"}">${c.badge}</span>
                </h4>
                <ul>${c.items.map((it) => `<li>${it}</li>`).join("")}</ul>
              </div>
            `).join("")}
          </div>
        `;
        contentContainer.appendChild(sec);
      }

      // Traps
      if (topic.traps && topic.traps.length) {
        const sec = document.createElement("section");
        sec.className = "section-block";
        sec.innerHTML = `<h3 class="section-title">⚠️ Sınav Tuzakları & Dikkat</h3>`;
        topic.traps.forEach((tr) => {
          sec.innerHTML += `
            <div class="trap-box ${tr.type || ""}">
              <div class="trap-title">${tr.title}</div>
              <p>${tr.text}</p>
            </div>
          `;
        });
        contentContainer.appendChild(sec);
      }

      // Interactive Playground
      if (topic.playground) {
        const pgWrap = document.createElement("section");
        pgWrap.className = "section-block";
        window.SQLPlaygrounds.mountPlayground(topic.playground, pgWrap);
        contentContainer.appendChild(pgWrap);
      }

      // Topic Fill-in-the-blank Exercises
      const topicEx = window.SQL_EXERCISES.filter((ex) => ex.topicId === topic.id);
      if (topicEx.length) {
        const sec = document.createElement("section");
        sec.className = "section-block";
        sec.innerHTML = `<h3 class="section-title">✍️ Sınav Tarzı Kod Boşluk Doldurma (${topicEx.length} Alıştırma)</h3>`;
        topicEx.forEach((ex) => {
          sec.appendChild(window.SQLPlaygrounds.renderFillInBlankCard(ex, onExerciseScored));
        });
        contentContainer.appendChild(sec);
      }

      // Topic Conceptual QA
      const qaSec = renderQASection(topic.id, "💬 Sözel Sınav Soruları (Tıkla & Cevabı Gör)");
      if (qaSec) contentContainer.appendChild(qaSec);
    }

    // Footer buttons
    prevTopicBtn.disabled = topicIdx <= 0;
    nextTopicBtn.disabled = topicIdx >= window.SQL_TOPICS.length - 1;
    const isDone = state.completed.includes(topic.id);
    markCompleteBtn.classList.toggle("done", isDone);
    markCompleteBtn.textContent = isDone ? "Tamamlandı ✓ (Geri Al)" : "Bu Konuyu Anladım ✓";

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selectTopic(id) {
    state.activeTopicId = id;
    try {
      localStorage.setItem(STORAGE_KEYS.activeTopic, id);
    } catch {}
    renderSidebar();
    renderCurrentView();
  }

  prevTopicBtn.addEventListener("click", () => {
    const idx = window.SQL_TOPICS.findIndex((t) => t.id === state.activeTopicId);
    if (idx > 0) selectTopic(window.SQL_TOPICS[idx - 1].id);
  });

  nextTopicBtn.addEventListener("click", () => {
    const idx = window.SQL_TOPICS.findIndex((t) => t.id === state.activeTopicId);
    if (idx < window.SQL_TOPICS.length - 1) selectTopic(window.SQL_TOPICS[idx + 1].id);
  });

  markCompleteBtn.addEventListener("click", () => {
    const id = state.activeTopicId;
    if (state.completed.includes(id)) {
      state.completed = state.completed.filter((x) => x !== id);
    } else {
      state.completed.push(id);
    }
    saveJson(STORAGE_KEYS.completed, state.completed);
    renderSidebar();
    const isDone = state.completed.includes(id);
    markCompleteBtn.classList.toggle("done", isDone);
    markCompleteBtn.textContent = isDone ? "Tamamlandı ✓ (Geri Al)" : "Bu Konuyu Anladım ✓";
  });

  resetProgress.addEventListener("click", () => {
    state.completed = [];
    state.scores = {};
    state.checklist = [];
    saveJson(STORAGE_KEYS.completed, []);
    saveJson(STORAGE_KEYS.scores, {});
    saveJson(STORAGE_KEYS.checklist, []);
    renderSidebar();
    renderCurrentView();
  });

  // Search
  searchInput.addEventListener("input", () => {
    state.searchQuery = searchInput.value;
    clearSearch.classList.toggle("hidden", !state.searchQuery);
    renderSidebar();
    renderCurrentView();
  });

  clearSearch.addEventListener("click", () => {
    state.searchQuery = "";
    searchInput.value = "";
    clearSearch.classList.add("hidden");
    renderSidebar();
    renderCurrentView();
  });

  // Init
  applyTheme();
  renderSidebar();
  renderCurrentView();
})();
