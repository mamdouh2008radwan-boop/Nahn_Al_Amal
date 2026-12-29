(function (window, document) {
  'use strict';

  window.NAHN_UI = window.NAHN_UI || {};
  let cachedAiReport = null;

  window.NAHN_UI.renderAnalytics = function renderAnalytics(container) {
    const Storage = window.NAHN_STORAGE;
    const App = window.NAHN_APP;
    const esc = App.escapeHtml;

    const user = Storage.getActiveUser();
    const p = user.progress;
    const st = Storage.getJourneyStats(user);
    const mistakes = p.mistakes || [];
    const history = p.examHistory || [];

    App.setLiveContext(
      'تقرير الجاهزية التشخيصي',
      `نسبة الجاهزية ${st.overallPct}%. كلمات متقنة ${st.wordsMastered}/180. اختبارات مجتازة ${st.totalExamsPassed}/70. أعلى فاينال ${st.bestFinal}/40. أخطاء مسجلة: ${mistakes.length}.`
    );

    const formats = [
      { key: 'mcq', label: 'Multiple Choice (MCQ)' },
      { key: 'gap', label: 'Complete Missing Info' },
      { key: 'tf', label: 'True / False Traps' },
      { key: 'ordering', label: 'Ordering (CV & Emails)' },
      { key: 'spot', label: 'Spot the Error' },
      { key: 'open', label: 'Open-Ended Writing' }
    ];

    const skillBarsHtml = formats
      .map((f) => {
        const done = (p.formatExamsPassed && p.formatExamsPassed[f.key]) ? p.formatExamsPassed[f.key].length : 0;
        const pct = Math.min(100, Math.round((done / 10) * 100));
        return `
          <div style="margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;font-size:0.84rem;margin-bottom:4px;">
              <strong class="en-text">${esc(f.label)}</strong>
              <span class="en-text" style="color:var(--neon-cyan);">${done}/10 (${pct}%)</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
          </div>
        `;
      })
      .join('');

    const aiBoxHtml = cachedAiReport
      ? `
        <div class="panel-card glass-panel" style="margin-bottom:18px;border-color:rgba(168,85,247,0.45);">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <h3 style="margin:0;color:#d8b4fe;">🤖 التشخيص الذكي من Gemini — جاهزيتك: ${esc(cachedAiReport.readinessScore)}%</h3>
            <span class="phase-tag violet">${esc(cachedAiReport.verdictAr)}</span>
          </div>
          <div class="builder-grid">
            <div>
              <strong style="color:var(--neon-emerald);">نقاط قوتك الحالية:</strong>
              <ul>${(cachedAiReport.strengthsAr || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
              <strong style="color:var(--neon-rose);">المهارات التي تحتاج تركيزاً الآن:</strong>
              <ul>${(cachedAiReport.weakAreasAr || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
            </div>
            <div>
              <strong style="color:var(--neon-cyan);">خطة الـ 3 خطوات التالية نحو 40/40:</strong>
              <ol>${(cachedAiReport.next3StepsAr || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
            </div>
          </div>
        </div>
      `
      : '';

    const verdictText =
      st.bestFinal >= 36 && st.overallPct >= 75
        ? 'أنت على أعتاب 40/40 — ركّز على مراجعة بنك الأخطاء وورقة القواعد قبل اللجنة!'
        : st.overallPct >= 40
        ? 'تقدم ممتاز — أكمل الأشكال الستة وحل امتحانات الفاينال الشاملة لرفع جاهزيتك فوق 90%.'
        : 'انطلق الآن في حفظ المجموعات الستة للـ 180 كلمة ثم افتح ساحة الـ 60 اختباراً!';

    container.innerHTML = `
      <div class="section-hero glass-panel">
        <div>
          <div class="brand-pill" style="margin-bottom:6px;">هل أنا جاهز للفاينال؟</div>
          <h1>تقرير الجاهزية التشخيصي — <span class="neon-text-cyan">${esc(user.name)}</span> 📊</h1>
          <p>${esc(verdictText)}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="btn-ai-diagnose" class="btn btn-violet" type="button">✨ تحليل ذكي لنقاط الضعف بـ Gemini</button>
          <button id="btn-analytics-excel" class="btn btn-emerald" type="button">📥 تصدير التقرير كملف Excel</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="muted-text">نسبة الإنجاز الكلي</div><div class="kpi-value neon-text-cyan">${st.overallPct}%</div></div>
        <div class="kpi-card"><div class="muted-text">الكلمات المتقنة</div><div class="kpi-value neon-text-emerald">${st.wordsMastered} / 180</div></div>
        <div class="kpi-card"><div class="muted-text">الاختبارات المجتازة</div><div class="kpi-value" style="color:#d8b4fe;">${st.totalExamsPassed} / 70</div></div>
        <div class="kpi-card"><div class="muted-text">أعلى درجة فاينال</div><div class="kpi-value" style="color:var(--neon-amber);">${st.bestFinal} / 40</div></div>
      </div>

      ${aiBoxHtml}

      <div class="builder-grid" style="margin-bottom:18px;">
        <div class="panel-card glass-panel">
          <h3 style="margin-top:0;color:var(--neon-cyan);">إتقان أشكال الامتحان الستة</h3>
          ${skillBarsHtml}
        </div>
        <div class="panel-card glass-panel">
          <h3 style="margin-top:0;color:var(--neon-emerald);">سجل آخر الاختبارات (${history.length})</h3>
          ${history.length === 0
            ? '<p class="muted-text">لم تحل اختبارات بعد — ابدأ بأول مجموعة كلمات أو اختبار MCQ.</p>'
            : `<div style="max-height:260px;overflow-y:auto;">
                ${history.slice(0, 12).map((h) => `
                  <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(148,163,184,0.1);font-size:0.84rem;">
                    <span>${esc(h.title)}</span>
                    <strong class="en-text ${h.pct >= 80 ? 'neon-text-emerald' : 'neon-text-cyan'}">${h.score}/${h.max} (${h.pct}%)</strong>
                  </div>
                `).join('')}
              </div>`}
        </div>
      </div>

      <div class="panel-card glass-panel">
        <h3 style="margin-top:0;color:var(--neon-amber);">بنك الأخطاء للمراجعة الذكية (${mistakes.length})</h3>
        ${mistakes.length === 0
          ? '<p class="muted-text">سجلك نظيف 100%! أي خطأ في أي اختبار سيُحفظ هنا تلقائياً مع زر تحويل لـ Flashcard ومناقشة لايف مع Gemini.</p>'
          : mistakes.map((m) => `
            <div class="word-card" style="margin-bottom:10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <span class="voice-tag">${esc(m.topic || 'مراجعة')}</span>
                <small class="muted-text">${esc((m.source || '').slice(0, 40))}</small>
              </div>
              <div class="en-text" style="font-weight:700;margin-bottom:4px;">${esc(m.question)}</div>
              <div style="font-size:0.84rem;margin-bottom:8px;">
                إجابتك: <span style="color:var(--neon-rose);">${esc(m.userAnswer)}</span> &nbsp;|&nbsp;
                الصحيح: <span class="en-text" style="color:var(--neon-emerald);">${esc(m.correctAnswer)}</span>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm btn-neon-outline btn-an-fc" data-mid="${esc(m.id)}" ${m.asFlashcard ? 'disabled' : ''}>
                  ${m.asFlashcard ? 'موجود في Flashcards ✓' : '🔖 حوّل لـ Flashcard'}
                </button>
                <button type="button" class="btn btn-sm btn-violet btn-an-live" data-mid="${esc(m.id)}">🎙️ ناقش Gemini صوتياً</button>
              </div>
            </div>
          `).join('')}
      </div>
    `;

    document.getElementById('btn-analytics-excel')?.addEventListener('click', () => App.exportReadinessExcel());

    document.getElementById('btn-ai-diagnose')?.addEventListener('click', async (e) => {
      if (!window.NAHN_AI) return;
      const btn = e.target;
      btn.disabled = true;
      btn.textContent = '✨ جارٍ تحليل أدائك بواسطة Gemini...';
      try {
        cachedAiReport = await window.NAHN_AI.generateDiagnosticReport(p, st);
        App.showToast('تم إعداد تقريرك التشخيصي الذكي بنجاح!', 'success');
        renderAnalytics(container);
      } catch (err) {
        App.showToast(err.message || 'أضف مفتاح Gemini API أولاً من الإعدادات', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = '✨ تحليل ذكي لنقاط الضعف بـ Gemini';
      }
    });

    container.querySelectorAll('.btn-an-fc').forEach((btn) => {
      btn.addEventListener('click', () => {
        Storage.promoteMistakeToFlashcard(btn.dataset.mid);
        App.showToast('تمت إضافة الخطأ لبطاقات أخطائي في استوديو الكلمات ✓', 'success');
        renderAnalytics(container);
      });
    });

    container.querySelectorAll('.btn-an-live').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = mistakes.find((x) => x.id === btn.dataset.mid);
        if (m) App.askLiveAbout(m.question, m.userAnswer, m.correctAnswer);
      });
    });
  };
})(window, document);
