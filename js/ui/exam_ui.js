(function (window, document) {
  'use strict';

  window.NAHN_UI = window.NAHN_UI || {};

  const eState = {
    selectedFormat: 'mcq',
    activeExam: null,
    answers: {},
    orderingShuffles: {},
    submitted: false,
    results: null,
    timerId: null,
    secondsLeft: 0
  };

  function clearExamTimer() {
    if (eState.timerId) {
      clearInterval(eState.timerId);
      eState.timerId = null;
    }
  }

  function formatTimer(sec) {
    const m = Math.floor(Math.max(0, sec) / 60);
    const s = Math.max(0, sec) % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[’‘`]/g, "'")
      .replace(/[.,!?;:"()\-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    // Avoid returning exact original order if length >= 3
    if (copy.length >= 3 && copy.every((v, idx) => v === arr[idx])) {
      [copy[0], copy[1]] = [copy[1], copy[0]];
    }
    return copy;
  }

  function buildMasterVocabExam() {
    const Vocab = window.NAHN_VOCAB_DATA;
    const allWords = Vocab ? Vocab.words : [];
    // 5 words from each of the 6 groups = 30 questions (must score >= 80% -> 24/30)
    const selected = [];
    for (let g = 1; g <= 6; g++) {
      const gw = allWords.filter((w) => w.group === g).sort(() => Math.random() - 0.5).slice(0, 5);
      selected.push(...gw);
    }
    const questions = selected.map((w, idx) => {
      const distractors = allWords
        .filter((x) => x.id !== w.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      if (idx % 3 === 0) {
        return {
          kind: 'gap',
          points: 1,
          topic: `المجموعة ${w.group}`,
          q: `Type the exact Business English term for: "${w.enDef}" (${w.arMeaning}) — Cue: ${w.examCue}`,
          answer: w.word,
          accepted: [w.word.toLowerCase()],
          explanation: `${w.word} (${w.arMeaning}) — ${w.example}`
        };
      }
      const opts = [w, ...distractors].sort(() => Math.random() - 0.5);
      return {
        kind: 'mcq',
        points: 1,
        topic: `المجموعة ${w.group}`,
        q: `Choose the right term matching: "${w.enDef}" (${w.arMeaning})`,
        options: opts.map((o) => o.word),
        answer: opts.findIndex((o) => o.id === w.id),
        explanation: `${w.word} (${w.arMeaning}) — ${w.example}`
      };
    });

    return {
      id: 'vocab_master_180',
      type: 'vocab_master',
      title: 'الامتحان المجمع الشامل للـ 180 كلمة (30 سؤالاً)',
      subtitle: 'بوابة النخبة: يجب تحقيق 80% فأعلى (24/30) لفتح ساحة أشكال الفاينال الستة!',
      maxMarks: 30,
      questions
    };
  }

  function getExamsForFormat(formatKey) {
    const p1 = window.NAHN_EXAMS_PART1 || {};
    const p2 = window.NAHN_EXAMS_PART2 || {};
    if (formatKey === 'mcq') return p1.mcq || [];
    if (formatKey === 'tf') return p1.tf || [];
    if (formatKey === 'ordering') return p1.ordering || [];
    if (formatKey === 'gap') return p2.gap || [];
    if (formatKey === 'spot') return p2.spot || [];
    if (formatKey === 'open') return p2.open || [];
    if (formatKey === 'finals') return window.NAHN_FINAL_MOCKS || [];
    return [];
  }

  function isFormatUnlocked(user, formatKey) {
    const st = window.NAHN_STORAGE.getJourneyStats(user);
    if (formatKey === 'vocab_master') return st.vocabGroupsPassed >= 6 || st.currentStage >= 7;
    if (formatKey === 'finals') return st.currentStage >= 14 || (user.progress.masterVocabExam && user.progress.masterVocabExam.passed && st.formatExamsPassedCount >= 6);
    // All 6 formats open once master vocab gate (>= 80%) is passed, sequentially or progressively
    return !!(user.progress.masterVocabExam && user.progress.masterVocabExam.passed);
  }

  // ================= START ANY EXAM =================
  function startExam(examObj) {
    clearExamTimer();
    eState.activeExam = examObj;
    eState.answers = {};
    eState.orderingShuffles = {};
    eState.submitted = false;
    eState.results = null;

    (examObj.questions || []).forEach((q, idx) => {
      if (q.kind === 'ordering' && Array.isArray(q.items)) {
        const shuffled = shuffleArray(q.items);
        eState.orderingShuffles[idx] = shuffled;
        eState.answers[idx] = shuffled.slice();
      }
    });

    if (examObj.durationMinutes) {
      eState.secondsLeft = examObj.durationMinutes * 60;
      eState.timerId = setInterval(() => {
        eState.secondsLeft -= 1;
        const tEl = document.getElementById('exam-timer-val');
        if (tEl) tEl.textContent = formatTimer(eState.secondsLeft);
        if (eState.secondsLeft <= 0) {
          clearExamTimer();
          gradeCurrentExam();
        }
      }, 1000);
    }

    const container = document.getElementById('view-exams');
    if (container) renderExamRunner(container);
  }

  window.NAHN_UI.startExam = startExam;
  window.NAHN_UI.launchCustomExam = function launchCustomExam(exam) {
    window.NAHN_APP.navigate('exams');
    startExam(Object.assign({ type: 'custom', maxMarks: (exam.questions || []).length }, exam));
  };

  // ================= RENDER EXAM HUB =================
  window.NAHN_UI.renderExamHub = function renderExamHub(container, opts) {
    const Storage = window.NAHN_STORAGE;
    const Audio = window.NAHN_AUDIO;
    const App = window.NAHN_APP;
    const Lessons = window.NAHN_LESSONS_DATA;
    const esc = App.escapeHtml;

    if (opts && opts.format) {
      eState.selectedFormat = opts.format;
      eState.activeExam = null;
      clearExamTimer();
    }

    if (eState.activeExam) {
      renderExamRunner(container);
      return;
    }

    const user = Storage.getActiveUser();
    const p = user.progress;
    const st = Storage.getJourneyStats(user);
    const fmtKey = eState.selectedFormat || 'mcq';
    const guide = Lessons ? Lessons.getGuide(fmtKey) : null;
    const unlocked = isFormatUnlocked(user, fmtKey);

    App.setLiveContext(
      `ساحة الاختبارات — ${guide ? guide.titleAr : fmtKey}`,
      `الطالب في ساحة ${fmtKey}. نسبة الإنجاز ${st.overallPct}%. بوابة الكلمات المجمع: ${p.masterVocabExam?.passed ? 'مجتازة' : 'غير مجتازة بعد'}.`
    );

    const formatTabs = [
      { key: 'vocab_master', label: '🔥 المجمع (180 كلمة)' },
      { key: 'mcq', label: 'MCQ (10)' },
      { key: 'gap', label: 'Missing Info (10)' },
      { key: 'tf', label: 'True/False (10)' },
      { key: 'ordering', label: 'Ordering (10)' },
      { key: 'spot', label: 'Spot Error (10)' },
      { key: 'open', label: 'Open-Ended (10)' },
      { key: 'finals', label: '👑 3 فاينال (40/40)' }
    ];

    const tabsHtml = formatTabs
      .map((t) => {
        const isOpen = isFormatUnlocked(user, t.key);
        const isActive = t.key === fmtKey;
        return `
          <button class="btn btn-sm ${isActive ? 'btn-neon' : isOpen ? 'btn-neon-outline' : 'btn-ghost'} btn-fmt-tab"
                  data-fmt="${t.key}" type="button">
            ${isOpen ? '' : '🔒 '}${t.label}
          </button>
        `;
      })
      .join('');

    // Pre-Exam AI Lesson Briefing Card
    const guideHtml = guide
      ? `
        <div class="panel-card glass-panel" style="margin-bottom:18px;border-color:rgba(0,240,255,0.28);">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
            <div>
              <span class="phase-tag">${esc(guide.badge)}</span>
              <h2 style="margin:8px 0 4px;font-size:1.25rem;">${esc(guide.titleAr)}</h2>
              <p class="muted-text">${esc(guide.goalAr)}</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button id="btn-format-voice-coach" class="btn btn-violet btn-sm" type="button">🎙️ تدرّب مع Gemini قبل الامتحان</button>
              ${fmtKey !== 'vocab_master' && fmtKey !== 'finals'
                ? `<button id="btn-format-ai-gen" class="btn btn-neon-outline btn-sm" type="button">✨ ولّد اختباراً إضافياً (#11+) بالـ AI</button>`
                : ''}
            </div>
          </div>

          <div class="builder-grid" style="margin-top:10px;">
            <div>
              <h4 style="margin:0 0 8px;color:var(--neon-cyan);">كيف تحل هذا الشكل بذكاء وتقفّله؟</h4>
              <ol style="margin:0;padding-right:18px;font-size:0.87rem;color:#e2e8f0;">
                ${(guide.strategyStepsAr || []).map((s) => `<li style="margin-bottom:5px;">${esc(s)}</li>`).join('')}
              </ol>
            </div>
            <div>
              <h4 style="margin:0 0 8px;color:var(--neon-emerald);">القواعد الذهبية وفخاخ الامتحان</h4>
              ${(guide.goldenRules || []).map((r) => `
                <div style="padding:7px 10px;border-radius:8px;background:rgba(5,10,24,0.65);border:1px solid var(--glass-border);margin-bottom:6px;">
                  <div class="en-text" style="font-size:0.82rem;font-weight:700;color:var(--neon-cyan);">${esc(r.en)}</div>
                  <div style="font-size:0.78rem;color:var(--text-secondary);">${esc(r.ar)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `
      : '';

    let examsListHtml = '';
    if (!unlocked) {
      const lockMsg =
        fmtKey === 'vocab_master'
          ? `أنهِ اختبارات المجموعات الستة للكلمات بدرجة أعلى من 45/50 في كل مجموعة أولاً (المجتاز حالياً: ${st.vocabGroupsPassed}/6).`
          : fmtKey === 'finals'
          ? 'اجتز الامتحان المجمع للكلمات (≥ 80%) واختباراً واحداً على الأقل من كل شكل من الأشكال الستة لفتح قمة الفاينال.'
          : 'اجتز الامتحان المجمع للـ 180 كلمة بنسبة ≥ 80% أولاً لفتح ساحة أشكال الامتحان الستة.';
      examsListHtml = `
        <div class="panel-card glass-panel" style="text-align:center;padding:34px;">
          <div style="font-size:2.6rem;margin-bottom:8px;">🔒</div>
          <h3 style="margin:0 0 8px;">هذه البوابة مغلقة لحماية تسلسل تعلمك</h3>
          <p class="muted-text" style="max-width:520px;margin:0 auto 16px;">${esc(lockMsg)}</p>
          <button class="btn btn-neon" onclick="window.NAHN_APP.navigate('${fmtKey === 'vocab_master' ? 'vocab' : 'map'}')" type="button">انتقل للمرحلة المطلوبة ⚡</button>
        </div>
      `;
    } else if (fmtKey === 'vocab_master') {
      const best = p.masterVocabExam ? p.masterVocabExam.bestPct : 0;
      const passed = !!(p.masterVocabExam && p.masterVocabExam.passed);
      examsListHtml = `
        <div class="panel-card glass-panel" style="text-align:center;padding:30px;border-color:${passed ? 'rgba(16,185,129,0.5)' : 'rgba(168,85,247,0.5)'};">
          <div style="font-size:2.6rem;margin-bottom:6px;">${passed ? '🏆' : '⚡'}</div>
          <h3 style="margin:0 0 6px;">الامتحان المجمع الشامل (30 سؤالاً من الـ 180 كلمة)</h3>
          <p class="muted-text" style="margin-bottom:16px;">أعلى نسبة حققتها: <strong class="neon-text-cyan">${best}%</strong> &bull; بوابة العبور: <strong>80% فأعلى</strong></p>
          <button id="btn-launch-master-vocab" class="btn btn-neon" type="button">ابدأ الامتحان المجمع الآن 🚀</button>
        </div>
      `;
    } else if (fmtKey === 'finals') {
      const mocks = getExamsForFormat('finals');
      examsListHtml = `
        <div class="exam-grid">
          ${mocks.map((m) => {
            const rec = p.finalMocks && p.finalMocks[m.mockNumber];
            return `
              <article class="exam-card" style="border-color:${rec && rec.score >= 36 ? 'rgba(16,185,129,0.55)' : 'rgba(245,158,11,0.4)'};">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span class="phase-tag amber">فاينال شامل #${m.mockNumber}</span>
                  <span class="en-text" style="font-weight:700;color:var(--neon-cyan);">40 Marks &bull; 60 min</span>
                </div>
                <h3 style="margin:4px 0;font-size:1.05rem;">${esc(m.title)}</h3>
                <p class="muted-text" style="font-size:0.83rem;">${esc(m.subtitle)}</p>
                <div class="muted-text" style="font-size:0.82rem;">أعلى درجة لك: <strong class="neon-text-emerald">${rec ? `${rec.score} / 40 (${rec.pct}%)` : 'لم يُحل بعد'}</strong></div>
                <button class="btn btn-neon btn-sm full-w btn-start-final" data-mid="${esc(m.id)}" type="button">ابدأ المحاكاة الكاملة (60 دقيقة) 👑</button>
              </article>
            `;
          }).join('')}
        </div>
      `;
    } else {
      const list = getExamsForFormat(fmtKey);
      const passedArr = (p.formatExamsPassed && p.formatExamsPassed[fmtKey]) || [];
      examsListHtml = `
        <div class="exam-grid">
          ${list.map((ex) => {
            const isPassed = passedArr.includes(ex.index);
            return `
              <article class="exam-card" style="border-color:${isPassed ? 'rgba(16,185,129,0.5)' : 'var(--glass-border)'};">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span class="voice-tag">Exam #${ex.index} / 10</span>
                  <span class="node-status-pill ${isPassed ? 'pill-done' : 'pill-active'}">${isPassed ? 'مجتاز ✓' : `${ex.questions.length} أسئلة`}</span>
                </div>
                <h3 style="margin:4px 0;font-size:0.98rem;">${esc(ex.title)}</h3>
                <div class="muted-text" style="font-size:0.8rem;">الموضوع: ${esc(ex.topic)}</div>
                <button class="btn ${isPassed ? 'btn-emerald' : 'btn-neon'} btn-sm full-w btn-start-format-exam" data-exid="${esc(ex.id)}" type="button">
                  ${isPassed ? 'إعادة التدريب ⚡' : 'ابدأ الاختبار الآن 🎯'}
                </button>
              </article>
            `;
          }).join('')}
        </div>
      `;
    }

    container.innerHTML = `
      <div class="vocab-toolbar">${tabsHtml}</div>
      ${guideHtml}
      ${examsListHtml}
    `;

    // Bind format tab clicks
    container.querySelectorAll('.btn-fmt-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.playClick();
        eState.selectedFormat = btn.dataset.fmt;
        renderExamHub(container);
      });
    });

    document.getElementById('btn-format-voice-coach')?.addEventListener('click', () => {
      if (!guide) return;
      App.openLiveDock(true);
      setTimeout(() => {
        if (window.NAHN_LIVE && window.NAHN_LIVE.isConnected()) {
          window.NAHN_LIVE.sendText(guide.voiceIntroPrompt);
        } else {
          const inp = document.getElementById('live-text-input');
          if (inp) { inp.value = guide.voiceIntroPrompt; document.getElementById('live-text-form').dispatchEvent(new Event('submit')); }
        }
      }, 450);
    });

    document.getElementById('btn-format-ai-gen')?.addEventListener('click', async (e) => {
      const btn = e.target;
      if (!window.NAHN_AI) return;
      btn.disabled = true;
      btn.textContent = '✨ جارٍ توليد اختبار إضافي...';
      try {
        const created = await window.NAHN_AI.generateCustomExam({ type: fmtKey, topic: 'all', count: 8 });
        Storage.updateActiveProgress((prog) => { prog.customExams.unshift(created); });
        App.showToast('تم إنشاء اختبار AI إضافي جديد بنجاح!', 'success');
        startExam(Object.assign({ type: fmtKey, index: 11 + Math.floor(Math.random() * 90), maxMarks: created.questions.length }, created));
      } catch (err) {
        App.showToast(err.message || 'تأكد من مفتاح Gemini API في الإعدادات', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = '✨ ولّد اختباراً إضافياً (#11+) بالـ AI';
      }
    });

    document.getElementById('btn-launch-master-vocab')?.addEventListener('click', () => {
      Audio.playClick();
      startExam(buildMasterVocabExam());
    });

    container.querySelectorAll('.btn-start-format-exam').forEach((btn) => {
      btn.addEventListener('click', () => {
        const list = getExamsForFormat(fmtKey);
        const found = list.find((x) => x.id === btn.dataset.exid);
        if (!found) return;
        Audio.playClick();
        startExam(Object.assign({ type: fmtKey, maxMarks: found.questions.length }, found));
      });
    });

    container.querySelectorAll('.btn-start-final').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mocks = getExamsForFormat('finals');
        const found = mocks.find((x) => x.id === btn.dataset.mid);
        if (!found) return;
        Audio.playClick();
        startExam(Object.assign({ type: 'final_mock' }, found));
      });
    });
  };

  // ================= INTERACTIVE EXAM RUNNER =================
  function renderExamRunner(container) {
    const App = window.NAHN_APP;
    const Audio = window.NAHN_AUDIO;
    const esc = App.escapeHtml;
    const exam = eState.activeExam;
    if (!exam) return;

    App.setLiveContext(
      `أثناء حل: ${exam.title}`,
      `عدد الأسئلة ${(exam.questions || []).length}. ${eState.submitted ? 'تم التصحيح والمراجعة.' : 'الطالب يحل الآن — لا تكشف الإجابات قبل التسليم إلا كتلميح تعليمي.'}`
    );

    const questionsHtml = (exam.questions || [])
      .map((q, idx) => renderQuestionBlock(q, idx, esc))
      .join('');

    const headerRight = exam.durationMinutes
      ? `<div class="xp-badge" style="font-size:1rem;">⏱️ <strong id="exam-timer-val">${formatTimer(eState.secondsLeft)}</strong></div>`
      : `<span class="phase-tag">${exam.questions.length} أسئلة</span>`;

    const summaryBanner = eState.submitted && eState.results ? renderResultSummaryBanner(exam, eState.results, esc) : '';

    container.innerHTML = `
      <div class="exam-runner-card glass-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px;padding-bottom:14px;border-bottom:1px solid var(--glass-border);">
          <div>
            <button id="btn-back-to-hub" class="btn btn-sm btn-ghost" type="button" style="margin-bottom:8px;">→ العودة لقائمة الاختبارات</button>
            <h2 style="margin:0;font-size:1.25rem;">${esc(exam.title)}</h2>
            ${exam.subtitle ? `<p class="muted-text" style="margin-top:4px;">${esc(exam.subtitle)}</p>` : ''}
          </div>
          <div>${headerRight}</div>
        </div>

        ${summaryBanner}
        <div id="exam-questions-list">${questionsHtml}</div>

        <div style="margin-top:22px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          ${!eState.submitted
            ? `<button id="btn-submit-exam" class="btn btn-neon" style="min-width:260px;" type="button">تصحيح وتسليم الاختبار الآن ✅</button>`
            : `<button id="btn-retry-exam" class="btn btn-neon-outline" type="button">إعادة الاختبار 🔄</button>
               <button id="btn-after-map" class="btn btn-neon" type="button">العودة لخريطة الرحلة 🗺️</button>
               <button id="btn-after-excel" class="btn btn-emerald" type="button">تقرير الجاهزية Excel 📊</button>`}
        </div>
      </div>
    `;

    bindRunnerEvents(container, exam);
  }

  function renderQuestionBlock(q, idx, esc) {
    const resItem = eState.results ? eState.results.items[idx] : null;
    const ptsLabel = q.points ? `${q.points} pts` : '1 pt';
    let body = '';

    if (q.kind === 'mcq') {
      const sel = eState.answers[idx];
      body = `<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
        ${(q.options || []).map((opt, oi) => {
          let cls = 'option-btn';
          if (eState.submitted) {
            if (oi === q.answer) cls += ' correct';
            else if (sel === oi) cls += ' wrong';
          } else if (sel === oi) {
            cls += ' selected';
          }
          return `<button type="button" class="${cls} btn-opt-mcq" data-qidx="${idx}" data-oidx="${oi}" ${eState.submitted ? 'disabled' : ''}>
            <strong>${String.fromCharCode(65 + oi)})</strong> ${esc(opt)}
          </button>`;
        }).join('')}
      </div>`;
    } else if (q.kind === 'tf') {
      const sel = eState.answers[idx];
      body = `<div class="split-2" style="margin-top:10px;">
        ${[true, false].map((val) => {
          let cls = 'option-btn';
          if (eState.submitted) {
            if (val === q.answer) cls += ' correct';
            else if (sel === val) cls += ' wrong';
          } else if (sel === val) {
            cls += ' selected';
          }
          return `<button type="button" class="${cls} btn-opt-tf" style="text-align:center;" data-qidx="${idx}" data-val="${val}" ${eState.submitted ? 'disabled' : ''}>
            <strong>${val ? '✓ TRUE (صواب)' : '✗ FALSE (خطأ)'}</strong>
          </button>`;
        }).join('')}
      </div>`;
    } else if (q.kind === 'gap') {
      const val = eState.answers[idx] || '';
      body = `<div style="margin-top:10px;">
        <input type="text" class="inp-gap en-text" data-qidx="${idx}" value="${esc(val)}" placeholder="اكتب الكلمة الناقصة بالإنجليزية هنا..." ${eState.submitted ? 'disabled' : ''}
               style="width:100%;padding:11px 14px;border-radius:10px;border:1px solid var(--glass-border);background:rgba(5,10,24,0.85);color:var(--text-primary);font-size:0.96rem;" />
      </div>`;
    } else if (q.kind === 'ordering') {
      const currentOrder = eState.answers[idx] || q.items;
      body = `<div style="display:flex;flex-direction:column;gap:7px;margin-top:10px;">
        ${currentOrder.map((text, pos) => {
          const isRightPos = eState.submitted && q.items[pos] === text;
          const borderCol = eState.submitted ? (isRightPos ? 'rgba(16,185,129,0.6)' : 'rgba(244,63,94,0.6)') : 'var(--glass-border)';
          return `
            <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;background:rgba(5,10,24,0.75);border:1px solid ${borderCol};">
              <span class="node-step-num" style="flex-shrink:0;">${pos + 1}</span>
              <div class="en-text" style="flex:1;font-size:0.88rem;">${esc(text)}</div>
              ${!eState.submitted ? `
                <div style="display:flex;gap:4px;">
                  <button type="button" class="icon-btn btn-ord-move" style="width:30px;height:30px;" data-qidx="${idx}" data-pos="${pos}" data-dir="-1" ${pos === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="icon-btn btn-ord-move" style="width:30px;height:30px;" data-qidx="${idx}" data-pos="${pos}" data-dir="1" ${pos === currentOrder.length - 1 ? 'disabled' : ''}>↓</button>
                </div>` : ''}
            </div>
          `;
        }).join('')}
      </div>`;
    } else {
      // spot or open
      const val = eState.answers[idx] || '';
      body = `<div style="margin-top:10px;">
        ${q.wrongPart ? `<div class="form-error" style="margin-bottom:8px;"><strong>الخطأ المستهدف:</strong> <span class="en-text">${esc(q.wrongPart)}</span></div>` : ''}
        <textarea class="inp-textarea en-text" data-qidx="${idx}" rows="3" placeholder="اكتب إجابتك الرسمية بالإنجليزية هنا..." ${eState.submitted ? 'disabled' : ''}
                  style="width:100%;padding:11px 14px;border-radius:10px;border:1px solid var(--glass-border);background:rgba(5,10,24,0.85);color:var(--text-primary);font-size:0.93rem;">${esc(val)}</textarea>
      </div>`;
    }

    let reviewHtml = '';
    if (eState.submitted && resItem) {
      reviewHtml = `
        <div style="margin-top:12px;padding:12px 14px;border-radius:10px;background:${resItem.isCorrect ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)'};border:1px solid ${resItem.isCorrect ? 'rgba(16,185,129,0.4)' : 'rgba(244,63,94,0.4)'};">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
            <strong>${resItem.isCorrect ? '✅ إجابة صحيحة' : '❌ تحتاج مراجعة'} (${resItem.earned}/${resItem.max})</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${(q.kind === 'spot' || q.kind === 'open')
                ? `<button type="button" class="btn btn-sm btn-violet btn-ai-grade-one" data-qidx="${idx}">✨ تصحيح دقيق من Gemini</button>`
                : ''}
              ${!resItem.isCorrect
                ? `<button type="button" class="btn btn-sm btn-neon-outline btn-make-fc" data-qidx="${idx}">🔖 حوّلها لـ Flashcard</button>`
                : ''}
              <button type="button" class="btn btn-sm btn-ghost btn-discuss-q" data-qidx="${idx}">🎙️ ناقش Gemini</button>
            </div>
          </div>
          <div class="en-text" style="font-size:0.86rem;color:#a7f3d0;margin-bottom:4px;"><strong>Model Answer:</strong> ${esc(resItem.correctDisplay)}</div>
          <div style="font-size:0.84rem;color:#e2e8f0;">${esc(q.explanation || '')}</div>
          <div id="ai-grade-slot-${idx}" style="margin-top:8px;"></div>
        </div>
      `;
    }

    return `
      <div class="word-card" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span class="voice-tag">Q${idx + 1} &bull; ${esc(q.topic || q.kind.toUpperCase())}</span>
          <span class="muted-text en-text" style="font-size:0.78rem;">${ptsLabel}</span>
        </div>
        <div class="en-text" style="font-size:0.96rem;font-weight:600;">${esc(q.q)}</div>
        ${body}
        ${reviewHtml}
      </div>
    `;
  }

  function renderResultSummaryBanner(exam, res, esc) {
    const passed = res.passed;
    return `
      <div class="panel-card" style="margin-bottom:18px;border:1px solid ${passed ? 'rgba(16,185,129,0.55)' : 'rgba(245,158,11,0.55)'};background:${passed ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.1)'};">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;">
          <div>
            <h3 style="margin:0 0 4px;">${passed ? '🏆 مبروك يا بطل! اجتزت البوابة بنجاح!' : '⚡ قريب جداً! راجع أخطاءك وحاول مجدداً'}</h3>
            <p class="muted-text">${esc(res.statusMessage)}</p>
          </div>
          <div style="text-align:center;">
            <div class="kpi-value ${passed ? 'neon-text-emerald' : 'neon-text-cyan'}" style="margin:0;">${res.totalEarned} / ${res.totalMax}</div>
            <small class="en-text" style="color:var(--text-secondary);">${res.pct}%</small>
          </div>
        </div>
      </div>
    `;
  }

  function gradeCurrentExam() {
    clearExamTimer();
    const Storage = window.NAHN_STORAGE;
    const Audio = window.NAHN_AUDIO;
    const App = window.NAHN_APP;
    const exam = eState.activeExam;
    if (!exam) return;

    let totalEarned = 0;
    let totalMax = 0;
    const weakTopicsSet = new Set();
    const items = [];

    (exam.questions || []).forEach((q, idx) => {
      const max = Number(q.points || 1);
      totalMax += max;
      let earned = 0;
      let isCorrect = false;
      let userDisp = '';
      let correctDisp = '';

      if (q.kind === 'mcq') {
        const sel = eState.answers[idx];
        userDisp = sel !== undefined ? q.options[sel] : '(لم يتم الاختيار)';
        correctDisp = q.options[q.answer];
        isCorrect = sel === q.answer;
        earned = isCorrect ? max : 0;
      } else if (q.kind === 'tf') {
        const sel = eState.answers[idx];
        userDisp = sel === undefined ? '(لم يتم الاختيار)' : sel ? 'TRUE' : 'FALSE';
        correctDisp = q.answer ? 'TRUE' : 'FALSE';
        isCorrect = sel === q.answer;
        earned = isCorrect ? max : 0;
      } else if (q.kind === 'gap') {
        const raw = eState.answers[idx] || '';
        userDisp = raw || '(فارغ)';
        correctDisp = q.answer;
        const norm = normalizeText(raw);
        const acceptedList = (q.accepted || [q.answer]).map(normalizeText);
        isCorrect = acceptedList.includes(norm);
        earned = isCorrect ? max : 0;
      } else if (q.kind === 'ordering') {
        const userArr = eState.answers[idx] || [];
        let matches = 0;
        q.items.forEach((it, i) => { if (userArr[i] === it) matches++; });
        const ratio = matches / Math.max(1, q.items.length);
        earned = Math.round(max * ratio * 10) / 10;
        isCorrect = matches === q.items.length;
        userDisp = `${matches}/${q.items.length} في الترتيب الصحيح`;
        correctDisp = q.items.map((x, i) => `${i + 1}. ${x.slice(0, 42)}...`).join(' | ');
      } else {
        // spot or open — smart offline keyword + length rubric check (plus 1-click Gemini AI grading!)
        const raw = String(eState.answers[idx] || '').trim();
        userDisp = raw || '(فارغ)';
        correctDisp = q.modelAnswer || '';
        const norm = normalizeText(raw);
        const kws = (q.keywords || []).map(normalizeText).filter(Boolean);
        let hits = 0;
        kws.forEach((kw) => { if (norm.includes(kw)) hits++; });
        const ratio = raw.length < 4 ? 0 : kws.length > 0 ? Math.min(1, hits / Math.max(2, Math.ceil(kws.length * 0.45))) : (raw.length > 20 ? 0.8 : 0.4);
        earned = Math.round(max * ratio * 2) / 2;
        isCorrect = earned >= max * 0.65;
      }

      totalEarned = Math.round((totalEarned + earned) * 10) / 10;
      items.push({ isCorrect, earned, max, userDisplay: userDisp, correctDisplay: correctDisp });

      if (!isCorrect) {
        if (q.topic) weakTopicsSet.add(q.topic);
        Storage.addMistake({
          source: exam.title,
          topic: q.topic || exam.type,
          question: q.q,
          userAnswer: userDisp,
          correctAnswer: correctDisp,
          explanation: q.explanation || ''
        });
      }
    });

    const pct = Math.round((totalEarned / Math.max(1, totalMax)) * 100);
    const weakTopics = Array.from(weakTopicsSet);
    let passed = pct >= 70;
    let statusMessage = passed ? 'أداء رائع! أضيفت النقاط إلى رصيدك والليدربورد.' : 'راجع الإجابات الحمراء واضغط «ناقش Gemini» لتثبيتها.';

    if (exam.type === 'vocab_group') {
      const r = Storage.recordVocabGroupExam(exam.groupId, totalEarned, totalMax);
      passed = r.passed;
      statusMessage = passed
        ? `تجاوزت البوابة (> 45 نقطة) بنجاح! تم فتح المجموعة التالية وإضافة +120 XP.`
        : `تحتاج أعلى من 45 نقطة من 50 (أنت حققت ${totalEarned}). راجع أخطاءك وحاول مجدداً!`;
      if (passed) {
        App.showCelebration({ icon: '⚡', title: `بطل المجموعة ${exam.groupId}!`, desc: `حققت ${totalEarned}/50 وفتحت المرحلة التالية في خريطة النور!`, xp: 120 });
      }
    } else if (exam.type === 'vocab_master') {
      const r = Storage.recordMasterVocabExam(totalEarned, totalMax);
      passed = r.passed;
      statusMessage = passed
        ? 'مبروك! تجاوزت نسبة 80% وفتحت ساحة أشكال الامتحان الستة بالكامل (+250 XP)!'
        : `حققت ${pct}% — المطلوب 80% فأعلى لفتح أشكال الامتحان الستة.`;
      if (passed) {
        App.showCelebration({ icon: '🔥', title: 'سيد الـ 180 كلمة!', desc: `حققت ${pct}% وفتحت ساحة الـ 60 اختباراً للأشكال الستة!`, xp: 250 });
      }
    } else if (exam.type === 'final_mock') {
      Storage.recordFinalMock(exam.mockNumber || 1, totalEarned, totalMax, weakTopics);
      passed = totalEarned >= 32;
      statusMessage = totalEarned >= 38
        ? 'مستوى 40/40 حقيقي! أنت جاهز تماماً لدخول اللجنة وإبهارهم!'
        : 'تم حفظ درجتك في الليدربورد وتحديث تقرير الجاهزية التشخيصي.';
      if (totalEarned >= 32) {
        App.showCelebration({ icon: '👑', title: `نتيجة الفاينال: ${totalEarned} / 40!`, desc: 'تم تسجيل إنجازك في الليدربورد وتحديث تقرير الجاهزية.', xp: Math.round(totalEarned * 5) });
      }
    } else if (['mcq', 'gap', 'tf', 'ordering', 'spot', 'open'].includes(exam.type)) {
      const r = Storage.recordFormatExam(exam.type, exam.index || 1, totalEarned, totalMax, weakTopics);
      passed = r.passed;
      if (passed) Audio.playVictory();
    } else {
      Storage.addXP(Math.round(pct * 0.8));
    }

    if (!passed) Audio.playWrong();
    eState.submitted = true;
    eState.results = { totalEarned, totalMax, pct, passed, statusMessage, items };
    App.updateHeaderAndTelemetry();

    const container = document.getElementById('view-exams');
    if (container) renderExamRunner(container);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function bindRunnerEvents(container, exam) {
    const Audio = window.NAHN_AUDIO;
    const App = window.NAHN_APP;
    const Storage = window.NAHN_STORAGE;

    document.getElementById('btn-back-to-hub')?.addEventListener('click', () => {
      clearExamTimer();
      eState.activeExam = null;
      window.NAHN_UI.renderExamHub(container);
    });

    container.querySelectorAll('.btn-opt-mcq').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.playClick();
        const qi = Number(btn.dataset.qidx);
        eState.answers[qi] = Number(btn.dataset.oidx);
        renderExamRunner(container);
      });
    });

    container.querySelectorAll('.btn-opt-tf').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.playClick();
        const qi = Number(btn.dataset.qidx);
        eState.answers[qi] = btn.dataset.val === 'true';
        renderExamRunner(container);
      });
    });

    container.querySelectorAll('.inp-gap').forEach((inp) => {
      inp.addEventListener('input', () => {
        eState.answers[Number(inp.dataset.qidx)] = inp.value;
      });
    });

    container.querySelectorAll('.inp-textarea').forEach((ta) => {
      ta.addEventListener('input', () => {
        eState.answers[Number(ta.dataset.qidx)] = ta.value;
      });
    });

    container.querySelectorAll('.btn-ord-move').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.playClick();
        const qi = Number(btn.dataset.qidx);
        const pos = Number(btn.dataset.pos);
        const dir = Number(btn.dataset.dir);
        const arr = (eState.answers[qi] || exam.questions[qi].items).slice();
        const target = pos + dir;
        if (target < 0 || target >= arr.length) return;
        [arr[pos], arr[target]] = [arr[target], arr[pos]];
        eState.answers[qi] = arr;
        renderExamRunner(container);
      });
    });

    document.getElementById('btn-submit-exam')?.addEventListener('click', gradeCurrentExam);
    document.getElementById('btn-retry-exam')?.addEventListener('click', () => startExam(exam));
    document.getElementById('btn-after-map')?.addEventListener('click', () => {
      eState.activeExam = null;
      App.navigate('map');
    });
    document.getElementById('btn-after-excel')?.addEventListener('click', () => App.exportReadinessExcel());

    // Post-exam review actions: Flashcard + Discuss Live + Gemini Rubric Grading
    container.querySelectorAll('.btn-make-fc').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qi = Number(btn.dataset.qidx);
        const q = exam.questions[qi];
        const resItem = eState.results.items[qi];
        Storage.updateActiveProgress((p) => {
          if (!p.customFlashcards.some((c) => c.front === q.q)) {
            p.customFlashcards.unshift({
              id: 'fc_' + Date.now(),
              front: q.q,
              back: resItem.correctDisplay,
              note: q.explanation || '',
              topic: q.topic || exam.title
            });
          }
        });
        btn.textContent = 'تم التحويل لـ Flashcard ✓';
        btn.disabled = true;
        App.showToast('أُضيف السؤال إلى «بطاقات أخطائي» في استوديو الكلمات!', 'success');
      });
    });

    container.querySelectorAll('.btn-discuss-q').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qi = Number(btn.dataset.qidx);
        const q = exam.questions[qi];
        const resItem = eState.results.items[qi];
        App.askLiveAbout(q.q, resItem.userDisplay, resItem.correctDisplay);
      });
    });

    container.querySelectorAll('.btn-ai-grade-one').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const qi = Number(btn.dataset.qidx);
        const q = exam.questions[qi];
        const userAns = String(eState.answers[qi] || '').trim();
        const slot = document.getElementById(`ai-grade-slot-${qi}`);
        if (!window.NAHN_AI) return;
        btn.disabled = true;
        slot.innerHTML = '<div class="muted-text">✨ Gemini يصحّح إجابتك بالـ Rubric الرسمي...</div>';
        try {
          const g = await window.NAHN_AI.gradeAnswer({
            type: q.kind,
            question: q.q,
            rubric: q.rubric,
            modelAnswer: q.modelAnswer,
            userAnswer: userAns || '(Empty)'
          });
          const esc = App.escapeHtml;
          slot.innerHTML = `
            <div style="padding:10px 12px;border-radius:8px;background:rgba(168,85,247,0.12);border:1px solid rgba(168,85,247,0.4);">
              <strong style="color:#d8b4fe;">تقييم Gemini الرسمي: ${esc(g.score)} / ${esc(g.maxScore)}</strong>
              <p style="margin:6px 0;font-size:0.84rem;">${esc(g.feedbackAr)}</p>
              <div class="en-text" style="font-size:0.84rem;color:#6ee7b7;"><strong>Polished Version:</strong> ${esc(g.improvedAnswer)}</div>
              <div style="font-size:0.78rem;color:var(--neon-amber);margin-top:4px;">💡 ${esc(g.keyTip)}</div>
            </div>
          `;
        } catch (err) {
          slot.innerHTML = `<div class="form-error">${App.escapeHtml(err.message)}</div>`;
        } finally {
          btn.disabled = false;
        }
      });
    });
  }
})(window, document);
