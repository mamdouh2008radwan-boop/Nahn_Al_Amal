(function (window, document) {
  'use strict';

  window.NAHN_UI = window.NAHN_UI || {};

  const vState = {
    groupId: 1,
    mode: 'cards', // 'cards' | 'flashcard' | 'mistakes'
    fcIndex: 0,
    flipped: false,
    search: '',
    visualCache: {}
  };

  function isGroupUnlocked(user, groupId) {
    if (groupId <= 1) return true;
    const prev = user.progress.vocabGroupExams && user.progress.vocabGroupExams[groupId - 1];
    return !!(prev && prev.passed);
  }

  function buildVocabGroupExam(groupId) {
    const data = window.NAHN_VOCAB_DATA;
    const groupWords = data.getGroupWords(groupId);
    const allWords = data.words;
    // 25 questions x 2 points = 50 points total (Gate: strictly > 45 points -> 46, 48, or 50!)
    const shuffled = [...groupWords].sort(() => Math.random() - 0.5).slice(0, 25);

    const questions = shuffled.map((w, idx) => {
      const distractors = allWords
        .filter((x) => x.id !== w.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);

      const askByDef = idx % 2 === 0;
      if (askByDef) {
        const opts = [w, ...distractors].sort(() => Math.random() - 0.5);
        return {
          kind: 'mcq',
          points: 2,
          topic: `المجموعة ${groupId}`,
          q: `Which Business English term matches this definition? "${w.enDef}" (${w.arMeaning})`,
          options: opts.map((o) => o.word),
          answer: opts.findIndex((o) => o.id === w.id),
          explanation: `${w.word} = ${w.arMeaning}. Example: ${w.example}`
        };
      } else {
        const opts = [w, ...distractors].sort(() => Math.random() - 0.5);
        return {
          kind: 'mcq',
          points: 2,
          topic: `المجموعة ${groupId}`,
          q: `What is the accurate meaning of "${w.word}" (${w.pos})? [Cue: ${w.examCue}]`,
          options: opts.map((o) => `${o.enDef} — (${o.arMeaning})`),
          answer: opts.findIndex((o) => o.id === w.id),
          explanation: `${w.word} (${w.arMeaning}): ${w.example}`
        };
      }
    });

    return {
      id: `vocab_group_${groupId}`,
      type: 'vocab_group',
      groupId,
      title: `اختبار بوابة المجموعة ${groupId} (25 سؤالاً × درجتان = 50 نقطة)`,
      subtitle: 'يجب تحقيق أعلى من 45 نقطة (46 أو 48 أو 50) لفتح المجموعة التالية!',
      maxMarks: 50,
      gateNote: 'بوابة النجاح: > 45 نقطة',
      questions
    };
  }

  window.NAHN_UI.buildVocabGroupExam = buildVocabGroupExam;

  window.NAHN_UI.renderVocab = function renderVocab(container, opts) {
    const Storage = window.NAHN_STORAGE;
    const Audio = window.NAHN_AUDIO;
    const App = window.NAHN_APP;
    const Vocab = window.NAHN_VOCAB_DATA;
    const esc = App.escapeHtml;

    if (!Vocab) {
      container.innerHTML = '<div class="panel-card glass-panel">ملف البيانات vocab_data.js غير محمّل.</div>';
      return;
    }

    const user = Storage.getActiveUser();
    if (opts && opts.group) {
      const reqG = Number(opts.group);
      if (isGroupUnlocked(user, reqG)) {
        vState.groupId = reqG;
        vState.fcIndex = 0;
        vState.flipped = false;
      }
    }
    if (!isGroupUnlocked(user, vState.groupId)) vState.groupId = 1;

    const grp = Vocab.groups.find((g) => g.id === vState.groupId) || Vocab.groups[0];
    const words = Vocab.getGroupWords(vState.groupId);
    const masteredSet = new Set(user.progress.masteredWords || []);
    const masteredInGroup = words.filter((w) => masteredSet.has(w.id)).length;
    const groupExamRec = (user.progress.vocabGroupExams && user.progress.vocabGroupExams[vState.groupId]) || null;

    const filteredWords = vState.search.trim()
      ? words.filter((w) =>
          (w.word + ' ' + w.enDef + ' ' + w.arMeaning).toLowerCase().includes(vState.search.trim().toLowerCase())
        )
      : words;

    if (vState.fcIndex >= words.length) vState.fcIndex = 0;
    const currentCard = words[vState.fcIndex] || words[0];

    App.setLiveContext(
      `استوديو الكلمات — المجموعة ${vState.groupId}: ${currentCard ? currentCard.word : ''}`,
      `المجموعة: ${grp.titleAr} (${masteredInGroup}/30 كلمة محفوظة). الكلمة الحالية: ${currentCard.word} = ${currentCard.enDef} (${currentCard.arMeaning}). المثال: ${currentCard.example}. قائمة كلمات المجموعة: ${words.map((w) => w.word).join(', ')}.`
    );

    const groupTabsHtml = Vocab.groups
      .map((g) => {
        const unlocked = isGroupUnlocked(user, g.id);
        const passed = !!(user.progress.vocabGroupExams && user.progress.vocabGroupExams[g.id] && user.progress.vocabGroupExams[g.id].passed);
        const active = g.id === vState.groupId && vState.mode !== 'mistakes';
        return `
          <button class="btn btn-sm ${active ? 'btn-neon' : passed ? 'btn-emerald' : unlocked ? 'btn-neon-outline' : 'btn-ghost'} btn-vgroup"
                  data-gid="${g.id}" ${unlocked ? '' : 'disabled'} type="button">
            ${unlocked ? (passed ? '✓ ' : '') : '🔒 '}المجموعة ${g.id}
          </button>
        `;
      })
      .join('');

    let mainBodyHtml = '';

    // -------- MODE A: 3D FLIP FLASHCARD STUDIO --------
    if (vState.mode === 'flashcard' && currentCard) {
      const isMastered = masteredSet.has(currentCard.id);
      const vis = vState.visualCache[currentCard.id];
      mainBodyHtml = `
        <div class="flashcard-stage">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="phase-tag">بطاقة ${vState.fcIndex + 1} من ${words.length} &bull; ${esc(currentCard.level)} &bull; ${esc(currentCard.pos)}</span>
            <span class="muted-text">اضغط على البطاقة لقلبها (3D Flip)</span>
          </div>

          <div id="fc-3d-card" class="flashcard-3d ${vState.flipped ? 'flipped' : ''}">
            <div class="flashcard-face flashcard-front">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="voice-tag">${esc(currentCard.pos)} &middot; ${esc(currentCard.level)}</span>
                <span class="node-status-pill ${isMastered ? 'pill-done' : 'pill-active'}">${isMastered ? 'محفوظة ✓ (+10 XP)' : 'قيد الحفظ'}</span>
              </div>
              <div style="text-align:center;margin:20px 0;">
                <div class="en-text neon-text-cyan" style="font-size:2.1rem;font-weight:800;margin-bottom:10px;">${esc(currentCard.word)}</div>
                <div style="font-size:1.25rem;font-weight:700;color:#e2e8f0;margin-bottom:10px;">${esc(currentCard.arMeaning)}</div>
                <div class="mono-text" style="color:var(--neon-amber);font-size:0.84rem;">Exam Cue: ${esc(currentCard.examCue)}</div>
              </div>
              <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-sm btn-neon-outline btn-speak-word" data-text="${esc(currentCard.word)}" type="button">🔊 نطق الكلمة</button>
                <button class="btn btn-sm btn-violet btn-ask-word-live" type="button">🎙️ اشرحها يا Gemini</button>
                <button class="btn btn-sm btn-ghost btn-gen-visual" type="button">🎨 بطاقة بصرية AI</button>
              </div>
            </div>

            <div class="flashcard-face flashcard-back">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong class="en-text neon-text-emerald" style="font-size:1.15rem;">${esc(currentCard.word)}</strong>
                <span class="voice-tag">${esc(currentCard.arMeaning)}</span>
              </div>
              <div style="margin:10px 0;">
                <div class="muted-text" style="font-size:0.78rem;">المعنى الإنجليزي (Exam Definition):</div>
                <div class="en-text" style="font-size:1.02rem;font-weight:600;margin-bottom:12px;">${esc(currentCard.enDef)}</div>
                <div class="muted-text" style="font-size:0.78rem;">مثال من سياق الامتحان:</div>
                <div class="en-text" style="font-size:0.94rem;color:#cbd5e1;padding:9px 12px;border-radius:10px;background:rgba(0,0,0,0.3);margin-bottom:10px;">"${esc(currentCard.example)}"</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  ${(currentCard.collocations || []).map((c) => `<span class="stat-pill en-text">${esc(c)}</span>`).join('')}
                </div>
              </div>
              <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-sm btn-neon-outline btn-speak-word" data-text="${esc(currentCard.word + '. ' + currentCard.example)}" type="button">🔊 اسمع المثال</button>
                <button class="btn btn-sm ${isMastered ? 'btn-emerald' : 'btn-neon'} btn-toggle-master" data-wid="${currentCard.id}" type="button">
                  ${isMastered ? 'تم الحفظ ✓' : 'أتممت حفظها (+10 XP) ✓'}
                </button>
              </div>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;gap:10px;flex-wrap:wrap;">
            <button id="btn-fc-prev" class="btn btn-ghost" type="button">→ السابقة</button>
            <div style="display:flex;gap:8px;">
              <button id="btn-fc-flip" class="btn btn-neon-outline" type="button">اقلب البطاقة 🔄</button>
              <button class="btn ${isMastered ? 'btn-emerald' : 'btn-neon'} btn-toggle-master" data-wid="${currentCard.id}" type="button">
                ${isMastered ? 'محفوظة ✓' : 'احفظ +10 XP'}
              </button>
            </div>
            <button id="btn-fc-next" class="btn btn-ghost" type="button">التالية ←</button>
          </div>

          <div id="fc-visual-slot" style="margin-top:16px;">
            ${vis ? renderVisualCardHtml(vis, esc) : ''}
          </div>
        </div>
      `;
    }
    // -------- MODE B: CUSTOM MISTAKE FLASHCARDS --------
    else if (vState.mode === 'mistakes') {
      const mCards = user.progress.customFlashcards || [];
      mainBodyHtml = `
        <div class="panel-card glass-panel">
          <h3 style="margin-top:0;color:var(--neon-amber);">بطاقات أخطائي المحوّلة للـ Flashcards (${mCards.length})</h3>
          ${mCards.length === 0
            ? '<p class="muted-text">لا توجد بطاقات أخطاء بعد. عند حل أي اختبار، اضغط «حوّلها لـ Flashcard» بجانب أي سؤال أخطأت فيه لتظهر هنا فوراً.</p>'
            : `<div class="vocab-cards-grid">
                ${mCards.map((c) => `
                  <div class="word-card">
                    <div class="voice-tag" style="margin-bottom:8px;">${esc(c.topic || 'مراجعة خطأ')}</div>
                    <div class="en-text" style="font-weight:700;margin-bottom:8px;">${esc(c.front)}</div>
                    <div class="en-text neon-text-emerald" style="font-weight:700;margin-bottom:6px;">✓ ${esc(c.back)}</div>
                    <div class="muted-text" style="font-size:0.82rem;">${esc(c.note || '')}</div>
                  </div>
                `).join('')}
              </div>`}
        </div>
      `;
    }
    // -------- MODE C: NORMAL FULL CARDS GRID --------
    else {
      mainBodyHtml = `
        <div style="margin-bottom:14px;">
          <input id="vocab-search-input" type="text" value="${esc(vState.search)}" placeholder="ابحث عن كلمة بالإنجليزي أو العربي داخل المجموعة..."
                 style="width:100%;max-width:420px;padding:10px 14px;border-radius:10px;border:1px solid var(--glass-border);background:rgba(5,10,24,0.8);color:var(--text-primary);font-family:var(--font-ar);" />
        </div>
        <div class="vocab-cards-grid">
          ${filteredWords
            .map((w) => {
              const isMastered = masteredSet.has(w.id);
              return `
                <article class="word-card ${isMastered ? 'mastered' : ''}">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">
                    <div>
                      <div class="en-text neon-text-cyan" style="font-size:1.12rem;font-weight:800;">${esc(w.word)}</div>
                      <div style="font-size:0.95rem;font-weight:700;color:#e2e8f0;">${esc(w.arMeaning)}</div>
                    </div>
                    <span class="voice-tag">${esc(w.level)}</span>
                  </div>
                  <div class="en-text" style="font-size:0.85rem;color:#cbd5e1;margin-bottom:6px;">${esc(w.enDef)}</div>
                  <div class="en-text" style="font-size:0.8rem;color:var(--text-secondary);font-style:italic;margin-bottom:6px;">"${esc(w.example)}"</div>
                  <div class="mono-text" style="font-size:0.75rem;color:var(--neon-amber);margin-bottom:10px;">Cue: ${esc(w.examCue)}</div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:space-between;align-items:center;">
                    <div style="display:flex;gap:6px;">
                      <button class="btn btn-sm btn-ghost btn-speak-word" data-text="${esc(w.word)}" type="button" title="نطق">🔊</button>
                      <button class="btn btn-sm btn-ghost btn-open-fc-word" data-wid="${w.id}" type="button" title="فلاش كارد 3D">🃏 3D</button>
                      <button class="btn btn-sm btn-ghost btn-ask-card-live" data-wid="${w.id}" type="button" title="اسأل Gemini">🎙️</button>
                    </div>
                    <button class="btn btn-sm ${isMastered ? 'btn-emerald' : 'btn-neon-outline'} btn-toggle-master" data-wid="${w.id}" type="button">
                      ${isMastered ? 'محفوظة ✓' : 'حفظت +10 XP'}
                    </button>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;
    }

    container.innerHTML = `
      <div class="section-hero glass-panel">
        <div>
          <div class="brand-pill" style="margin-bottom:6px;">${esc(grp.titleEn)} &bull; ${masteredInGroup}/30 كلمة محفوظة</div>
          <h1>${esc(grp.titleAr)}</h1>
          <p>${esc(grp.descAr)} — أعلى نتيجة في اختبار المجموعة: <strong class="neon-text-cyan">${groupExamRec ? groupExamRec.bestScore : 0} / 50</strong> (المطلوب &gt; 45 نقطة لفتح المجموعة التالية).</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="btn-vocab-live-group" class="btn btn-violet" type="button">تدرّب صوتياً مع Gemini على المجموعة 🎙️</button>
          <button id="btn-start-group-exam" class="btn btn-neon" type="button">ابدأ اختبار المجموعة (بوابة &gt; 45) 🎯</button>
        </div>
      </div>

      <div class="vocab-toolbar">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${groupTabsHtml}
          <button id="btn-mode-mistakes" class="btn btn-sm ${vState.mode === 'mistakes' ? 'btn-neon' : 'btn-ghost'}" type="button">
            🔖 بطاقات أخطائي (${(user.progress.customFlashcards || []).length})
          </button>
        </div>
        <div style="display:flex;gap:6px;">
          <button id="btn-mode-cards" class="btn btn-sm ${vState.mode === 'cards' ? 'btn-neon' : 'btn-ghost'}" type="button">📋 العرض العادي (30 كلمة)</button>
          <button id="btn-mode-fc" class="btn btn-sm ${vState.mode === 'flashcard' ? 'btn-neon' : 'btn-ghost'}" type="button">🃏 وضع Flashcards 3D</button>
        </div>
      </div>

      ${mainBodyHtml}
    `;

    // Bind Group Switchers
    container.querySelectorAll('.btn-vgroup').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.playClick();
        vState.groupId = Number(btn.dataset.gid);
        vState.fcIndex = 0;
        vState.flipped = false;
        if (vState.mode === 'mistakes') vState.mode = 'cards';
        renderVocab(container);
      });
    });

    document.getElementById('btn-mode-cards')?.addEventListener('click', () => { vState.mode = 'cards'; renderVocab(container); });
    document.getElementById('btn-mode-fc')?.addEventListener('click', () => { vState.mode = 'flashcard'; vState.flipped = false; renderVocab(container); });
    document.getElementById('btn-mode-mistakes')?.addEventListener('click', () => { vState.mode = 'mistakes'; renderVocab(container); });

    document.getElementById('vocab-search-input')?.addEventListener('input', (e) => {
      vState.search = e.target.value;
      renderVocab(container);
      const inp = document.getElementById('vocab-search-input');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });

    // Speak buttons
    container.querySelectorAll('.btn-speak-word').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        Audio.speak(btn.dataset.text, 'en-GB', 0.94);
      });
    });

    // Master word toggle
    container.querySelectorAll('.btn-toggle-master').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const wid = Number(btn.dataset.wid);
        const { becameMastered } = Storage.toggleMasteredWord(wid);
        if (becameMastered) {
          Audio.playCorrect();
          App.showToast('أحسنت! +10 XP أُضيفت لرصيدك والليدربورد ⚡', 'success');
        }
        App.updateHeaderAndTelemetry();
        renderVocab(container);
      });
    });

    // Open specific card in 3D mode
    container.querySelectorAll('.btn-open-fc-word').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wid = Number(btn.dataset.wid);
        const idx = words.findIndex((w) => w.id === wid);
        vState.fcIndex = idx >= 0 ? idx : 0;
        vState.mode = 'flashcard';
        vState.flipped = false;
        renderVocab(container);
      });
    });

    // Ask Gemini about specific word from Grid
    container.querySelectorAll('.btn-ask-card-live').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = Vocab.getWordById(Number(btn.dataset.wid));
        if (!w) return;
        App.openLiveDock(false);
        const prompt = `اشرحلي كلمة "${w.word}" (${w.arMeaning}) بقصة ممتعة عربي وإنجليزي، وقولي إزاي بتيجي في الامتحان واختبرني فيها بجملة.`;
        App.setLiveContext(`كلمة: ${w.word}`, `${w.word} — ${w.enDef} (${w.arMeaning})`);
        const inp = document.getElementById('live-text-input');
        if (inp) { inp.value = prompt; document.getElementById('live-text-form').dispatchEvent(new Event('submit')); }
      });
    });

    // 3D Flashcard controls
    document.getElementById('fc-3d-card')?.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      Audio.playFlip();
      vState.flipped = !vState.flipped;
      document.getElementById('fc-3d-card').classList.toggle('flipped', vState.flipped);
    });
    document.getElementById('btn-fc-flip')?.addEventListener('click', () => {
      Audio.playFlip();
      vState.flipped = !vState.flipped;
      document.getElementById('fc-3d-card')?.classList.toggle('flipped', vState.flipped);
    });
    document.getElementById('btn-fc-prev')?.addEventListener('click', () => {
      Audio.playClick();
      vState.fcIndex = (vState.fcIndex - 1 + words.length) % words.length;
      vState.flipped = false;
      renderVocab(container);
    });
    document.getElementById('btn-fc-next')?.addEventListener('click', () => {
      Audio.playClick();
      vState.fcIndex = (vState.fcIndex + 1) % words.length;
      vState.flipped = false;
      renderVocab(container);
    });

    container.querySelector('.btn-ask-word-live')?.addEventListener('click', (e) => {
      e.stopPropagation();
      App.openLiveDock(false);
      const prompt = `يلا نذاكر كلمة "${currentCard.word}" (${currentCard.arMeaning}) سوا! احكيلي قصة قصيرة بيها عربي وإنجليزي وانطقها واختبرني في استخدامها.`;
      const inp = document.getElementById('live-text-input');
      if (inp) { inp.value = prompt; document.getElementById('live-text-form').dispatchEvent(new Event('submit')); }
    });

    container.querySelector('.btn-gen-visual')?.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (!window.NAHN_AI) return;
      const slot = document.getElementById('fc-visual-slot');
      slot.innerHTML = '<div class="panel-card glass-panel" style="text-align:center;">🎨 جارٍ توليد البطاقة البصرية وقصة التذكّر بواسطة Gemini...</div>';
      try {
        const res = await window.NAHN_AI.generateVisualCard(currentCard);
        vState.visualCache[currentCard.id] = res;
        slot.innerHTML = renderVisualCardHtml(res, esc);
      } catch (err) {
        slot.innerHTML = `<div class="form-error">${esc(err.message)}</div>`;
      }
    });

    // Live Group Tutor
    document.getElementById('btn-vocab-live-group')?.addEventListener('click', () => {
      App.openLiveDock(true);
      setTimeout(() => {
        const prompt = `يلا نذاكر المجموعة ${vState.groupId} (${grp.titleAr}) سوا! ابدأ معايا بأول 3 كلمات، احكيلي قصة بيهم واسمع نطقي واطمن إني فهمتهم.`;
        if (window.NAHN_LIVE && window.NAHN_LIVE.isConnected()) {
          window.NAHN_LIVE.sendText(prompt);
        } else {
          const inp = document.getElementById('live-text-input');
          if (inp) { inp.value = prompt; document.getElementById('live-text-form').dispatchEvent(new Event('submit')); }
        }
      }, 400);
    });

    // Launch Vocab Group Gate Exam (>45/50)
    document.getElementById('btn-start-group-exam')?.addEventListener('click', () => {
      Audio.playClick();
      const exam = buildVocabGroupExam(vState.groupId);
      if (window.NAHN_UI && window.NAHN_UI.startExam) {
        App.navigate('exams');
        window.NAHN_UI.startExam(exam);
      }
    });
  };

  function renderVisualCardHtml(vis, esc) {
    return `
      <div class="panel-card glass-panel" style="border-color:rgba(168,85,247,0.45);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="color:#d8b4fe;">🎨 بطاقة الذاكرة البصرية (AI Mnemonic)</strong>
          <span class="voice-tag">${esc(vis.pronunciationGuide || '')}</span>
        </div>
        <div style="background:#050814;border-radius:12px;padding:10px;text-align:center;margin-bottom:12px;overflow:hidden;">
          ${vis.svgScene || ''}
        </div>
        <p style="margin:0 0 8px;font-size:0.9rem;"><strong>قصة التذكّر:</strong> ${esc(vis.memoryStoryAr || '')}</p>
        <p style="margin:0;font-size:0.84rem;color:var(--neon-amber);"><strong>⚠️ تنبيه الامتحان:</strong> ${esc(vis.examTrapAlert || '')}</p>
      </div>
    `;
  }
})(window, document);
