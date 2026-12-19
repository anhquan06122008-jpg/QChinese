/* -*- coding: utf-8 -*-
 * QChinese – Module 1 (Dashboard) & Module 2 (Placement Test 7 Skills + HSK 1–6 Competency Roadmap)
 */

window.QDashboardAssessment = (function () {
  /* ==================== 3.1. DASHBOARD ==================== */
  function renderDashboard(container) {
    const st = QCore.getState();
    const p = st.profile;
    const today = QCore.todayStr();
    const log = st.dailyLogs[today] || {
      minutes: 0,
      newWords: 0,
      reviewWords: 0,
      grammarCount: 0,
      listeningCount: 0,
      hanziWriteCount: 0,
      speakingMinutes: 0
    };
    const targets = p.dailyTargets;

    const vocabLearned = Object.keys(st.srs).length;
    const hanziMemorized = Object.values(st.hanziProgress).filter((h) => h.memorized).length;
    const listeningDone = st.listeningCompleted.length;
    const writingDone = Object.values(st.hanziProgress).reduce((a, b) => a + (b.attempts || 0), 0) + st.writingSubmissions.length;
    const lastScoreText = p.lastTestScore != null ? `${p.lastTestScore}/100` : "Chưa kiểm tra";

    const ic = (name, size = 15) => (window.QIcons ? QIcons.svg(name, size) : "");

    // Calculate daily goal completion across the 6 tasks + study time
    const tasks = [
      {
        id: "t1",
        title: `Học ${targets.newWords} từ vựng mới`,
        done: log.newWords || 0,
        goal: targets.newWords,
        unit: "từ",
        route: "vocab",
        btnLabel: "Học từ mới",
        icon: "vocab"
      },
      {
        id: "t2",
        title: `Ôn tập ${targets.reviewWords} từ cũ (SRS)`,
        done: log.reviewWords || 0,
        goal: targets.reviewWords,
        unit: "từ",
        route: "vocab",
        btnLabel: "Ôn tập ngay",
        icon: "refresh"
      },
      {
        id: "t3",
        title: `Học ${targets.grammarCount} cấu trúc ngữ pháp`,
        done: log.grammarCount || 0,
        goal: targets.grammarCount,
        unit: "bài",
        route: "grammar",
        btnLabel: "Học ngữ pháp",
        icon: "grammar"
      },
      {
        id: "t4",
        title: `Luyện nghe ${targets.listeningCount} đoạn hội thoại`,
        done: log.listeningCount || 0,
        goal: targets.listeningCount,
        unit: "bài",
        route: "listening",
        btnLabel: "Luyện nghe",
        icon: "listening"
      },
      {
        id: "t5",
        title: `Viết ${targets.hanziWriteCount} chữ Hán chuẩn nét`,
        done: log.hanziWriteCount || 0,
        goal: targets.hanziWriteCount,
        unit: "chữ",
        route: "hanzi",
        btnLabel: "Luyện viết nét",
        icon: "hanzi"
      },
      {
        id: "t6",
        title: `Luyện nói ${targets.speakingMinutes} phút với AI`,
        done: log.speakingMinutes || 0,
        goal: targets.speakingMinutes,
        unit: "phút",
        route: "speaking",
        btnLabel: "Trò chuyện AI",
        icon: "speaking"
      }
    ];

    const ratios = tasks.map((t) => Math.min(1, t.goal > 0 ? t.done / t.goal : 1));
    const overallGoalPct = Math.round((ratios.reduce((a, b) => a + b, 0) / tasks.length) * 100);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2>Xin chào, ${QCore.escapeHtml(p.name)}</h2>
          <p>Trình độ <strong>${QCore.escapeHtml(p.levelLabel)}</strong> · Đang học <strong>HSK ${p.hskLevel} (简体中文)</strong> · Chuỗi <strong>${p.streakDays} ngày</strong> liên tục.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${
            !p.placementCompleted
              ? `<button class="btn btn-primary" data-goto="assessment">${ic("assessment", 15)} Đánh giá đầu vào</button>`
              : `<button class="btn btn-outline" data-goto="assessment">${ic("analytics", 15)} Lộ trình HSK 1–6</button>`
          }
          <button class="btn btn-soft" id="btn-open-tutor-12">${ic("sparkle", 15)} Học 1 từ theo 12 bước AI</button>
        </div>
      </div>

      ${
        !p.placementCompleted
          ? `
        <div class="card" style="margin-bottom:20px;border-color:var(--primary-border);background:var(--bg-accent-soft);">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
            <div>
              <strong style="font-size:15px;color:var(--primary);">Lộ trình cho người mới bắt đầu từ con số 0</strong>
              <p style="margin:4px 0 0;color:var(--text-secondary);font-size:13.5px;max-width:64ch;">
                Nếu bạn chưa biết Pinyin hay chữ Hán, hãy làm bài <strong>Đánh giá đầu vào</strong> (có nút <em>"Chưa biết câu này"</em>) hoặc bắt đầu trực tiếp với <strong>Bảng Pinyin &amp; 4 Thanh điệu</strong>.
              </p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary btn-sm" data-goto="pinyin">${ic("pinyin", 14)} Học Pinyin &amp; 4 Thanh điệu</button>
              <button class="btn btn-outline btn-sm" data-goto="hanzi">${ic("hanzi", 14)} Khám phá chữ 你</button>
            </div>
          </div>
        </div>
      `
          : ""
      }

      <!-- Unified 8-Metric Architectural Strip -->
      <div class="metric-strip">
        <div class="metric-cell">
          <span class="kpi-label">Từ vựng đã học</span>
          <span class="kpi-value">${vocabLearned}</span>
          <span class="kpi-sub">Lặp lại ngắt quãng SRS</span>
        </div>
        <div class="metric-cell">
          <span class="kpi-label">Chữ Hán đã ghi nhớ</span>
          <span class="kpi-value">${hanziMemorized}</span>
          <span class="kpi-sub">Độ chính xác nét ≥ 75%</span>
        </div>
        <div class="metric-cell">
          <span class="kpi-label">Bài nghe hoàn thành</span>
          <span class="kpi-value">${listeningDone}</span>
          <span class="kpi-sub">Chuẩn Phổ thông zh-CN</span>
        </div>
        <div class="metric-cell">
          <span class="kpi-label">Lượt viết thực hành</span>
          <span class="kpi-value">${writingDone}</span>
          <span class="kpi-sub">Chữ Hán &amp; viết câu AI</span>
        </div>
        <div class="metric-cell">
          <span class="kpi-label">Điểm kiểm tra gần nhất</span>
          <span class="kpi-value">${lastScoreText}</span>
          <span class="kpi-sub">Đánh giá năng lực thực tế</span>
        </div>
        <div class="metric-cell">
          <span class="kpi-label">Thời gian học hôm nay</span>
          <span class="kpi-value">${log.minutes}p <small style="font-size:12.5px;font-weight:500;color:var(--text-muted);">/ ${p.dailyGoalMinutes}p</small></span>
          <span class="kpi-sub">Tổng tích lũy: ${p.totalStudyMinutes} phút</span>
        </div>
        <div class="metric-cell">
          <span class="kpi-label">Chuỗi học liên tục</span>
          <span class="kpi-value">${p.streakDays} <small style="font-size:13px;font-weight:500;color:var(--text-muted);">ngày</small></span>
          <span class="kpi-sub">Duy trì thói quen hàng ngày</span>
        </div>
        <div class="metric-cell">
          <span class="kpi-label">Hoàn thành mục tiêu ngày</span>
          <span class="kpi-value">${overallGoalPct}%</span>
          <div class="progress-track" style="margin-top:6px;"><div class="progress-fill" style="width:${overallGoalPct}%"></div></div>
        </div>
      </div>

      <!-- Asymmetric 7/5 Study Workspace -->
      <div class="grid-split-7-5">
        <div class="card">
          <div class="section-head">
            <div>
              <h3>${ic("layers", 16)} Kế hoạch học tập hôm nay</h3>
              <div style="font-size:12.5px;color:var(--text-muted);margin-top:2px;">Hoàn thành từng nhiệm vụ nhỏ để xây nền tảng HSK ${p.hskLevel} vững chắc</div>
            </div>
            <button class="btn btn-outline btn-sm" id="btn-edit-goals">${ic("sliders", 14)} Tùy chỉnh mục tiêu</button>
          </div>

          <div class="task-list">
            ${tasks
              .map((t) => {
                const pct = Math.min(100, Math.round((t.done / Math.max(1, t.goal)) * 100));
                const isDone = t.done >= t.goal;
                return `
                  <div class="task-row">
                    <div class="task-row-main">
                      <div class="task-row-head">
                        <span class="task-row-title">${ic(t.icon, 15)} ${t.title}</span>
                        <span class="badge ${isDone ? "badge-jade" : ""} mono-num">${isDone ? "Hoàn thành" : `${t.done}/${t.goal} ${t.unit}`}</span>
                      </div>
                      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                    </div>
                    <button class="btn ${isDone ? "btn-outline" : "btn-primary"} btn-sm" data-goto="${t.route}">${t.btnLabel}</button>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px;">
          <!-- Featured Character Specimen -->
          <div class="card">
            <div class="section-head" style="margin-bottom:12px;">
              <h3>Chữ Hán tiêu điểm</h3>
              <span class="badge badge-jade">Giản thể · HSK 1</span>
            </div>
            <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">
              <div class="hanzi-specimen" id="dash-hero-char" title="Mở Học chữ Hán">
                <span class="hanzi-calligraphy" style="font-size:46px;line-height:1.05;">你</span>
                <span class="pinyin-text" style="font-size:12.5px;color:var(--primary);font-weight:700;margin-top:2px;">nǐ</span>
              </div>
              <div style="flex:1;min-width:180px;">
                <div style="font-weight:700;font-size:15.5px;margin-bottom:4px;">你 (nǐ) — Bạn · You</div>
                <div style="font-size:13px;color:var(--text-secondary);margin-bottom:10px;line-height:1.5;">
                  Bộ Nhân đứng <strong>亻</strong> + <strong>尔</strong> · 7 nét · Gợi ý đọc gần đúng: <em>nỉ</em>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button class="btn btn-soft btn-sm" id="dash-play-ni">${ic("volume", 14)} Nghe phát âm</button>
                  <button class="btn btn-primary btn-sm" id="dash-practice-ni">${ic("hanzi", 14)} Xem nét &amp; Tập viết</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Daily Goal Customizer Form (Collapsible) -->
          <div class="card" id="goal-editor-card" style="display:none;">
            <div class="section-head" style="margin-bottom:12px;">
              <h3>${ic("sliders", 15)} Tùy chỉnh mục tiêu hàng ngày</h3>
            </div>
            <div class="grid-2" style="gap:10px;">
              <label style="font-size:12.5px;font-weight:600;color:var(--text-secondary);">Thời gian học / ngày (phút)
                <input type="number" min="5" max="240" class="input-field" id="goal-minutes" value="${p.dailyGoalMinutes}" style="margin-top:4px;">
              </label>
              <label style="font-size:12.5px;font-weight:600;color:var(--text-secondary);">Từ vựng mới / ngày
                <input type="number" min="1" max="50" class="input-field" id="goal-new-words" value="${targets.newWords}" style="margin-top:4px;">
              </label>
              <label style="font-size:12.5px;font-weight:600;color:var(--text-secondary);">Ôn tập từ cũ / ngày
                <input type="number" min="1" max="100" class="input-field" id="goal-rev-words" value="${targets.reviewWords}" style="margin-top:4px;">
              </label>
              <label style="font-size:12.5px;font-weight:600;color:var(--text-secondary);">Cấu trúc ngữ pháp / ngày
                <input type="number" min="1" max="10" class="input-field" id="goal-grammar" value="${targets.grammarCount}" style="margin-top:4px;">
              </label>
              <label style="font-size:12.5px;font-weight:600;color:var(--text-secondary);">Bài hội thoại nghe / ngày
                <input type="number" min="1" max="10" class="input-field" id="goal-listening" value="${targets.listeningCount}" style="margin-top:4px;">
              </label>
              <label style="font-size:12.5px;font-weight:600;color:var(--text-secondary);">Chữ Hán luyện viết / ngày
                <input type="number" min="1" max="30" class="input-field" id="goal-hanzi" value="${targets.hanziWriteCount}" style="margin-top:4px;">
              </label>
            </div>
            <div style="margin-top:14px;display:flex;justify-content:flex-end;gap:8px;">
              <button class="btn btn-outline btn-sm" id="btn-cancel-goals">Đóng</button>
              <button class="btn btn-primary btn-sm" id="btn-save-goals">Lưu mục tiêu</button>
            </div>
          </div>

          <!-- Personalized Next-Step Intelligence -->
          ${(() => {
            const now = Date.now();
            const dueSrs = Object.keys(st.srs || {}).filter((id) => st.srs[id].nextReview <= now).length;
            const lapseSrs = Object.keys(st.srs || {}).filter((id) => (st.srs[id].lapses || 0) >= 1).length;
            const weakPhon = Object.entries(st.phoneticErrors || {}).filter(([, v]) => (v.wrong || 0) > 0).sort((a, b) => b[1].wrong - a[1].wrong).slice(0, 3);
            const pendingMats = (st.materials || []).filter((m) => m.status !== "completed").length;
            const nextAction = weakPhon.length
              ? { label: `Luyện cặp âm hay nhầm: ${weakPhon[0][0]}`, route: "pinyin", params: { pair: weakPhon[0][0] } }
              : dueSrs > 0
              ? { label: `Ôn ngay ${dueSrs} từ vựng đến hạn SRS`, route: "vocab", params: { mode: "flashcard", status: "due" } }
              : pendingMats > 0
              ? { label: `Tiếp tục ${pendingMats} tài liệu cá nhân đang làm dở`, route: "materials", params: {} }
              : { label: "Phòng luyện Pinyin: âm bật hơi & cong lưỡi", route: "pinyin", params: { tab: "contrast" } };
            return `
              <div class="card" style="border-color:var(--primary-border);">
                <div class="section-head" style="margin-bottom:10px;">
                  <h3>${ic("aiTutor", 16)} Đề xuất học tiếp theo</h3>
                  <span class="badge badge-jade">Từ dữ liệu thực</span>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;font-size:13px;color:var(--text-secondary);margin-bottom:14px;">
                  <div style="display:flex;justify-content:space-between;gap:8px;padding-bottom:6px;border-bottom:1px solid var(--border-color);">
                    <span>Từ đến hạn ôn SRS</span>
                    <strong style="color:var(--text-main);" class="mono-num">${dueSrs} từ ${lapseSrs ? `(${lapseSrs} hay quên)` : ""}</strong>
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding-bottom:6px;border-bottom:1px solid var(--border-color);flex-wrap:wrap;">
                    <span>Âm Pinyin cần củng cố</span>
                    <span>${weakPhon.length ? weakPhon.map(([k, v]) => `<span class="badge badge-red">${QCore.escapeHtml(k)} (${v.wrong})</span>`).join(" ") : `<span style="color:var(--text-muted);">Chưa ghi nhận lỗi</span>`}</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;gap:8px;">
                    <span>Kho tài liệu cá nhân</span>
                    <strong style="color:var(--text-main);" class="mono-num">${(st.materials || []).length} tài liệu (${pendingMats} đang học)</strong>
                  </div>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button class="btn btn-primary btn-sm" id="dash-next-rec">${ic("arrowRight", 14)} ${QCore.escapeHtml(nextAction.label)}</button>
                  <button class="btn btn-soft btn-sm" data-goto="ai-tutor">${ic("aiTutor", 14)} Hỏi AI Tutor</button>
                  <button class="btn btn-outline btn-sm" data-goto="ai-pdf">${ic("aiPdf", 14)} Giáo trình HSK 3.0</button>
                </div>
              </div>
            `;
          })()}

          <!-- Quick Smart Pinyin Lookup Tip -->
          <div class="card-subtle">
            <div style="font-size:13px;font-weight:700;color:var(--text-main);display:flex;align-items:center;gap:6px;">
              ${ic("info", 14)} Gõ Pinyin tự động gợi ý chữ Hán
            </div>
            <p style="margin:5px 0 0;font-size:12.5px;color:var(--text-secondary);line-height:1.55;">
              Ở bất kỳ ô luyện viết hay trò chuyện nào trên QChinese, chỉ cần gõ Pinyin (ví dụ <code>nihao</code>, <code>xihuan</code>, <code>zhongwen</code>), thanh gợi ý sẽ hiện chữ Hán Giản thể kèm dấu thanh điệu và nghĩa tiếng Việt.
            </p>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.onclick = () => window.QApp.navigate(btn.getAttribute("data-goto"));
    });

    const recBtn = container.querySelector("#dash-next-rec");
    if (recBtn) {
      recBtn.onclick = () => {
        const now = Date.now();
        const dueSrs = Object.keys(st.srs || {}).filter((id) => st.srs[id].nextReview <= now).length;
        const weakPhon = Object.entries(st.phoneticErrors || {}).filter(([, v]) => (v.wrong || 0) > 0).sort((a, b) => b[1].wrong - a[1].wrong);
        const pendingMats = (st.materials || []).filter((m) => m.status !== "completed").length;
        if (weakPhon.length) window.QApp.navigate("pinyin", { pair: weakPhon[0][0] });
        else if (dueSrs > 0) window.QApp.navigate("vocab", { mode: "flashcard", status: "due" });
        else if (pendingMats > 0) window.QApp.navigate("materials");
        else window.QApp.navigate("pinyin", { tab: "contrast" });
      };
    }

    const tutorBtn = container.querySelector("#btn-open-tutor-12");
    if (tutorBtn) {
      tutorBtn.onclick = () => window.QVocabTutor.openStepByStepWordModal("v_xuesheng");
    }

    container.querySelector("#dash-play-ni").onclick = () => QCore.speakChinese("你，你好！");
    const openNi = () => window.QApp.navigate("hanzi", { char: "你" });
    container.querySelector("#dash-practice-ni").onclick = openNi;
    container.querySelector("#dash-hero-char").onclick = openNi;

    const editorCard = container.querySelector("#goal-editor-card");
    container.querySelector("#btn-edit-goals").onclick = () => {
      editorCard.style.display = editorCard.style.display === "none" ? "block" : "none";
    };
    container.querySelector("#btn-cancel-goals").onclick = () => {
      editorCard.style.display = "none";
    };
    container.querySelector("#btn-save-goals").onclick = () => {
      p.dailyGoalMinutes = Math.max(5, Number(container.querySelector("#goal-minutes").value) || 30);
      p.dailyTargets.newWords = Math.max(1, Number(container.querySelector("#goal-new-words").value) || 10);
      p.dailyTargets.reviewWords = Math.max(1, Number(container.querySelector("#goal-rev-words").value) || 15);
      p.dailyTargets.grammarCount = Math.max(1, Number(container.querySelector("#goal-grammar").value) || 2);
      p.dailyTargets.listeningCount = Math.max(1, Number(container.querySelector("#goal-listening").value) || 1);
      p.dailyTargets.hanziWriteCount = Math.max(1, Number(container.querySelector("#goal-hanzi").value) || 5);
      QCore.saveState(true);
      QCore.showToast("Đã cập nhật mục tiêu học tập hàng ngày!");
      renderDashboard(container);
    };
  }

  /* ==================== 3.2. PLACEMENT TEST & HSK 1-6 ROADMAP ==================== */
  let activeTestState = null;

  function renderAssessment(container) {
    const st = QCore.getState();
    const p = st.profile;
    const roadmap = window.QCHINESE_HSK_ROADMAP || [];

    if (activeTestState && activeTestState.mode === "placement") {
      renderPlacementSession(container);
      return;
    }
    if (activeTestState && activeTestState.mode === "levelup") {
      renderLevelUpExam(container);
      return;
    }

    const report = st.placementReport;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2>🧭 Đánh giá trình độ & Lộ trình HSK 1 – HSK 6</h2>
          <p>Xác định chính xác năng lực 7 kỹ năng. Lưu ý: Hệ thống chỉ nâng cấp độ HSK dựa trên bài kiểm tra thành thạo thực tế, không tự động nhảy cấp theo số ngày học.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="btn-start-placement">
            ${p.placementCompleted ? "🔄 Làm lại bài Kiểm tra đầu vào" : "🚀 Bắt đầu Kiểm tra đầu vào (7 phần)"}
          </button>
          <button class="btn btn-outline" id="btn-beginner-zero">🌱 Tôi bắt đầu từ con số 0 tuyệt đối (Vào thẳng HSK 1)</button>
        </div>
      </div>

      ${
        report
          ? `
        <div class="card" style="margin-bottom:24px;border-color:var(--primary);">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
            <div>
              <span class="badge badge-jade">Kết quả đánh giá gần nhất (${QCore.escapeHtml(report.date)})</span>
              <h3 style="margin:6px 0 0;font-size:20px;">Trình độ: ${QCore.escapeHtml(report.levelLabel)} · Đề xuất học: HSK ${report.recommendedHsk} (Tổng điểm: ${report.totalScore}/100)</h3>
            </div>
          </div>

          <div class="grid-2" style="margin-bottom:16px;">
            <div>
              <h4 style="margin:0 0 10px;">📊 Điểm chi tiết 7 kỹ năng</h4>
              <div style="display:flex;flex-direction:column;gap:9px;">
                ${Object.entries(report.skillBreakdown)
                  .map(
                    ([k, item]) => `
                  <div>
                    <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:3px;">
                      <span>${QCore.escapeHtml(item.label)}</span>
                      <strong>${item.pct}%</strong>
                    </div>
                    <div class="progress-track" style="height:8px;"><div class="progress-fill" style="width:${item.pct}%"></div></div>
                  </div>
                `
                  )
                  .join("")}
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:10px;">
              <div class="card-subtle">
                <strong style="color:var(--primary);">✅ Kiến thức đã nắm vững:</strong>
                <p style="margin:4px 0 0;font-size:13.5px;">${QCore.escapeHtml(report.masteredText)}</p>
              </div>
              <div class="card-subtle">
                <strong style="color:var(--accent-amber);">⚠️ Kiến thức còn yếu:</strong>
                <p style="margin:4px 0 0;font-size:13.5px;">${QCore.escapeHtml(report.weakText)}</p>
              </div>
              <div class="card-subtle">
                <strong style="color:var(--accent-blue);">🎯 Ưu tiên & Lộ trình đề xuất:</strong>
                <p style="margin:4px 0 0;font-size:13.5px;">${QCore.escapeHtml(report.priorityText)}</p>
              </div>
            </div>
          </div>
        </div>
      `
          : ""
      }

      <h3 style="margin:0 0 14px;font-size:19px;">🗺️ Hệ thống cấp độ Lộ trình HSK 1 – HSK 6 (Giản thể)</h3>
      <div class="grid-3">
        ${roadmap
          .map((r) => {
            const isCurrent = p.hskLevel === r.level;
            const isUnlocked = r.level <= (p.unlockedHsk || 1);
            return `
              <div class="card" style="border-color:${isCurrent ? "var(--primary)" : "var(--border-color)"};display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
                <div>
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
                    <span class="badge ${isCurrent ? "badge-jade" : isUnlocked ? "badge-blue" : ""}">${r.badge} · ${r.stage}</span>
                    <span style="font-size:12px;color:var(--text-muted);">${r.vocabTarget}</span>
                  </div>
                  <p style="font-size:13.5px;color:var(--text-secondary);margin:0 0 10px;">${r.desc}</p>
                  <ul style="margin:0;padding-left:18px;font-size:13px;color:var(--text-main);">
                    ${r.milestones.map((m) => `<li style="margin-bottom:4px;">${m}</li>`).join("")}
                  </ul>
                </div>

                <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--border-color);">
                  ${
                    isUnlocked
                      ? `<button class="btn ${isCurrent ? "btn-primary" : "btn-outline"} btn-sm" data-select-hsk="${r.level}">
                          ${isCurrent ? "✓ Đang theo học cấp này" : `Chọn học HSK ${r.level}`}
                        </button>`
                      : `<span class="badge">🔒 Cần đạt ≥75% bài thi HSK ${r.level - 1}</span>`
                  }
                  ${
                    r.level <= 5 && isUnlocked
                      ? `<button class="btn btn-soft btn-sm" data-exam-hsk="${r.level}">📝 Thi lên HSK ${r.level + 1}</button>`
                      : ""
                  }
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    container.querySelector("#btn-start-placement").onclick = () => {
      activeTestState = {
        mode: "placement",
        idx: 0,
        answers: {},
        reorderDraft: []
      };
      renderPlacementSession(container);
    };

    container.querySelector("#btn-beginner-zero").onclick = () => {
      p.levelLabel = "Người mới bắt đầu (Con số 0)";
      p.hskLevel = 1;
      p.unlockedHsk = Math.max(p.unlockedHsk || 1, 1);
      p.placementCompleted = true;
      st.placementReport = {
        date: QCore.todayStr(),
        totalScore: 0,
        recommendedHsk: 1,
        levelLabel: "Người mới bắt đầu (Con số 0)",
        skillBreakdown: {
          pinyin: { label: "Pinyin & Thanh điệu", pct: 0 },
          vocab: { label: "Từ vựng", pct: 0 },
          hanzi: { label: "Chữ Hán", pct: 0 },
          grammar: { label: "Ngữ pháp", pct: 0 },
          listening: { label: "Nghe hiểu", pct: 0 },
          reading: { label: "Đọc hiểu", pct: 0 },
          writing: { label: "Viết & Sắp xếp câu", pct: 0 }
        },
        masteredText: "Bạn chọn bắt đầu từ nền tảng 0 — giáo viên AI sẽ giải thích hoàn toàn bằng tiếng Việt từng bước một!",
        weakText: "Chưa làm quen Pinyin, 4 thanh điệu và nét cơ bản chữ Hán Giản thể.",
        priorityText: "Bước 1: Học bảng Pinyin & 4 thanh điệu → Bước 2: Tập viết 10 chữ Hán HSK 1 đầu tiên (你, 好, 我, 是, 人, 月, 学, 生...)."
      };
      QCore.saveState(true);
      QCore.showToast("Đã thiết lập lộ trình HSK 1 từ con số 0 cho bạn!");
      renderAssessment(container);
    };

    container.querySelectorAll("[data-select-hsk]").forEach((btn) => {
      btn.onclick = () => {
        const lv = Number(btn.getAttribute("data-select-hsk"));
        p.hskLevel = lv;
        const found = roadmap.find((x) => x.level === lv);
        if (found) p.levelLabel = found.stage;
        QCore.saveState(true);
        QCore.showToast(`Đã chuyển cấp độ đang học sang HSK ${lv}!`);
        renderAssessment(container);
      };
    });

    container.querySelectorAll("[data-exam-hsk]").forEach((btn) => {
      btn.onclick = () => {
        const lv = Number(btn.getAttribute("data-exam-hsk"));
        activeTestState = {
          mode: "levelup",
          targetFromLevel: lv,
          answers: {}
        };
        renderLevelUpExam(container);
      };
    });
  }

  function renderPlacementSession(container) {
    const questions = window.QCHINESE_PLACEMENT_TEST || [];
    const q = questions[activeTestState.idx];
    const progressPct = Math.round(((activeTestState.idx + 1) / questions.length) * 100);

    container.innerHTML = `
      <div class="card" style="max-width:780px;margin:0 auto;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;gap:10px;flex-wrap:wrap;">
          <span class="badge badge-jade">Phần kiểm tra: ${QCore.escapeHtml(q.skillLabel)} (Câu ${activeTestState.idx + 1}/${questions.length})</span>
          <button class="btn btn-outline btn-sm" id="pt-exit">✕ Thoát bài kiểm tra</button>
        </div>
        <div class="progress-track" style="margin-bottom:20px;"><div class="progress-fill" style="width:${progressPct}%"></div></div>

        <p style="font-size:13px;color:var(--text-muted);margin:0 0 8px;">
          💡 Nếu bạn mới bắt đầu và chưa biết câu này, hãy thoải mái bấm nút <strong>"Mình chưa biết câu này"</strong> ở dưới nhé!
        </p>

        ${
          q.audioText
            ? `
          <div class="card-subtle" style="margin-bottom:14px;display:flex;align-items:center;gap:12px;">
            <button class="btn btn-primary" id="pt-play-audio">🔊 Nghe âm thanh chuẩn</button>
            <button class="btn btn-outline btn-sm" id="pt-play-slow">🐢 Nghe chậm (0.65x)</button>
          </div>
        `
            : ""
        }

        ${
          q.passage
            ? `
          <div class="card-subtle hanzi-text" style="margin-bottom:14px;font-size:20px;line-height:1.8;">
            ${QCore.escapeHtml(q.passage)}
          </div>
        `
            : ""
        }

        <h3 style="margin:0 0 16px;font-size:18px;">${QCore.escapeHtml(q.prompt)}</h3>

        ${
          q.type === "choice"
            ? `
          <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px;">
            ${q.options
              .map(
                (opt) => `
              <button class="btn ${activeTestState.answers[q.id] === opt ? "btn-primary" : "btn-outline"}" style="justify-content:flex-start;padding:13px 16px;font-size:15px;" data-pt-opt="${QCore.escapeHtml(opt)}">
                ${QCore.escapeHtml(opt)}
              </button>
            `
              )
              .join("")}
          </div>
        `
            : `
          <div class="card-subtle" style="margin-bottom:14px;">
            <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:6px;">Câu bạn đang ghép (bấm vào từ bên dưới để xếp câu):</div>
            <div style="min-height:42px;font-size:20px;font-weight:700;" class="hanzi-text" id="pt-reorder-preview">
              ${QCore.escapeHtml((activeTestState.reorderDraft || []).join("")) || "—"}
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px;">
            ${q.words
              .map(
                (w, wi) => `
              <button class="btn btn-outline hanzi-text" style="font-size:18px;" data-pt-word="${QCore.escapeHtml(w)}" data-wi="${wi}">${QCore.escapeHtml(w)}</button>
            `
              )
              .join("")}
            <button class="btn btn-danger btn-sm" id="pt-clear-reorder">Xóa xếp lại</button>
          </div>
        `
        }

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;border-top:1px solid var(--border-color);padding-top:16px;">
          <button class="btn btn-soft" id="pt-skip">🌱 Mình chưa biết câu này (Bỏ qua)</button>
          <div style="display:flex;gap:8px;">
            ${activeTestState.idx > 0 ? `<button class="btn btn-outline" id="pt-prev">← Câu trước</button>` : ""}
            <button class="btn btn-primary" id="pt-next">${activeTestState.idx === questions.length - 1 ? "Hoàn thành & Xem đánh giá" : "Câu tiếp theo →"}</button>
          </div>
        </div>
      </div>
    `;

    container.querySelector("#pt-exit").onclick = () => {
      activeTestState = null;
      renderAssessment(container);
    };

    if (q.audioText) {
      container.querySelector("#pt-play-audio").onclick = () => QCore.speakChinese(q.audioText);
      container.querySelector("#pt-play-slow").onclick = () => QCore.speakChinese(q.audioText, { slow: true });
    }

    container.querySelectorAll("[data-pt-opt]").forEach((btn) => {
      btn.onclick = () => {
        activeTestState.answers[q.id] = btn.getAttribute("data-pt-opt");
        renderPlacementSession(container);
      };
    });

    container.querySelectorAll("[data-pt-word]").forEach((btn) => {
      btn.onclick = () => {
        activeTestState.reorderDraft = activeTestState.reorderDraft || [];
        activeTestState.reorderDraft.push(btn.getAttribute("data-pt-word"));
        activeTestState.answers[q.id] = activeTestState.reorderDraft.join("");
        renderPlacementSession(container);
      };
    });

    const clearBtn = container.querySelector("#pt-clear-reorder");
    if (clearBtn) {
      clearBtn.onclick = () => {
        activeTestState.reorderDraft = [];
        delete activeTestState.answers[q.id];
        renderPlacementSession(container);
      };
    }

    const goNext = () => {
      if (activeTestState.idx < questions.length - 1) {
        activeTestState.idx += 1;
        activeTestState.reorderDraft = [];
        renderPlacementSession(container);
      } else {
        finalizePlacementTest(container);
      }
    };

    container.querySelector("#pt-skip").onclick = () => {
      activeTestState.answers[q.id] = "__SKIP__";
      goNext();
    };
    const prevBtn = container.querySelector("#pt-prev");
    if (prevBtn) {
      prevBtn.onclick = () => {
        activeTestState.idx -= 1;
        renderPlacementSession(container);
      };
    }
    container.querySelector("#pt-next").onclick = goNext;
  }

  function finalizePlacementTest(container) {
    const questions = window.QCHINESE_PLACEMENT_TEST || [];
    const skillStats = {
      pinyin: { label: "Pinyin & Thanh điệu", right: 0, total: 0 },
      vocab: { label: "Từ vựng", right: 0, total: 0 },
      hanzi: { label: "Chữ Hán", right: 0, total: 0 },
      grammar: { label: "Ngữ pháp", right: 0, total: 0 },
      listening: { label: "Nghe hiểu", right: 0, total: 0 },
      reading: { label: "Đọc hiểu", right: 0, total: 0 },
      writing: { label: "Viết & Sắp xếp câu", right: 0, total: 0 }
    };

    let totalRight = 0;
    questions.forEach((q) => {
      skillStats[q.skill].total += 1;
      const ans = activeTestState.answers[q.id] || "";
      if (ans === q.answer) {
        skillStats[q.skill].right += 1;
        totalRight += 1;
      }
    });

    const totalScore = Math.round((totalRight / questions.length) * 100);
    let recHsk = 1;
    let levelLabel = "Người mới bắt đầu";
    if (totalScore >= 85) {
      recHsk = 3;
      levelLabel = "Sơ trung cấp (HSK 3)";
    } else if (totalScore >= 55) {
      recHsk = 2;
      levelLabel = "Sơ cấp (HSK 2)";
    }

    const breakdown = {};
    const mastered = [];
    const weak = [];
    Object.entries(skillStats).forEach(([k, v]) => {
      const pct = v.total ? Math.round((v.right / v.total) * 100) : 0;
      breakdown[k] = { label: v.label, pct };
      QCore.updateSkillScore(k, pct);
      if (pct >= 75) mastered.push(v.label);
      else weak.push(v.label);
    });

    const st = QCore.getState();
    st.profile.placementCompleted = true;
    st.profile.lastTestScore = totalScore;
    st.profile.hskLevel = recHsk;
    st.profile.unlockedHsk = Math.max(st.profile.unlockedHsk || 1, recHsk);
    st.profile.levelLabel = levelLabel;

    st.placementReport = {
      date: QCore.todayStr(),
      totalScore,
      recommendedHsk: recHsk,
      levelLabel,
      skillBreakdown: breakdown,
      masteredText: mastered.length ? mastered.join(", ") : "Bạn đang bắt đầu từ nền tảng mới hoàn toàn — rất tuyệt vời để học chuẩn ngay từ đầu!",
      weakText: weak.length ? weak.join(", ") : "Bạn nắm rất đều cả 7 kỹ năng cơ bản!",
      priorityText:
        recHsk === 1
          ? "Ưu tiên 1: Nắm chắc Bảng Pinyin & 4 Thanh điệu → Ưu tiên 2: Học thứ tự nét các chữ Hán HSK 1 cốt lõi → Ưu tiên 3: Ghép câu với 是, 很, 在."
          : recHsk === 2
          ? "Ưu tiên 1: Mở rộng từ vựng đa nghĩa HSK 2 & chữ đa âm (多音字) → Ưu tiên 2: Phân biệt 不/没 và luyện nghe hội thoại."
          : "Ưu tiên 1: Luyện đọc đoạn văn HSK 3 không phụ thuộc Pinyin → Ưu tiên 2: Thực hành hội thoại tự do với AI và viết đoạn văn."
    };

    st.testHistory.unshift({
      date: QCore.todayStr(),
      type: "Kiểm tra đầu vào (Placement Test)",
      score: totalScore,
      level: `HSK ${recHsk}`
    });

    activeTestState = null;
    QCore.saveState(true);
    QCore.showToast(`Hoàn thành đánh giá! Đề xuất lộ trình: HSK ${recHsk} (${totalScore}/100 điểm).`);
    renderAssessment(container);
  }

  function renderLevelUpExam(container) {
    const lv = activeTestState.targetFromLevel;
    const questions = (window.QCHINESE_LEVEL_EXAMS && window.QCHINESE_LEVEL_EXAMS[lv]) || [];

    container.innerHTML = `
      <div class="card" style="max-width:780px;margin:0 auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <span class="badge badge-blue">📝 Bài thi kiểm tra năng lực mở khóa HSK ${lv + 1} (Cần đạt ≥ 75%)</span>
          <button class="btn btn-outline btn-sm" id="lv-cancel">← Quay lại</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px;margin-bottom:20px;">
          ${questions
            .map(
              (item, idx) => `
            <div class="card-subtle">
              <strong style="display:block;margin-bottom:10px;">Câu ${idx + 1}: ${QCore.escapeHtml(item.q)}</strong>
              <div class="grid-2" style="gap:8px;">
                ${item.options
                  .map(
                    (opt) => `
                  <button class="btn ${activeTestState.answers[idx] === opt ? "btn-primary" : "btn-outline"} btn-sm hanzi-text" style="justify-content:flex-start;padding:10px 12px;" data-qidx="${idx}" data-opt="${QCore.escapeHtml(opt)}">
                    ${QCore.escapeHtml(opt)}
                  </button>
                `
                  )
                  .join("")}
              </div>
            </div>
          `
            )
            .join("")}
        </div>

        <button class="btn btn-primary" id="lv-submit">Nộp bài kiểm tra lên cấp HSK ${lv + 1}</button>
      </div>
    `;

    container.querySelector("#lv-cancel").onclick = () => {
      activeTestState = null;
      renderAssessment(container);
    };

    container.querySelectorAll("[data-qidx]").forEach((btn) => {
      btn.onclick = () => {
        activeTestState.answers[btn.getAttribute("data-qidx")] = btn.getAttribute("data-opt");
        renderLevelUpExam(container);
      };
    });

    container.querySelector("#lv-submit").onclick = () => {
      let correct = 0;
      questions.forEach((item, idx) => {
        if (activeTestState.answers[idx] === item.answer) correct += 1;
      });
      const score = Math.round((correct / Math.max(1, questions.length)) * 100);
      const st = QCore.getState();
      st.profile.lastTestScore = score;
      st.testHistory.unshift({
        date: QCore.todayStr(),
        type: `Thi vượt cấp HSK ${lv} → HSK ${lv + 1}`,
        score,
        level: score >= 75 ? `Đạt HSK ${lv + 1}` : `Chưa đạt (${score}%)`
      });

      if (score >= 75) {
        st.profile.unlockedHsk = Math.max(st.profile.unlockedHsk || 1, lv + 1);
        st.profile.hskLevel = lv + 1;
        const found = (window.QCHINESE_HSK_ROADMAP || []).find((x) => x.level === lv + 1);
        if (found) st.profile.levelLabel = found.stage;
        QCore.showToast(`🎉 Chúc mừng! Bạn đạt ${score}% và chính thức mở khóa cấp độ HSK ${lv + 1}!`);
      } else {
        QCore.showToast(`Bạn đạt ${score}% (cần tối thiểu 75% để lên cấp). Hãy ôn tập thêm từ vựng & ngữ pháp HSK ${lv} rồi thi lại nhé!`);
      }
      activeTestState = null;
      QCore.saveState(true);
      renderAssessment(container);
    };
  }

  return {
    renderDashboard,
    renderAssessment
  };
})();
