// Etkileşimli Kod Boşluk Doldurma Motoru ve T-SQL Kavram Simülatörleri

window.SQLPlaygrounds = (function () {
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeSql(str) {
    return String(str || "")
      .trim()
      .replace(/\s+/g, " ")
      .replace(/\s*\(\s*/g, "(")
      .replace(/\s*\)\s*/g, ")")
      .replace(/\s*,\s*/g, ", ")
      .toUpperCase();
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function difficultyBadge(level) {
    if (level === "KOLAY") return `<span class="badge badge-easy">KOLAY</span>`;
    if (level === "ORTA") return `<span class="badge badge-mid">ORTA</span>`;
    return `<span class="badge badge-hard">ZOR</span>`;
  }

  function renderFillInBlankCard(ex, onScoreUpdate) {
    const card = document.createElement("div");
    card.className = "fib-card";
    card.dataset.exId = ex.id;

    let currentMode = "type"; // 'type' | 'bank'
    let activeInputIndex = 0;

    // Build code HTML with inline inputs
    const escapedTemplate = escapeHtml(ex.template);
    const codeHtml = escapedTemplate.replace(/\{\{(\d+)\}\}/g, function (_, idxStr) {
      const idx = Number(idxStr);
      const blank = ex.blanks[idx];
      const widthCh = Math.max(8, Math.min(28, blank.answer.length + 3));
      return `<input type="text" class="code-blank" data-idx="${idx}" style="width:${widthCh}ch" placeholder="[${idx + 1}]" autocomplete="off" spellcheck="false" aria-label="Boşluk ${idx + 1}" />`;
    });

    const bankWords = shuffleArray(ex.blanks.map((b, idx) => ({ text: b.answer, idx })));

    card.innerHTML = `
      <div class="fib-header">
        <div class="fib-title-wrap">
          <span class="fib-code-id">${escapeHtml(ex.id)}</span>
          ${difficultyBadge(ex.difficulty)}
          <h4 class="fib-title">${escapeHtml(ex.title)}</h4>
        </div>
        <span class="fib-status-pill" style="font-size:0.78rem; color:var(--text-muted); font-weight:600;">
          ${ex.blanks.length} boşluk
        </span>
      </div>
      <div class="fib-prompt">${escapeHtml(ex.prompt)}</div>
      <div class="fib-mode-bar">
        <span style="color:var(--text-muted);">Çözüm Modu:</span>
        <div class="mode-switch">
          <button type="button" class="mode-btn active" data-mode="type">⌨️ Yazarak Çöz (Sınav)</button>
          <button type="button" class="mode-btn" data-mode="bank">🧩 Kelime Bankası</button>
        </div>
      </div>
      <div class="fib-code-area">${codeHtml}</div>
      <div class="word-bank hidden">
        <span class="word-bank-label">Kelime Bankası (tıkla ve yerleştir):</span>
        ${bankWords.map((w, i) => `<button type="button" class="word-chip" data-chip-id="${i}" data-val="${escapeHtml(w.text)}">${escapeHtml(w.text)}</button>`).join("")}
      </div>
      <div class="fib-actions">
        <div class="fib-btn-group">
          <button type="button" class="btn btn-primary btn-check">✓ Kontrol Et</button>
          <button type="button" class="btn btn-hint">💡 İpucu</button>
          <button type="button" class="btn btn-reveal">👁 Çözümü Göster</button>
        </div>
        <button type="button" class="btn btn-ghost btn-reset">↺ Sıfırla</button>
      </div>
      <div class="fib-feedback hidden"></div>
    `;

    const inputs = Array.from(card.querySelectorAll(".code-blank"));
    const wordBankEl = card.querySelector(".word-bank");
    const chips = Array.from(card.querySelectorAll(".word-chip"));
    const feedbackEl = card.querySelector(".fib-feedback");
    const statusPill = card.querySelector(".fib-status-pill");
    const modeBtns = Array.from(card.querySelectorAll(".mode-btn"));

    function refreshChipUsage() {
      const filledNorms = inputs.map((inp) => normalizeSql(inp.value)).filter(Boolean);
      const counts = {};
      filledNorms.forEach((v) => {
        counts[v] = (counts[v] || 0) + 1;
      });
      chips.forEach((chip) => {
        const norm = normalizeSql(chip.dataset.val);
        if (counts[norm] > 0) {
          chip.classList.add("used");
          counts[norm]--;
        } else {
          chip.classList.remove("used");
        }
      });
    }

    inputs.forEach((inp, idx) => {
      inp.addEventListener("focus", () => {
        activeInputIndex = idx;
      });
      inp.addEventListener("input", () => {
        inp.classList.remove("correct", "wrong");
        const dynamicW = Math.max(8, Math.min(34, Math.max(ex.blanks[idx].answer.length + 3, inp.value.length + 2)));
        inp.style.width = dynamicW + "ch";
        refreshChipUsage();
      });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          if (idx + 1 < inputs.length) {
            inputs[idx + 1].focus();
          } else {
            checkAnswers();
          }
        }
      });
    });

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        currentMode = btn.dataset.mode;
        modeBtns.forEach((b) => b.classList.toggle("active", b === btn));
        wordBankEl.classList.toggle("hidden", currentMode !== "bank");
      });
    });

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        // Find target input: active if empty, otherwise first empty, otherwise active
        let targetIdx = activeInputIndex;
        if (inputs[targetIdx] && inputs[targetIdx].value.trim() !== "") {
          const firstEmpty = inputs.findIndex((i) => i.value.trim() === "");
          if (firstEmpty !== -1) targetIdx = firstEmpty;
        }
        const target = inputs[targetIdx];
        if (!target) return;
        target.value = chip.dataset.val;
        target.classList.remove("correct", "wrong");
        target.style.width = Math.max(8, Math.min(34, target.value.length + 3)) + "ch";
        refreshChipUsage();
        const nextEmpty = inputs.findIndex((i) => i.value.trim() === "");
        if (nextEmpty !== -1) {
          activeInputIndex = nextEmpty;
          inputs[nextEmpty].focus();
        }
      });
    });

    function isBlankCorrect(idx, rawVal) {
      const blank = ex.blanks[idx];
      const userNorm = normalizeSql(rawVal);
      if (!userNorm) return false;
      const accepted = [blank.answer].concat(blank.aliases || []).map(normalizeSql);
      return accepted.includes(userNorm);
    }

    function checkAnswers() {
      let correctCount = 0;
      inputs.forEach((inp, idx) => {
        const ok = isBlankCorrect(idx, inp.value);
        inp.classList.remove("correct", "wrong");
        inp.classList.add(ok ? "correct" : "wrong");
        if (ok) correctCount++;
      });

      const allOk = correctCount === inputs.length;
      statusPill.textContent = `${correctCount} / ${inputs.length} Doğru`;
      statusPill.style.color = allOk ? "var(--success)" : "var(--warning)";

      feedbackEl.classList.remove("hidden", "ok", "err", "hint");
      if (allOk) {
        feedbackEl.classList.add("ok");
        feedbackEl.innerHTML = `<strong>Harika! Tüm boşluklar doğru.</strong><br>${escapeHtml(ex.explanation)}`;
      } else {
        feedbackEl.classList.add("err");
        feedbackEl.innerHTML = `<strong>${correctCount} / ${inputs.length} boşluk doğru.</strong> Kırmızı kutuları tekrar kontrol et veya <em>İpucu</em> butonunu kullan.`;
      }

      if (typeof onScoreUpdate === "function") {
        onScoreUpdate(ex.id, correctCount, inputs.length);
      }
    }

    card.querySelector(".btn-check").addEventListener("click", checkAnswers);

    card.querySelector(".btn-hint").addEventListener("click", () => {
      const targetIdx = inputs.findIndex((inp, idx) => !isBlankCorrect(idx, inp.value));
      feedbackEl.classList.remove("hidden", "ok", "err", "hint");
      feedbackEl.classList.add("hint");
      if (targetIdx === -1) {
        feedbackEl.innerHTML = `<strong>Tüm boşluklar zaten doğru görünüyor!</strong> "Kontrol Et" butonuna basabilirsin.`;
      } else {
        inputs[targetIdx].focus();
        const blank = ex.blanks[targetIdx];
        const firstLetter = blank.answer.slice(0, 2);
        feedbackEl.innerHTML = `<strong>İpucu [Boşluk ${targetIdx + 1}]:</strong> ${escapeHtml(blank.hint)} <span style="opacity:0.8;">(Başlangıcı: <code>${escapeHtml(firstLetter)}...</code>)</span>`;
      }
    });

    card.querySelector(".btn-reveal").addEventListener("click", () => {
      inputs.forEach((inp, idx) => {
        inp.value = ex.blanks[idx].answer;
        inp.classList.remove("wrong");
        inp.classList.add("correct");
        inp.style.width = Math.max(8, Math.min(34, inp.value.length + 3)) + "ch";
      });
      refreshChipUsage();
      statusPill.textContent = `Çözüm Gösterildi`;
      statusPill.style.color = "var(--accent)";
      feedbackEl.classList.remove("hidden", "ok", "err", "hint");
      feedbackEl.classList.add("hint");
      feedbackEl.innerHTML = `<strong>Açıklama:</strong> ${escapeHtml(ex.explanation)}`;
    });

    card.querySelector(".btn-reset").addEventListener("click", () => {
      inputs.forEach((inp, idx) => {
        inp.value = "";
        inp.classList.remove("correct", "wrong");
        inp.style.width = Math.max(8, Math.min(28, ex.blanks[idx].answer.length + 3)) + "ch";
      });
      refreshChipUsage();
      statusPill.textContent = `${ex.blanks.length} boşluk`;
      statusPill.style.color = "var(--text-muted)";
      feedbackEl.classList.add("hidden");
      activeInputIndex = 0;
    });

    return card;
  }

  // --- SIMULATOR 1: INDEX & SARGABLE ANALYZER ---
  function mountIndexAnalyzer(container) {
    const scenarios = [
      {
        id: "heap",
        label: "1. İndeks Yok (Heap)",
        query: "SELECT SiparisID, MusteriID, KargoUcreti\nFROM dbo.Siparisler\nWHERE SiparisTarihi >= DATEADD(DAY, -7, GETDATE());",
        index: "Yok (Sadece PK Clustered Index var)",
        plan: "Clustered Index Scan / Table Scan",
        reads: "~145 logical reads",
        badge: "badge-hard",
        verdict: "Tüm 10.000 satır baştan sona taranır. Tablo büyüdükçe maliyet doğrusal artar."
      },
      {
        id: "nc-only",
        label: "2. Non-Clustered (INCLUDE Yok)",
        query: "SELECT SiparisID, MusteriID, KargoUcreti\nFROM dbo.Siparisler\nWHERE SiparisTarihi >= DATEADD(DAY, -7, GETDATE());",
        index: "CREATE NONCLUSTERED INDEX IX_Tarih ON dbo.Siparisler (SiparisTarihi);",
        plan: "Index Seek + Key Lookup (Random I/O!)",
        reads: "~68 logical reads",
        badge: "badge-mid",
        verdict: "Tarih B-Tree ile hızlı bulunur ama MusteriID ve KargoUcreti indekste olmadığı için her satırda ana tabloya geri dönülür (Key Lookup)."
      },
      {
        id: "covering",
        label: "3. Covering Index (INCLUDE)",
        query: "SELECT SiparisID, MusteriID, KargoUcreti\nFROM dbo.Siparisler\nWHERE SiparisTarihi >= DATEADD(DAY, -7, GETDATE());",
        index: "CREATE NONCLUSTERED INDEX IX_Tarih_Cov ON dbo.Siparisler (SiparisTarihi)\nINCLUDE (MusteriID, KargoUcreti);",
        plan: "Index Seek (0 Key Lookup!)",
        reads: "~4 logical reads",
        badge: "badge-easy",
        verdict: "Mükemmel! Tüm istenen kolonlar indeks yaprağında hazır bulunduğu için ana tabloya hiç uğranmaz."
      },
      {
        id: "nonsarg",
        label: "4. Non-SARGable (YEAR())",
        query: "SELECT SiparisID FROM dbo.Siparisler\nWHERE YEAR(SiparisTarihi) = 2026 AND Durum = N'İptal';",
        index: "IX_Siparisler_Iptal_Filtered (SiparisTarihi) WHERE Durum = N'İptal'",
        plan: "Index Scan (İndeks Öldü!)",
        reads: "~95 logical reads",
        badge: "badge-hard",
        verdict: "Kolonu YEAR() fonksiyonuna soktuğumuz için B-Tree sıralaması kullanılamaz. Doğrusu: SiparisTarihi >= '2026-01-01' AND SiparisTarihi < '2027-01-01'."
      }
    ];

    container.innerHTML = `
      <div class="playground-box">
        <div class="playground-head">
          <h4>🔬 Canlı Execution Plan & SARGable Analizörü</h4>
          <span class="badge badge-pk">Etkileşimli Simülasyon</span>
        </div>
        <div class="pill-tabs" id="idxTabs"></div>
        <div class="sim-result" id="idxResult"></div>
      </div>
    `;

    const tabsEl = container.querySelector("#idxTabs");
    const resEl = container.querySelector("#idxResult");

    function render(sc) {
      resEl.innerHTML = `
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <div><strong>Execution Plan:</strong> <code>${escapeHtml(sc.plan)}</code></div>
          <div><span class="badge ${sc.badge}">${escapeHtml(sc.reads)}</span></div>
        </div>
        <div style="margin-bottom:8px; font-size:0.82rem; color:var(--text-muted);"><strong>İndeks:</strong> <code>${escapeHtml(sc.index)}</code></div>
        <div class="code-box" style="margin-bottom:10px;"><pre>${escapeHtml(sc.query)}</pre></div>
        <p style="margin:0; font-size:0.86rem;"><strong>Analiz:</strong> ${escapeHtml(sc.verdict)}</p>
      `;
    }

    scenarios.forEach((sc, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pill-tab" + (i === 0 ? " active" : "");
      btn.textContent = sc.label;
      btn.addEventListener("click", () => {
        tabsEl.querySelectorAll(".pill-tab").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        render(sc);
      });
      tabsEl.appendChild(btn);
    });

    render(scenarios[0]);
  }

  // --- SIMULATOR 2: TRIGGER INSERTED / DELETED ---
  function mountTriggerSim(container) {
    const ops = {
      INSERT: {
        sql: "INSERT INTO dbo.Urunler (UrunAdi, BirimFiyat) VALUES (N'Webcam 4K', 4200.00);",
        inserted: [{ UrunID: 11, UrunAdi: "Webcam 4K", BirimFiyat: "4200.00" }],
        deleted: [],
        note: "INSERT sırasında yalnızca INSERTED doludur, DELETED boştur."
      },
      UPDATE: {
        sql: "UPDATE dbo.Urunler SET BirimFiyat = 49000.00 WHERE UrunID = 1;",
        inserted: [{ UrunID: 1, UrunAdi: "Laptop Pro 16", BirimFiyat: "49000.00 (YENİ)" }],
        deleted: [{ UrunID: 1, UrunAdi: "Laptop Pro 16", BirimFiyat: "45000.00 (ESKİ)" }],
        note: "SQL Server'da UPDATED tablosu yoktur! UPDATE = DELETED (eski değer) + INSERTED (yeni değer)."
      },
      DELETE: {
        sql: "DELETE FROM dbo.Urunler WHERE UrunID = 6;",
        inserted: [],
        deleted: [{ UrunID: 6, UrunAdi: "Kablosuz Mouse", BirimFiyat: "1450.00" }],
        note: "DELETE sırasında yalnızca DELETED doludur. Soft-Delete için INSTEAD OF DELETE içinde DELETED ile JOIN yapılır."
      }
    };

    container.innerHTML = `
      <div class="playground-box">
        <div class="playground-head">
          <h4>⚡ INSERTED & DELETED Sanal Bellek Tablo Simülatörü</h4>
          <span class="badge badge-pk">Etkileşimli Simülasyon</span>
        </div>
        <div class="pill-tabs" id="trgTabs">
          <button type="button" class="pill-tab active" data-op="INSERT">INSERT Çalıştır</button>
          <button type="button" class="pill-tab" data-op="UPDATE">UPDATE Çalıştır</button>
          <button type="button" class="pill-tab" data-op="DELETE">DELETE Çalıştır</button>
        </div>
        <div class="sim-result" id="trgResult"></div>
      </div>
    `;

    const tabsEl = container.querySelector("#trgTabs");
    const resEl = container.querySelector("#trgResult");

    function renderMiniTable(title, rows, color) {
      if (!rows.length) {
        return `
          <div class="card" style="margin:0; border-top:3px solid ${color};">
            <h4 style="margin:0 0 6px; font-size:0.9rem;">${title} <span class="badge" style="background:var(--surface-2); color:var(--text-muted);">BOŞ</span></h4>
            <p style="margin:0; font-size:0.82rem; color:var(--text-muted);">Bu işlemde satır içermez.</p>
          </div>
        `;
      }
      const r = rows[0];
      return `
        <div class="card" style="margin:0; border-top:3px solid ${color};">
          <h4 style="margin:0 0 8px; font-size:0.9rem;">${title} <span class="badge badge-easy">DOLU</span></h4>
          <div style="font-family:var(--font-mono); font-size:0.78rem;">
            UrunID: <strong>${r.UrunID}</strong><br>
            UrunAdi: <strong>${escapeHtml(r.UrunAdi)}</strong><br>
            BirimFiyat: <strong>${escapeHtml(r.BirimFiyat)}</strong>
          </div>
        </div>
      `;
    }

    function renderOp(key) {
      const op = ops[key];
      resEl.innerHTML = `
        <div class="code-box" style="margin-bottom:12px;"><pre>${escapeHtml(op.sql)}</pre></div>
        <div class="grid-2" style="margin-bottom:10px;">
          ${renderMiniTable("INSERTED Tablosu", op.inserted, "var(--success)")}
          ${renderMiniTable("DELETED Tablosu", op.deleted, "var(--danger)")}
        </div>
        <p style="margin:0; font-size:0.85rem;"><strong>Not:</strong> ${escapeHtml(op.note)}</p>
      `;
    }

    tabsEl.querySelectorAll(".pill-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        tabsEl.querySelectorAll(".pill-tab").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderOp(btn.dataset.op);
      });
    });

    renderOp("INSERT");
  }

  // --- SIMULATOR 3: NESTED TRANSACTION & @@TRANCOUNT ---
  function mountTxSim(container) {
    let tranCount = 0;
    let pendingRows = 0;
    let committedRows = 0;
    let log = ["Hazır. Nested Transaction test etmek için BEGIN TRANSACTION'a bas."];

    container.innerHTML = `
      <div class="playground-box">
        <div class="playground-head">
          <h4>🔁 Nested Transaction & @@TRANCOUNT Simülatörü</h4>
          <span class="badge badge-pk">TRN - Soru 4 Canlı Test</span>
        </div>
        <div class="fib-btn-group" style="margin-bottom:12px;">
          <button type="button" class="btn btn-primary" data-act="begin">BEGIN TRAN (+1)</button>
          <button type="button" class="btn" data-act="insert">INSERT Satır Ekle</button>
          <button type="button" class="btn" data-act="commit">COMMIT (-1)</button>
          <button type="button" class="btn" style="border-color:var(--danger); color:var(--danger);" data-act="rollback">ROLLBACK (Hepsini 0'la)</button>
          <button type="button" class="btn btn-ghost" data-act="demo">⚡ Sınav Senaryosu (2 BEGIN -> 1 COMMIT -> ROLLBACK)</button>
        </div>
        <div class="sim-result" id="txResult"></div>
      </div>
    `;

    const resEl = container.querySelector("#txResult");

    function render() {
      const xactState = tranCount > 0 ? "1 (Aktif Transaction)" : "0 (Açık Transaction Yok)";
      resEl.innerHTML = `
        <div class="grid-3" style="margin-bottom:10px;">
          <div class="stat-tile"><span>@@TRANCOUNT</span><strong>${tranCount}</strong></div>
          <div class="stat-tile"><span>XACT_STATE()</span><strong style="font-size:1rem;">${xactState}</strong></div>
          <div class="stat-tile"><span>Satırlar (Bekleyen / Kalıcı)</span><strong>${pendingRows} / ${committedRows}</strong></div>
        </div>
        <div style="font-family:var(--font-mono); font-size:0.78rem; color:var(--text-muted); max-height:110px; overflow-y:auto;">
          ${log.slice(-5).map((l) => `<div>• ${escapeHtml(l)}</div>`).join("")}
        </div>
      `;
    }

    container.querySelectorAll("[data-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.dataset.act;
        if (act === "begin") {
          tranCount++;
          log.push(`BEGIN TRANSACTION -> @@TRANCOUNT = ${tranCount}`);
        } else if (act === "insert") {
          if (tranCount > 0) {
            pendingRows++;
            log.push(`INSERT yapıldı (henüz diske mühürlenmedi, bekleyen: ${pendingRows})`);
          } else {
            committedRows++;
            log.push(`Auto-commit INSERT -> Doğrudan kalıcı oldu (kalıcı: ${committedRows})`);
          }
        } else if (act === "commit") {
          if (tranCount === 0) {
            log.push(`HATA (Error 3902): Açık transaction yokken COMMIT yapılamaz!`);
          } else {
            tranCount--;
            if (tranCount === 0) {
              committedRows += pendingRows;
              log.push(`Son COMMIT! @@TRANCOUNT = 0 -> ${pendingRows} bekleyen satır diske mühürlendi.`);
              pendingRows = 0;
            } else {
              log.push(`İçerideki COMMIT sadece sayacı düşürdü (@@TRANCOUNT = ${tranCount}). Veri hâlâ mühürlenmedi!`);
            }
          }
        } else if (act === "rollback") {
          if (tranCount === 0) {
            log.push(`HATA (Error 3903): XACT_STATE() = 0 iken ROLLBACK hata verir!`);
          } else {
            const lost = pendingRows;
            tranCount = 0;
            pendingRows = 0;
            log.push(`ROLLBACK! Tüm işlem ağacı iptal edildi -> @@TRANCOUNT = 0, ${lost} bekleyen satır geri alındı.`);
          }
        } else if (act === "demo") {
          tranCount = 0;
          pendingRows = 0;
          log = [
            "1) Dış BEGIN TRAN -> @@TRANCOUNT = 1",
            "2) İç BEGIN TRAN -> @@TRANCOUNT = 2",
            "3) İçeride INSERT yapıldı (1 bekleyen satır)",
            "4) İç COMMIT -> @@TRANCOUNT = 1 (Hâlâ diske yazılmadı!)",
            "5) Dış ROLLBACK -> @@TRANCOUNT = 0 ve içerideki COMMIT edilmiş ekleme bile TAMAMEN GERİ ALINDI!"
          ];
        }
        render();
      });
    });

    render();
  }

  function mountPlayground(name, container) {
    if (name === "index-analyzer") mountIndexAnalyzer(container);
    else if (name === "trigger-sim") mountTriggerSim(container);
    else if (name === "tx-sim") mountTxSim(container);
  }

  return {
    renderFillInBlankCard,
    mountPlayground
  };
})();
