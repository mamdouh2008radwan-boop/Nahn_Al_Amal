(function (window) {
  'use strict';

  window.NAHN_UI = window.NAHN_UI || {};

  window.NAHN_UI.renderMap = function renderMap(container, opts) {
    const Storage = window.NAHN_STORAGE;
    const Audio = window.NAHN_AUDIO;
    const App = window.NAHN_APP;
    const esc = App.escapeHtml;

    const user = Storage.getActiveUser();
    const st = Storage.getJourneyStats(user);
    const stages = (opts && opts.stages) || App.JOURNEY_STAGES;
    const p = user.progress;

    App.setLiveContext(
      'خريطة رحلة نحن الأمل',
      `الطالب ${user.name} في المرحلة ${st.currentStage}/14. الكلمات المتقنة ${st.wordsMastered}/180، الاختبارات المجتازة ${st.totalExamsPassed}/70، أعلى فاينال ${st.bestFinal}/40.`
    );

    const bands = [
      {
        id: 'vocab',
        title: 'المرحلة الأولى: خزينة الـ 180 كلمة والأفعال المركبة (6 مجموعات × 30 كلمة)',
        tag: 'بوابة كل مجموعة: أعلى من 45 / 50 نقطة',
        tagClass: '',
        doneCount: st.vocabGroupsPassed,
        totalCount: 6
      },
      {
        id: 'master',
        title: 'المرحلة الثانية: المراجعة الشاملة مع AI وبوابة الامتحان المجمع',
        tag: 'بوابة العبور: ≥ 80% على الـ 180 كلمة',
        tagClass: 'violet',
        doneCount: p.masterVocabExam && p.masterVocabExam.passed ? 1 : 0,
        totalCount: 1
      },
      {
        id: 'formats',
        title: 'المرحلة الثالثة: إتقان أشكال الامتحان الستة (60 اختباراً + تدريب AI)',
        tag: '10 اختبارات لكل شكل + توليد AI لا نهائي',
        tagClass: 'emerald',
        doneCount: ['mcq', 'gap', 'tf', 'ordering', 'spot', 'open'].filter(
          (k) => (p.formatExamsPassed && p.formatExamsPassed[k] && p.formatExamsPassed[k].length > 0)
        ).length,
        totalCount: 6
      },
      {
        id: 'finals',
        title: 'المرحلة الرابعة: قمة النور — 3 امتحانات فاينال شاملة (40/40)',
        tag: 'محاكاة 60 دقيقة + تقرير جاهزية Excel',
        tagClass: 'amber',
        doneCount: st.finalsCompleted,
        totalCount: 3
      }
    ];

    function getStageMeta(s) {
      if (s.band === 'vocab') {
        const gWords = window.NAHN_VOCAB_DATA ? window.NAHN_VOCAB_DATA.getGroupWords(s.group) : [];
        const mastered = gWords.filter((w) => (p.masteredWords || []).includes(w.id)).length;
        const exam = (p.vocabGroupExams && p.vocabGroupExams[s.group]) || null;
        return `محفوظ: ${mastered}/30 كلمة • أعلى اختبار: ${exam ? exam.bestScore : 0}/50`;
      }
      if (s.band === 'master') {
        const best = (p.masterVocabExam && p.masterVocabExam.bestPct) || 0;
        return `أعلى نسبة مجمع: ${best}% (المطلوب ≥ 80%)`;
      }
      if (s.band === 'formats') {
        const passed = (p.formatExamsPassed && p.formatExamsPassed[s.format]) ? p.formatExamsPassed[s.format].length : 0;
        return `مجتاز: ${passed} / 10 اختبارات`;
      }
      return `مكتمل: ${st.finalsCompleted} / 3 امتحانات • أعلى درجة: ${st.bestFinal}/40`;
    }

    const bandsHtml = bands
      .map((b) => {
        const bandPct = Math.round((b.doneCount / Math.max(1, b.totalCount)) * 100);
        const nodesHtml = stages
          .filter((s) => s.band === b.id)
          .map((s) => {
            const isDone =
              s.id < st.currentStage ||
              (s.band === 'vocab' && p.vocabGroupExams && p.vocabGroupExams[s.group] && p.vocabGroupExams[s.group].passed) ||
              (s.band === 'master' && p.masterVocabExam && p.masterVocabExam.passed) ||
              (s.band === 'finals' && st.finalsCompleted >= 3);
            const isCurrent = s.id === st.currentStage;
            const isLocked = s.id > st.currentStage && !isDone;
            const cls = isDone ? 'node-done' : isCurrent ? 'node-current' : 'node-locked';
            const pill = isDone
              ? '<span class="node-status-pill pill-done">مضيئة ومكتملة ✓</span>'
              : isCurrent
              ? '<span class="node-status-pill pill-active">أنت هنا الآن ⚡</span>'
              : '<span class="node-status-pill pill-locked">مغلقة 🔒</span>';

            return `
              <article class="map-node ${cls}" data-stage-id="${s.id}">
                <div>
                  <div class="node-top">
                    <span class="node-step-num">${s.num}</span>
                    ${pill}
                  </div>
                  <h3 class="node-title" style="margin-top:10px;">${esc(s.title)}</h3>
                  <p class="node-sub">${esc(s.sub)}</p>
                  <p class="node-sub" style="margin-top:6px;color:var(--neon-cyan);font-size:0.78rem;">${esc(getStageMeta(s))}</p>
                </div>
                <div>
                  <div class="node-gate">🎯 ${esc(s.gate)}</div>
                  <div style="margin-top:10px;">
                    <button class="btn ${isCurrent ? 'btn-neon' : isDone ? 'btn-emerald' : 'btn-ghost'} btn-sm full-w btn-enter-stage"
                            data-stage-id="${s.id}" ${isLocked ? 'disabled' : ''}>
                      ${isLocked ? 'تجاوز المرحلة السابقة لفتحها 🔒' : isDone ? 'دخول للمراجعة ⚡' : 'ابدأ هذه المرحلة الآن 🚀'}
                    </button>
                  </div>
                </div>
              </article>
            `;
          })
          .join('');

        return `
          <div class="phase-band glass-panel" style="border-color:${bandPct === 100 ? 'rgba(16,185,129,0.45)' : 'var(--glass-border)'};">
            <div class="phase-band-head">
              <div>
                <h2 style="margin:0 0 6px;font-size:1.1rem;">${esc(b.title)}</h2>
                <div style="display:flex;align-items:center;gap:10px;max-width:340px;">
                  <div class="progress-track" style="height:6px;"><div class="progress-fill" style="width:${bandPct}%;"></div></div>
                  <small class="en-text" style="color:var(--neon-cyan);">${bandPct}%</small>
                </div>
              </div>
              <span class="phase-tag ${b.tagClass}">${esc(b.tag)}</span>
            </div>
            <div class="nodes-grid">${nodesHtml}</div>
          </div>
        `;
      })
      .join('');

    const lightPct = Math.max(12, st.overallPct);
    container.innerHTML = `
      <div class="section-hero glass-panel" style="box-shadow:0 0 ${Math.round(lightPct * 0.5)}px rgba(0,240,255,${(lightPct / 280).toFixed(2)});">
        <div>
          <div class="brand-pill" style="margin-bottom:6px;">بالأمل سنبقى &bull; رحلة النور نحو 40/40</div>
          <h1>أهلاً يا بطل <span class="neon-text-cyan">${esc(user.name)}</span> — المرحلة ${st.currentStage} من 14</h1>
          <p>كل مجموعة كلمات تجتازها فوق 45 نقطة تضيء طريقك بالنيون وتقربك من قمة الامتحان النهائي.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button id="btn-map-continue" class="btn btn-neon" type="button">واصل من مرحلتك الآن ⚡</button>
          <button id="btn-map-live" class="btn btn-neon-outline" type="button">جلسة صوتية مع Gemini Live 🎙️</button>
          <button id="btn-map-custom" class="btn btn-ghost" type="button">ابتكر اختبار AI ✨</button>
        </div>
      </div>
      <div class="journey-path-wrapper">${bandsHtml}</div>
    `;

    container.querySelectorAll('.btn-enter-stage').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = stages.find((x) => x.id === Number(btn.dataset.stageId));
        if (!s) return;
        Audio.playClick();
        App.navigate(s.targetView, { group: s.group, format: s.format });
      });
    });

    document.getElementById('btn-map-continue')?.addEventListener('click', () => {
      const s = stages.find((x) => x.id === st.currentStage) || stages[0];
      App.navigate(s.targetView, { group: s.group, format: s.format });
    });
    document.getElementById('btn-map-live')?.addEventListener('click', () => App.openLiveDock(true));
    document.getElementById('btn-map-custom')?.addEventListener('click', () => App.navigate('custom-exam'));
  };
})(window);
