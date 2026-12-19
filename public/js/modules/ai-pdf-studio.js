/* -*- coding: utf-8 -*-
 * QChinese – Hạng mục 5: AI PDF Curriculum Studio (HSK 3.0 Level Lock/Unlock + 7-Stage Pipeline Manager)
 */

window.QAiPdfStudio = (function () {
  let overview = null;
  let uploadHsk = 5;
  let pollTimer = null;

  function stopPoll() {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  }

  function ic(name, size = 15) {
    return window.QIcons ? QIcons.svg(name, size) : "";
  }

  async function renderPdfStudio(container) {
    stopPoll();
    const health = QCore.getServerHealth();
    if (!health.ok) {
      container.innerHTML = `
        <div class="page-header">
          <div>
            <h2>AI PDF · Giáo Trình HSK 3.0</h2>
            <p>Cần kết nối Backend Server 24/7 để quản lý tài liệu PDF giáo trình, xử lý pipeline 7 bước và phát kho audio MP3 gốc HSK 3.0.</p>
          </div>
        </div>
        <div class="card" style="padding:24px;border-color:var(--accent-amber);background:var(--bg-warn-soft);">
          <div style="display:flex;gap:10px;align-items:flex-start;">
            <span style="color:var(--accent-amber);margin-top:2px;">${ic("alert", 18)}</span>
            <div>
              <strong>Chưa kết nối Backend Server</strong>
              <p style="margin:4px 0 0;font-size:13.5px;color:var(--text-secondary);">Chạy <code>python server.py</code> hoặc cấu hình URL Backend 24/7 trong mục <strong>Cài đặt</strong> để mở hệ thống giáo trình AI PDF HSK 3.0.</p>
            </div>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2>AI PDF · Giáo Trình HSK 3.0</h2>
          <p>Đang tải danh mục khóa học, tài liệu PDF và trạng thái pipeline...</p>
        </div>
      </div>
      <div class="hsk-level-grid" style="margin-bottom:20px;">
        ${Array.from({ length: 7 }).map(() => `<div class="skeleton" style="height:126px;"></div>`).join("")}
      </div>
      <div class="grid-2">
        <div class="skeleton" style="height:280px;"></div>
        <div class="skeleton" style="height:280px;"></div>
      </div>
    `;
    overview = await QCore.apiFetch("/api/pdf/overview");
    drawStudio(container);
  }

  function drawStudio(container) {
    const levels = (overview && overview.levels) || [];
    const docs = (overview && overview.documents) || [];
    const courses = (overview && overview.courses) || [];
    const anyProcessing = docs.some((d) => d.status === "processing");
    const unlockedCount = levels.filter((lv) => lv.unlocked).length;
    const firstLocked = levels.find((lv) => !lv.unlocked);
    if (firstLocked && levels.some((lv) => lv.level === uploadHsk && lv.unlocked)) {
      uploadHsk = firstLocked.level;
    }

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2>AI PDF · Giáo Trình HSK 3.0</h2>
          <p>Quản lý giáo trình chuẩn HSK 3.0 theo từng cấp độ (${unlockedCount}/${levels.length} cấp đã mở khóa từ tài liệu thực) cùng pipeline phân tích 7 bước cho tài liệu mới.</p>
        </div>
        <button class="btn btn-outline btn-sm" id="pdf-refresh-btn">${ic("refresh", 14)} Làm mới trạng thái</button>
      </div>

      <!-- HSK 3.0 Level Catalog Grid -->
      <section style="margin-bottom:24px;">
        <div class="section-head">
          <h3>${ic("layers", 16)} Danh mục cấp độ HSK 3.0</h3>
          <span class="badge badge-jade mono-num">${unlockedCount} / ${levels.length} cấp đã mở khóa</span>
        </div>

        <div class="hsk-level-grid">
          ${levels.map((lv) => {
            const lessonMeta = lv.totalLessons
              ? `${lv.totalLessons} Lesson${lv.mp3Count ? ` · ${lv.mp3Count} MP3` : ""}`
              : lv.statusLabel;
            return `
              <div class="hsk-level-card ${lv.unlocked ? "unlocked" : "locked"}">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                    <strong style="font-size:17px;letter-spacing:-0.01em;color:${lv.unlocked ? "var(--text-main)" : "var(--text-muted)"};">${QCore.escapeHtml(lv.code)}</strong>
                    <span class="badge ${lv.unlocked ? "badge-jade" : ""}" style="padding:2px 7px;">
                      ${lv.unlocked ? ic("unlock", 12) : ic("lock", 12)}
                      ${lv.unlocked ? "Đã mở" : "Đang khóa"}
                    </span>
                  </div>
                  <div style="font-size:12.5px;color:var(--text-secondary);line-height:1.45;">${QCore.escapeHtml(lv.title || "")}</div>
                  <div style="font-size:12px;color:${lv.unlocked ? "var(--primary)" : "var(--text-muted)"};font-weight:600;margin-top:6px;" class="mono-num">
                    ${QCore.escapeHtml(lessonMeta)}
                  </div>
                </div>
                ${lv.unlocked
                  ? `<button class="btn btn-primary btn-sm" style="width:100%;" data-open-course="${lv.level}">Vào học Lesson ${ic("arrowRight", 13)}</button>`
                  : `<button class="btn btn-outline btn-sm" style="width:100%;" data-prep-upload="${lv.level}">${ic("upload", 13)} Tải PDF mở khóa</button>`}
              </div>
            `;
          }).join("")}
        </div>
      </section>

      <!-- Upload Pipeline & Published Courses -->
      <div class="grid-split-7-5" style="margin-bottom:24px;">
        <!-- Draft & Published Courses -->
        <div class="card">
          <div class="section-head">
            <h3>${ic("vocab", 16)} Khóa học đã tạo từ tài liệu (${courses.length})</h3>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;max-height:420px;overflow-y:auto;">
            ${courses.length ? courses.map((c) => `
              <div class="card-subtle" style="display:flex;flex-direction:column;gap:8px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
                  <div>
                    <div style="font-weight:700;font-size:14.5px;color:var(--text-main);">${QCore.escapeHtml(c.title)}</div>
                    <div style="font-size:12.5px;color:var(--text-secondary);margin-top:3px;" class="mono-num">
                      HSK ${c.hsk_level === 7 ? "7–9" : c.hsk_level} · ${c.total_lessons} Lesson · ${c.total_exercises} bài tập 6 kỹ năng
                    </div>
                  </div>
                  <span class="badge ${c.is_published ? "badge-jade" : "badge-amber"}">${c.is_published ? "Đã xuất bản" : "Bản nháp"}</span>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:6px;border-top:1px solid var(--border-color);">
                  <button class="btn btn-soft btn-sm" data-open-cid="${QCore.escapeHtml(c.id)}" data-open-clvl="${c.hsk_level}">Mở khóa học ${ic("arrowRight", 13)}</button>
                  ${!c.is_published ? `<button class="btn btn-primary btn-sm" data-pub-cid="${QCore.escapeHtml(c.id)}">${ic("check", 13)} Xuất bản &amp; Mở khóa HSK ${c.hsk_level === 7 ? "7–9" : c.hsk_level}</button>` : ""}
                </div>
              </div>
            `).join("") : `
              <div class="empty-state">
                <div class="empty-state-icon">${ic("aiPdf", 20)}</div>
                <div>Chưa có khóa học nào được tạo. Tải PDF ở bảng bên cạnh để bắt đầu.</div>
              </div>
            `}
          </div>
        </div>

        <!-- Upload PDF & 7-Stage Pipeline Form -->
        <div class="card">
          <div class="section-head" style="margin-bottom:12px;">
            <h3>${ic("upload", 16)} Tải giáo trình PDF mới</h3>
            <span class="badge">Pipeline 7 bước</span>
          </div>
          <div style="margin-bottom:12px;">
            <label style="font-size:12.5px;font-weight:600;color:var(--text-secondary);display:block;margin-bottom:5px;">Cấp độ HSK 3.0 mục tiêu</label>
            <select class="select-field" id="pdf-up-level">
              ${levels.map((lv) => `<option value="${lv.level}" ${uploadHsk === lv.level ? "selected" : ""}>${QCore.escapeHtml(lv.title)} ${lv.unlocked ? "(Đã mở)" : "(Đang khóa)"}</option>`).join("")}
            </select>
          </div>
          <div style="margin-bottom:12px;">
            <label style="font-size:12.5px;font-weight:600;color:var(--text-secondary);display:block;margin-bottom:5px;">Chọn file PDF (kiểm tra chuẩn %PDF-, tối đa 25 MB qua web)</label>
            <input type="file" id="pdf-up-file" accept=".pdf,application/pdf" class="input-field" style="padding:7px 10px;" />
          </div>
          <div style="margin-bottom:14px;">
            <label style="font-size:12.5px;font-weight:600;color:var(--text-secondary);display:block;margin-bottom:5px;">Nội dung văn bản / Bài khóa đi kèm (khuyên dùng cho PDF scan)</label>
            <textarea class="textarea-field hanzi-text" id="pdf-up-text" rows="4" placeholder="Ví dụ: 第1课 旅游计划&#10;今天我打算去北京旅游..."></textarea>
          </div>
          <button class="btn btn-primary" style="width:100%;" id="pdf-up-submit">${ic("upload", 15)} Tải lên &amp; Chạy Pipeline 7 bước</button>
          <div id="pdf-up-msg" style="margin-top:8px;font-size:13px;"></div>
        </div>
      </div>

      <!-- Uploaded PDF Management Ledger -->
      <div class="card">
        <div class="section-head">
          <h3>${ic("aiPdf", 16)} Quản lý tài liệu PDF (${docs.length})</h3>
          <span style="font-size:12.5px;color:var(--text-muted);">Ghi nhận trạng thái lớp văn bản, số trang và tiến trình phân tích</span>
        </div>
        <div style="overflow-x:auto;">
          <table class="tri-table">
            <thead>
              <tr>
                <th style="width:auto;">Tên tài liệu</th>
                <th style="width:96px;">Cấp độ</th>
                <th style="width:155px;">Quy mô</th>
                <th style="width:190px;">Trạng thái</th>
                <th style="width:120px;">Nguồn</th>
              </tr>
            </thead>
            <tbody>
              ${docs.map((d) => `
                <tr>
                  <td>
                    <div style="font-weight:600;color:var(--text-main);">${QCore.escapeHtml(d.filename)}</div>
                    ${d.error_message ? `<div style="font-size:12px;color:var(--text-secondary);margin-top:3px;">${QCore.escapeHtml(d.error_message)}</div>` : ""}
                  </td>
                  <td><span class="badge badge-blue">HSK ${d.hsk_level === 7 ? "7–9" : d.hsk_level}</span></td>
                  <td class="mono-num" style="font-size:12.5px;color:var(--text-secondary);">
                    ${d.page_count} trang · ${(d.file_size / 1048576).toFixed(1)} MB<br/>
                    <span style="color:var(--text-muted);">${d.lessons_detected} Lesson · ${d.exercises_created} bài</span>
                  </td>
                  <td>
                    <div style="display:flex;gap:5px;flex-wrap:wrap;">
                      <span class="badge ${d.status === "published" ? "badge-jade" : d.status === "ready" ? "badge-amber" : d.status === "processing" ? "badge-blue" : "badge-red"}">${QCore.escapeHtml(d.stage)} (${d.progress_pct}%)</span>
                      ${d.ocr_required ? `<span class="badge badge-amber">Bản scan</span>` : ""}
                    </div>
                  </td>
                  <td>
                    ${!d.is_system_seed
                      ? `<button class="btn btn-danger btn-sm" data-del-doc="${QCore.escapeHtml(d.id)}">${ic("trash", 13)} Xóa</button>`
                      : `<span class="badge badge-jade">Giáo trình gốc</span>`}
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Bind events
    container.querySelector("#pdf-refresh-btn").onclick = () => renderPdfStudio(container);
    container.querySelector("#pdf-up-level").onchange = (e) => { uploadHsk = Number(e.target.value); };
    container.querySelectorAll("[data-prep-upload]").forEach((b) => {
      b.onclick = () => {
        uploadHsk = Number(b.getAttribute("data-prep-upload"));
        container.querySelector("#pdf-up-level").value = String(uploadHsk);
        container.querySelector("#pdf-up-text").focus();
        QCore.showToast(`Hãy tải PDF giáo trình HSK ${uploadHsk === 7 ? "7–9" : uploadHsk} để mở khóa cấp độ này!`);
      };
    });
    container.querySelectorAll("[data-open-course]").forEach((b) => {
      b.onclick = () => window.QApp.navigate("course-hub", { hskLevel: Number(b.getAttribute("data-open-course")), resetHub: true });
    });
    container.querySelectorAll("[data-open-cid]").forEach((b) => {
      b.onclick = () => window.QApp.navigate("course-hub", { courseId: b.getAttribute("data-open-cid"), hskLevel: Number(b.getAttribute("data-open-clvl")), resetHub: true });
    });
    container.querySelectorAll("[data-pub-cid]").forEach((b) => {
      b.onclick = async () => {
        const res = await QCore.apiFetch("/api/pdf/publish", { method: "POST", body: { courseId: b.getAttribute("data-pub-cid") } });
        QCore.showToast(`Đã xuất bản khóa học và mở khóa HSK ${res.hskLevel === 7 ? "7–9" : res.hskLevel}!`);
        renderPdfStudio(container);
      };
    });
    container.querySelectorAll("[data-del-doc]").forEach((b) => {
      b.onclick = async () => {
        await QCore.apiFetch("/api/pdf/delete", { method: "POST", body: { documentId: b.getAttribute("data-del-doc") } });
        QCore.showToast("Đã xóa tài liệu PDF.");
        renderPdfStudio(container);
      };
    });

    container.querySelector("#pdf-up-submit").onclick = async () => {
      const fileInput = container.querySelector("#pdf-up-file");
      const file = fileInput.files && fileInput.files[0];
      const text = (container.querySelector("#pdf-up-text").value || "").trim();
      const lvl = Number(container.querySelector("#pdf-up-level").value || 2);
      const msgEl = container.querySelector("#pdf-up-msg");
      if (!file && !text) {
        msgEl.innerHTML = `<span style="color:var(--accent-red);">Vui lòng chọn file PDF hoặc dán nội dung giáo trình!</span>`;
        return;
      }
      msgEl.textContent = "Đang gửi tài liệu vào Background Pipeline 7 bước...";
      let b64 = "";
      let fname = file ? file.name : `HSK${lvl}_curriculum.pdf`;
      if (file) {
        b64 = await new Promise((resolve) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result || "").split(",")[1] || "");
          r.readAsDataURL(file);
        });
      }
      try {
        await QCore.apiFetch("/api/pdf/upload", {
          method: "POST",
          body: { hskLevel: lvl, filename: fname, dataBase64: b64, companionText: text }
        });
        QCore.showToast("Đã nhận tài liệu! Đang chạy phân tích 7 bước trên Worker nền...");
        setTimeout(() => renderPdfStudio(container), 600);
      } catch (err) {
        msgEl.innerHTML = `<span style="color:var(--accent-red);">${QCore.escapeHtml(err.message)}</span>`;
      }
    };

    if (anyProcessing) {
      pollTimer = setInterval(async () => {
        try {
          overview = await QCore.apiFetch("/api/pdf/overview");
          drawStudio(container);
        } catch (_) {
          stopPoll();
        }
      }, 900);
    }
  }

  return {
    renderPdfStudio,
    stopPoll
  };
})();
