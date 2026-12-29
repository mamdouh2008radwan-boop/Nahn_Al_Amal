(function (window, document) {
  'use strict';

  const Storage = window.NAHN_STORAGE;
  const Audio = window.NAHN_AUDIO;

  const JOURNEY_STAGES = [
    { id: 1, band: 'vocab', key: 'vocab_1', num: '01', title: 'المجموعة 1: الإيميلات الرسمية وCRAFT', sub: '30 كلمة ومصطلحاً من Unit 2.5', gate: 'اجتياز اختبار المجموعة (> 45 نقطة)', targetView: 'vocab', group: 1 },
    { id: 2, band: 'vocab', key: 'vocab_2', num: '02', title: 'المجموعة 2: السيرة الذاتية والـ ATS', sub: '30 كلمة هندسية وتقنية للتوظيف', gate: 'اجتياز اختبار المجموعة (> 45 نقطة)', targetView: 'vocab', group: 2 },
    { id: 3, band: 'vocab', key: 'vocab_3', num: '03', title: 'المجموعة 3: أفعال الإنجاز وخطاب التغطية', sub: '30 فعل إنجاز ومصطلح Cover Letter', gate: 'اجتياز اختبار المجموعة (> 45 نقطة)', targetView: 'vocab', group: 3 },
    { id: 4, band: 'vocab', key: 'vocab_4', num: '04', title: 'المجموعة 4: لينكدإن ومقابلات العمل', sub: '30 مصطلحاً لـ LinkedIn وSTAR', gate: 'اجتياز اختبار المجموعة (> 45 نقطة)', targetView: 'vocab', group: 4 },
    { id: 5, band: 'vocab', key: 'vocab_5', num: '05', title: 'المجموعة 5: التقييمات والأفعال المركبة', sub: '30 تعبيراً لـ Feedback وPhrasal Verbs', gate: 'اجتياز اختبار المجموعة (> 45 نقطة)', targetView: 'vocab', group: 5 },
    { id: 6, band: 'vocab', key: 'vocab_6', num: '06', title: 'المجموعة 6: استراتيجية الأعمال والبيانات', sub: '30 مصطلحاً من PESTLE وFairphone والرسوم', gate: 'اجتياز اختبار المجموعة (> 45 نقطة)', targetView: 'vocab', group: 6 },
    { id: 7, band: 'master', key: 'vocab_master', num: '07', title: 'بوابة النخبة: مراجعة AI والامتحان المجمع', sub: 'امتحان شامل على الـ 180 كلمة كاملة', gate: 'اجتياز بنسبة ≥ 80% لفتح ساحة الفاينال', targetView: 'exams', format: 'vocab_master' },
    { id: 8, band: 'formats', key: 'fmt_mcq', num: '08', title: 'الشكل 1: الاختيار من متعدد (MCQ)', sub: 'شرح ذكي + 10 اختبارات + توليد AI إضافي', gate: 'تغطية الإيميلات والـ CV ولينكدإن والمقابلات', targetView: 'exams', format: 'mcq' },
    { id: 9, band: 'formats', key: 'fmt_gap', num: '09', title: 'الشكل 2: إكمال الفراغات (Missing Info)', sub: 'شرح ذكي + 10 اختبارات (حرف أول / اشتقاقات)', gate: 'Word Forms + Modals + Collocations', targetView: 'exams', format: 'gap' },
    { id: 10, band: 'formats', key: 'fmt_tf', num: '10', title: 'الشكل 3: الصواب والخطأ (True / False)', sub: 'شرح ذكي + 10 اختبارات لكسر الفخاخ', gate: 'فخاخ شيت المراجعة وقواعد ATS', targetView: 'exams', format: 'tf' },
    { id: 11, band: 'formats', key: 'fmt_ordering', num: '11', title: 'الشكل 4: الترتيب المنطقي (Ordering)', sub: 'شرح ذكي + 10 اختبارات تفاعلية', gate: 'ترتيب الـ CV العكسي وترتيب الإيميل الـ 7', targetView: 'exams', format: 'ordering' },
    { id: 12, band: 'formats', key: 'fmt_spot', num: '12', title: 'الشكل 5: تصويب الأخطاء (Spot the Error)', sub: 'شرح ذكي + 10 اختبارات + تصحيح AI', gate: 'تحويل المسودات الكاجوال للغة رسمية', targetView: 'exams', format: 'spot' },
    { id: 13, band: 'formats', key: 'fmt_open', num: '13', title: 'الشكل 6: الأسئلة المفتوحة (Open-Ended)', sub: 'شرح ذكي + 10 اختبارات + تقييم Rubric', gate: 'كتابة Bullets بأرقام وإجابات STAR', targetView: 'exams', format: 'open' },
    { id: 14, band: 'finals', key: 'finals', num: '14', title: 'القمة: 3 امتحانات فاينال شاملة (40/40)', sub: 'محاكاة كاملة بـ 60 دقيقة + تقرير Excel', gate: 'الهدف النهائي: 40/40 بإذن الله', targetView: 'exams', format: 'finals' }
  ];

  const state = {
    currentView: 'map',
    selectedVocabGroup: 1,
    selectedExamFormat: 'mcq',
    pendingAuthUserId: null,
    pendingAuthMode: 'login', // 'login' | 'setup'
    selectedColor: '#00f0ff',
    liveContext: { label: 'خريطة الرحلة', details: '' }
  };

  function $(id) { return document.getElementById(id); }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ================= TOASTS & CELEBRATION =================
  function showToast(message, type = 'info') {
    const stack = $('toast-stack');
    if (!stack) return;
    const item = document.createElement('div');
    item.className = `toast-item toast-${type}`;
    item.textContent = message;
    stack.appendChild(item);
    setTimeout(() => {
      item.style.opacity = '0';
      item.style.transform = 'translateX(-18px)';
      item.style.transition = 'all 0.25s ease';
      setTimeout(() => item.remove(), 260);
    }, 3400);
  }

  function showCelebration({ icon = '🏆', title, desc, xp = 100 }) {
    $('celeb-icon').textContent = icon;
    $('celeb-title').textContent = title || 'إنجاز رائع!';
    $('celeb-desc').textContent = desc || 'خطوة جديدة نحو 40/40';
    $('celeb-xp').textContent = `+${xp} XP`;
    $('celebration-overlay').classList.remove('hidden');
    Audio.playVictory();
  }

  // ================= PARTICLE NEON CANVAS =================
  function initParticles() {
    const canvas = $('bg-particles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const pts = Array.from({ length: 42 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      r: Math.random() * 1.8 + 0.7,
      c: Math.random() > 0.45 ? 'rgba(0,240,255,0.55)' : 'rgba(168,85,247,0.45)'
    }));

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c;
        ctx.fill();

        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const d = dx * dx + dy * dy;
          if (d < 15000) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(0, 240, 255, ${(1 - d / 15000) * 0.12})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  // ================= AUTH SCREEN & PROFILE MANAGEMENT =================
  function renderProfilesGrid() {
    const grid = $('profiles-grid');
    if (!grid) return;
    const users = Storage.getUsersList();
    grid.innerHTML = users
      .map((u) => {
        const st = Storage.getJourneyStats(u);
        const lockLabel = u.passwordHash ? 'محمي بكلمة سر' : 'أنشئ كلمة سر الآن';
        return `
          <div class="profile-card ${u.isPrimary ? 'primary-card' : ''}" data-user-id="${escapeHtml(u.id)}" style="--accent:${escapeHtml(u.avatarColor || '#00f0ff')}">
            ${u.isPrimary ? '<span class="profile-badge-top">الحساب الأساسي</span>' : ''}
            <div class="profile-avatar-lg">${escapeHtml(u.avatarInitials || 'U')}</div>
            <div class="profile-name">${escapeHtml(u.name)}</div>
            <div class="profile-meta">${u.progress?.xp || 0} XP &bull; المرحلة ${st.currentStage}/14</div>
            <div class="profile-meta" style="margin-top:4px;color:var(--neon-cyan);font-size:0.72rem;">${lockLabel}</div>
          </div>
        `;
      })
      .join('');

    grid.querySelectorAll('.profile-card').forEach((card) => {
      card.addEventListener('click', () => {
        Audio.playClick();
        openPasswordModal(card.dataset.userId);
      });
    });
  }

  function openPasswordModal(userId) {
    const user = Storage.getUser(userId);
    if (!user) return;
    state.pendingAuthUserId = userId;
    state.pendingAuthMode = user.passwordHash ? 'login' : 'setup';

    $('pwd-avatar').textContent = user.avatarInitials || 'U';
    $('pwd-avatar').style.background = user.avatarColor || '#00f0ff';
    $('pwd-username').textContent = user.name;
    $('pwd-input').value = '';
    $('pwd-confirm-input').value = '';
    $('pwd-error').classList.add('hidden');

    if (state.pendingAuthMode === 'setup') {
      $('pwd-modal-title').textContent = 'تأمين رحلتك بكلمة سر';
      $('pwd-hint').textContent = 'أنشئ كلمة سر خاصة بك حتى لا يكمل أحد رحلتك بالخطأ';
      $('pwd-label').textContent = 'اختر كلمة السر الجديدة';
      $('pwd-confirm-group').classList.remove('hidden');
      $('pwd-submit-btn').textContent = 'حفظ كلمة السر ودخول الرحلة';
    } else {
      $('pwd-modal-title').textContent = 'تسجيل الدخول للرحلة';
      $('pwd-hint').textContent = `أهلاً بعودتك! المرحلة الحالية: ${Storage.getJourneyStats(user).currentStage}/14`;
      $('pwd-label').textContent = 'أدخل كلمة السر';
      $('pwd-confirm-group').classList.add('hidden');
      $('pwd-submit-btn').textContent = 'دخول الرحلة';
    }

    $('modal-password').classList.remove('hidden');
    setTimeout(() => $('pwd-input').focus(), 60);
  }

  function enterApp(userId) {
    Storage.setActiveUser(userId);
    const user = Storage.getActiveUser();
    if (!user) return;

    $('auth-screen').classList.add('hidden');
    $('app-shell').classList.remove('hidden');

    Audio.setSfxEnabled(user.progress.settings.sfxEnabled !== false);
    Audio.setMusicVolume(user.progress.settings.musicVolume ?? 25);

    updateHeaderAndTelemetry();
    navigate('map');

    if (!user.progress.settings.geminiApiKey) {
      showToast('أضف مفتاح Gemini API من الإعدادات لتفعيل الصوت اللايف والتصحيح الذكي', 'warn');
    } else {
      showToast(`أهلاً يا ${user.name}! هدفنا 40/40 بإذن الله`, 'success');
    }
  }

  function logoutToProfiles() {
    if (window.NAHN_LIVE && window.NAHN_LIVE.isConnected && window.NAHN_LIVE.isConnected()) {
      window.NAHN_LIVE.disconnect();
    }
    Storage.setActiveUser(null);
    $('app-shell').classList.add('hidden');
    $('auth-screen').classList.remove('hidden');
    renderProfilesGrid();
  }

  // ================= HEADER & TELEMETRY =================
  function updateHeaderAndTelemetry() {
    const user = Storage.getActiveUser();
    if (!user) return;
    const st = Storage.getJourneyStats(user);
    const cfg = user.progress.settings || {};

    $('header-xp').textContent = user.progress.xp || 0;
    $('header-avatar').textContent = user.avatarInitials || 'U';
    $('header-avatar').style.background = user.avatarColor || '#00f0ff';
    $('header-username').textContent = user.name;

    $('global-progress-fill').style.width = `${st.overallPct}%`;
    $('global-progress-pct').textContent = `${st.overallPct}%`;
    $('stat-words').textContent = `${st.wordsMastered} / 180`;
    $('stat-exams').textContent = `${st.totalExamsPassed} / 70`;
    $('stat-best-final').textContent = `${st.bestFinal} / 40`;

    const hasKey = !!(cfg.geminiApiKey && cfg.geminiApiKey.trim().length > 10);
    $('api-dot').className = `status-dot ${hasKey ? 'online' : 'offline'}`;
    $('api-status-text').textContent = hasKey ? 'Gemini جاهز' : 'أضف Gemini API';
    $('live-voice-badge').textContent = cfg.voice || 'Aoede';

    $('btn-toggle-sfx').classList.toggle('active', Audio.isSfxEnabled());
    $('sfx-icon').textContent = Audio.isSfxEnabled() ? '🔊' : '🔇';
    $('btn-toggle-music').classList.toggle('active', Audio.isMusicPlaying());
  }

  // ================= VIEW ROUTING =================
  function navigate(viewName, opts = {}) {
    state.currentView = viewName;
    if (opts.group) state.selectedVocabGroup = opts.group;
    if (opts.format) state.selectedExamFormat = opts.format;

    document.querySelectorAll('.nav-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });

    if (viewName === 'map') renderMapView();
    else if (viewName === 'vocab') renderVocabView();
    else if (viewName === 'exams') renderExamsView();
    else if (viewName === 'custom-exam') renderCustomExamView();
    else if (viewName === 'leaderboard') renderLeaderboardView();
    else if (viewName === 'analytics') renderAnalyticsView();

    updateHeaderAndTelemetry();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setLiveContext(label, details) {
    state.liveContext = { label: label || 'خريطة الرحلة', details: details || '' };
    const el = $('live-context-label');
    if (el) el.textContent = `السياق الحالي: ${state.liveContext.label}`;
    if (window.NAHN_LIVE && typeof window.NAHN_LIVE.updateContext === 'function') {
      window.NAHN_LIVE.updateContext(state.liveContext);
    }
  }

  // ================= VIEW 1: NEON JOURNEY MAP =================
  function renderMapView() {
    const container = $('view-map');
    if (window.NAHN_UI && typeof window.NAHN_UI.renderMap === 'function') {
      window.NAHN_UI.renderMap(container, { stages: JOURNEY_STAGES });
      return;
    }

    const user = Storage.getActiveUser();
    const st = Storage.getJourneyStats(user);
    setLiveContext('خريطة رحلة نحن الأمل', `المستخدم ${user.name} في المرحلة ${st.currentStage} من 14.`);

    const bands = [
      { id: 'vocab', title: 'المرحلة الأولى: خزينة الـ 180 كلمة والأفعال المركبة (6 مجموعات × 30 كلمة)', tag: 'بوابة كل مجموعة: > 45 نقطة', tagClass: '' },
      { id: 'master', title: 'المرحلة الثانية: المراجعة الشاملة مع Gemini والامتحان المجمع', tag: 'بوابة العبور: ≥ 80%', tagClass: 'violet' },
      { id: 'formats', title: 'المرحلة الثالثة: إتقان أشكال الامتحان الستة (60 اختباراً تفاعلياً)', tag: 'شرح AI + 10 اختبارات لكل شكل', tagClass: 'emerald' },
      { id: 'finals', title: 'المرحلة الرابعة: قمة النور — 3 امتحانات فاينال شاملة (40/40)', tag: 'محاكاة حقيقية + تقرير Excel', tagClass: 'amber' }
    ];

    const htmlBands = bands
      .map((b) => {
        const nodes = JOURNEY_STAGES.filter((s) => s.band === b.id)
          .map((s) => {
            const isDone = s.id < st.currentStage || (s.id === 14 && st.finalsCompleted >= 3);
            const isCurrent = s.id === st.currentStage;
            const isLocked = s.id > st.currentStage;
            const cls = isDone ? 'node-done' : isCurrent ? 'node-current' : 'node-locked';
            const pill = isDone
              ? '<span class="node-status-pill pill-done">مكتملة ✓</span>'
              : isCurrent
              ? '<span class="node-status-pill pill-active">مرحلتك الآن ⚡</span>'
              : '<span class="node-status-pill pill-locked">مغلقة 🔒</span>';

            return `
              <article class="map-node ${cls}" data-stage-id="${s.id}">
                <div>
                  <div class="node-top">
                    <span class="node-step-num">${s.num}</span>
                    ${pill}
                  </div>
                  <h3 class="node-title" style="margin-top:10px;">${escapeHtml(s.title)}</h3>
                  <p class="node-sub">${escapeHtml(s.sub)}</p>
                </div>
                <div>
                  <div class="node-gate">🎯 ${escapeHtml(s.gate)}</div>
                  <div style="margin-top:10px;">
                    <button class="btn ${isCurrent ? 'btn-neon' : isDone ? 'btn-emerald' : 'btn-ghost'} btn-sm full-w btn-enter-stage"
                            data-stage-id="${s.id}" ${isLocked ? 'disabled' : ''}>
                      ${isLocked ? 'أنهِ المرحلة السابقة أولاً' : isDone ? 'مراجعة المرحلة' : 'ابدأ المرحلة الآن'}
                    </button>
                  </div>
                </div>
              </article>
            `;
          })
          .join('');

        return `
          <div class="phase-band glass-panel">
            <div class="phase-band-head">
              <h2 style="margin:0;font-size:1.12rem;">${escapeHtml(b.title)}</h2>
              <span class="phase-tag ${b.tagClass}">${escapeHtml(b.tag)}</span>
            </div>
            <div class="nodes-grid">${nodes}</div>
          </div>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="section-hero glass-panel">
        <div>
          <div class="brand-pill" style="margin-bottom:6px;">رحلة الـ 48 ساعة — من الظلام إلى النور</div>
          <h1>مرحباً يا <span class="neon-text-cyan">${escapeHtml(user.name)}</span> — أنت في المرحلة ${st.currentStage} من 14</h1>
          <p>كل خطوة تنير مسارك بالنيون وتضيف نقاطك لليدربورد حتى تقفل الفاينال 40/40 بإذن الله.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button id="btn-hero-continue" class="btn btn-neon" type="button">واصل من مرحلتك الحالية ⚡</button>
          <button id="btn-hero-live" class="btn btn-neon-outline" type="button">ابدأ جلسة صوتية مع Gemini 🎙️</button>
        </div>
      </div>
      <div class="journey-path-wrapper">${htmlBands}</div>
    `;

    container.querySelectorAll('.btn-enter-stage').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = JOURNEY_STAGES.find((x) => x.id === Number(btn.dataset.stageId));
        if (!s) return;
        Audio.playClick();
        navigate(s.targetView, { group: s.group, format: s.format });
      });
    });

    $('btn-hero-continue')?.addEventListener('click', () => {
      const s = JOURNEY_STAGES.find((x) => x.id === st.currentStage) || JOURNEY_STAGES[0];
      navigate(s.targetView, { group: s.group, format: s.format });
    });
    $('btn-hero-live')?.addEventListener('click', () => openLiveDock(true));
  }

  // ================= VIEW 2 & 3 DELEGATION (PHASE 2 & 3 PLUGINS) =================
  function renderVocabView() {
    const container = $('view-vocab');
    if (window.NAHN_UI && typeof window.NAHN_UI.renderVocab === 'function') {
      window.NAHN_UI.renderVocab(container, { group: state.selectedVocabGroup });
      return;
    }
    setLiveContext('استوديو الكلمات (180 كلمة)', 'بانتظار دمج ملفات المرحلة 2 و3.');
    container.innerHTML = `
      <div class="section-hero glass-panel">
        <div>
          <h1>استوديو الـ 180 كلمة والـ Flashcards ثلاثية الأبعاد</h1>
          <p>هيكل الاستوديو جاهز — قم بفك ضغط ملف المرحلة الثانية والثالثة في نفس المجلد لتظهر الـ 6 مجموعات (30 كلمة لكل مجموعة) وبطاقات 3D واختبارات البوابات تلقائياً.</p>
        </div>
        <button class="btn btn-neon-outline" onclick="window.NAHN_APP.navigate('map')">العودة لخريطة الرحلة</button>
      </div>
    `;
  }

  function renderExamsView() {
    const container = $('view-exams');
    if (window.NAHN_UI && typeof window.NAHN_UI.renderExamHub === 'function') {
      window.NAHN_UI.renderExamHub(container, { format: state.selectedExamFormat });
      return;
    }
    setLiveContext('ساحة الاختبارات (60 اختباراً + 3 فاينال)', 'بانتظار دمج ملفات المرحلة 3.');
    container.innerHTML = `
      <div class="section-hero glass-panel">
        <div>
          <h1>ساحة الاختبارات التفاعلية (60 اختباراً + 3 امتحانات فاينال 40/40)</h1>
          <p>المحرك جاهز لاستقبال بنوك الأسئلة في المرحلة الثالثة (10 اختبارات لكل شكل من الأشكال الستة + 3 امتحانات فاينال شاملة).</p>
        </div>
        <button class="btn btn-neon-outline" onclick="window.NAHN_APP.navigate('map')">العودة لخريطة الرحلة</button>
      </div>
    `;
  }

  // ================= VIEW 4: ADAPTIVE CUSTOM EXAM BUILDER =================
  function renderCustomExamView() {
    const container = $('view-custom-exam');
    if (window.NAHN_UI && typeof window.NAHN_UI.renderCustomExamBuilder === 'function') {
      window.NAHN_UI.renderCustomExamBuilder(container);
      return;
    }
    const user = Storage.getActiveUser();
    setLiveContext('منشئ الاختبارات الذكي (Adaptive AI)', 'إنشاء اختبار مخصص حسب الدرس أو من ملاحظات المستخدم.');
    container.innerHTML = `
      <div class="section-hero glass-panel">
        <div>
          <h1>ابتكر اختبارك المخصص بالذكاء الاصطناعي (Adaptive Exam Builder)</h1>
          <p>اختر نوع الامتحان والدرس المستهدف — أو الصق أي ملاحظات أو أسئلة جديدة لتوليد اختبار تفاعلي فوري يُحفظ في رحلتك.</p>
        </div>
      </div>
      <div class="builder-grid">
        <form id="custom-exam-form" class="panel-card glass-panel">
          <div class="form-group">
            <label for="ce-type">شكل الامتحان المطلوب</label>
            <select id="ce-type">
              <option value="mcq">Multiple Choice (MCQ)</option>
              <option value="gap">Complete Missing Info (فراغات وحرف أول واشتقاقات)</option>
              <option value="tf">True / False (فخاخ المنهج)</option>
              <option value="ordering">Ordering (ترتيب CV وإيميلات)</option>
              <option value="spot">Spot the Error (تصويب الأخطاء الرسمية)</option>
              <option value="open">Open-Ended (أسئلة مفتوحة وBullets)</option>
              <option value="mixed">امتحان شامل مختلط (Mixed Final Style)</option>
            </select>
          </div>
          <div class="form-group">
            <label for="ce-topic">الدرس المستهدف</label>
            <select id="ce-topic">
              <option value="all">كل دروس الفاينال الخمسة + الكلمات</option>
              <option value="emails">Formal &amp; Semi-Formal Emails (Unit 2.5)</option>
              <option value="cv">CV Writing &amp; ATS Rules</option>
              <option value="cover_letter">Cover Letter Writing</option>
              <option value="linkedin">LinkedIn Profile Setup</option>
              <option value="interviews">Job Interviews &amp; STAR + Feedback</option>
              <option value="custom_notes">من النص أو الأسئلة التي سألصقها بالأسفل</option>
            </select>
          </div>
          <div class="form-group">
            <label for="ce-count">عدد الأسئلة</label>
            <select id="ce-count">
              <option value="5">5 أسئلة سريعة</option>
              <option value="10" selected>10 أسئلة (معياري)</option>
              <option value="15">15 سؤالاً مكثفاً</option>
            </select>
          </div>
          <div class="form-group">
            <label for="ce-notes">ملاحظاتك أو أسئلتك الخاصة (اختياري — لأي منهج إنجليزي مستقبلي)</label>
            <textarea id="ce-notes" rows="4" placeholder="الصق هنا أي قطعة أو كلمات أو أسئلة تريد تحويلها لاختبار تفاعلي..."></textarea>
          </div>
          <button type="submit" class="btn btn-neon full-w">توليد الاختبار الآن بواسطة Gemini ✨</button>
        </form>

        <div class="panel-card glass-panel">
          <h3 style="margin-top:0;color:var(--neon-cyan);">اختباراتك المخصصة المحفوظة (${(user.progress.customExams || []).length})</h3>
          <div id="saved-custom-exams-list">
            ${(user.progress.customExams || []).length === 0
              ? '<p class="muted-text">لم تقم بإنشاء اختبارات مخصصة بعد. استخدم النموذج لإنشاء أول اختبار مخصص لك.</p>'
              : (user.progress.customExams || []).map((ex, i) => `
                <div class="word-card" style="margin-bottom:10px;">
                  <strong>${escapeHtml(ex.title)}</strong>
                  <div class="muted-text">${escapeHtml(ex.type)} &bull; ${(ex.questions || []).length} أسئلة</div>
                </div>
              `).join('')}
          </div>
        </div>
      </div>
    `;

    $('custom-exam-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!window.NAHN_AI || typeof window.NAHN_AI.generateCustomExam !== 'function') {
        showToast('محرك التوليد الذكي سيتفعل فور إضافة ملف المرحلة الثانية (gemini_api.js)', 'warn');
        return;
      }
      const btn = e.target.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'جارٍ توليد الاختبار بذكاء Gemini...';
      try {
        const exam = await window.NAHN_AI.generateCustomExam({
          type: $('ce-type').value,
          topic: $('ce-topic').value,
          count: Number($('ce-count').value),
          notes: $('ce-notes').value
        });
        Storage.updateActiveProgress((p) => { p.customExams.unshift(exam); });
        showToast('تم إنشاء الاختبار بنجاح!', 'success');
        if (window.NAHN_UI && window.NAHN_UI.launchCustomExam) {
          window.NAHN_UI.launchCustomExam(exam);
        } else {
          renderCustomExamView();
        }
      } catch (err) {
        showToast(err.message || 'تأكد من إضافة مفتاح Gemini API في الإعدادات', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'توليد الاختبار الآن بواسطة Gemini ✨';
      }
    });
  }

  // ================= VIEW 5: ANIMATED NEON LEADERBOARD =================
  function renderLeaderboardView() {
    const container = $('view-leaderboard');
    const me = Storage.getActiveUser();
    const users = Storage.getUsersList().sort((a, b) => (b.progress?.xp || 0) - (a.progress?.xp || 0));
    setLiveContext('لوحة الشرف (الليدربورد)', `عدد المشاركين ${users.length}.`);

    const top3 = [users[1], users[0], users[2]];
    const ranks = [2, 1, 3];
    const crowns = ['🥈', '👑', '🥉'];

    const podiumHtml = top3
      .map((u, idx) => {
        if (!u) {
          return `<div class="podium-card rank-${ranks[idx]}" style="opacity:0.4;">
            <div class="podium-crown">${crowns[idx]}</div>
            <div class="muted-text">مقعد شاغر — أضف صديقاً</div>
          </div>`;
        }
        const st = Storage.getJourneyStats(u);
        return `
          <div class="podium-card rank-${ranks[idx]}">
            <div class="podium-crown">${crowns[idx]}</div>
            <div class="profile-avatar-lg" style="--accent:${escapeHtml(u.avatarColor || '#00f0ff')}">${escapeHtml(u.avatarInitials)}</div>
            <div class="profile-name">${escapeHtml(u.name)} ${u.id === me.id ? '<span class="neon-text-cyan">(أنت)</span>' : ''}</div>
            <div class="kpi-value neon-text-cyan" style="font-size:1.45rem;">${u.progress?.xp || 0} XP</div>
            <div class="profile-meta">المرحلة ${st.currentStage}/14 &bull; ${st.wordsMastered}/180 كلمة &bull; فاينال ${st.bestFinal}/40</div>
          </div>
        `;
      })
      .join('');

    const rowsHtml = users
      .map((u, i) => {
        const st = Storage.getJourneyStats(u);
        return `
          <tr class="${u.id === me.id ? 'is-me' : ''}">
            <td><strong>#${i + 1}</strong></td>
            <td>
              <div style="display:flex;align-items:center;gap:10px;">
                <span class="user-chip-avatar" style="background:${escapeHtml(u.avatarColor || '#00f0ff')}">${escapeHtml(u.avatarInitials)}</span>
                <strong>${escapeHtml(u.name)}</strong>
              </div>
            </td>
            <td class="en-text"><strong>${u.progress?.xp || 0} XP</strong></td>
            <td>المرحلة ${st.currentStage} / 14</td>
            <td class="en-text">${st.wordsMastered} / 180</td>
            <td class="en-text">${st.totalExamsPassed}</td>
            <td class="en-text neon-text-emerald"><strong>${st.bestFinal} / 40</strong></td>
            <td>${(u.progress?.badges || []).slice(0, 3).map((b) => `<span class="voice-tag" style="margin-left:4px;">${escapeHtml(b)}</span>`).join('')}</td>
          </tr>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="section-hero glass-panel">
        <div>
          <h1>لوحة الأبطال — نحن الأمل 🏆</h1>
          <p>تنافس شريف مع أصدقائك نحو 40/40 — كل كلمة محفوظة وكل اختبار مجتاز يرفع ترتيبك فوراً.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button id="btn-lb-sync" class="btn btn-neon" type="button">مزامنة GitHub JSON 🔄</button>
          <button id="btn-lb-add-friend" class="btn btn-neon-outline" type="button">+ إضافة صديق</button>
        </div>
      </div>

      <div class="podium-grid">${podiumHtml}</div>

      <div class="lb-table-wrap glass-panel">
        <table class="lb-table">
          <thead>
            <tr>
              <th>المركز</th>
              <th>البطل</th>
              <th>النقاط</th>
              <th>المرحلة</th>
              <th>الكلمات</th>
              <th>الاختبارات</th>
              <th>أعلى فاينال</th>
              <th>الأوسمة</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;

    $('btn-lb-sync')?.addEventListener('click', handleGitHubSync);
    $('btn-lb-add-friend')?.addEventListener('click', () => $('modal-add-user').classList.remove('hidden'));
  }

  // ================= VIEW 6: ANALYTICS & EXCEL REPORT =================
  function renderAnalyticsView() {
    const container = $('view-analytics');
    if (window.NAHN_UI && typeof window.NAHN_UI.renderAnalytics === 'function') {
      window.NAHN_UI.renderAnalytics(container);
      return;
    }
    const user = Storage.getActiveUser();
    const st = Storage.getJourneyStats(user);
    const mistakes = user.progress.mistakes || [];
    setLiveContext('تقرير الجاهزية التشخيصي', `نسبة الإنجاز ${st.overallPct}%، أخطاء مسجلة: ${mistakes.length}.`);

    const readiness = st.overallPct >= 85 && st.bestFinal >= 36
      ? 'جاهز تماماً لتقفيل 40/40 بإذن الله!'
      : st.overallPct >= 50
      ? 'في المسار الصحيح — ركّز على إغلاق نقاط الضعف والامتحانات الشاملة.'
      : 'ابدأ بحفظ المجموعات الستة وتجاوز بوابة الـ 45 نقطة لكل مجموعة.';

    container.innerHTML = `
      <div class="section-hero glass-panel">
        <div>
          <h1>تقرير الجاهزية التشخيصي — ${escapeHtml(user.name)} 📊</h1>
          <p>${escapeHtml(readiness)}</p>
        </div>
        <button id="btn-export-excel-basic" class="btn btn-emerald" type="button">تصدير التقرير كملف Excel (.xls) 📥</button>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="muted-text">التقدم العام</div><div class="kpi-value neon-text-cyan">${st.overallPct}%</div></div>
        <div class="kpi-card"><div class="muted-text">الكلمات المتقنة</div><div class="kpi-value neon-text-emerald">${st.wordsMastered}/180</div></div>
        <div class="kpi-card"><div class="muted-text">الأخطاء المسجلة للمراجعة</div><div class="kpi-value" style="color:var(--neon-amber);">${mistakes.length}</div></div>
        <div class="kpi-card"><div class="muted-text">أعلى درجة فاينال</div><div class="kpi-value neon-text-cyan">${st.bestFinal}/40</div></div>
      </div>

      <div class="panel-card glass-panel">
        <h3 style="margin-top:0;">بنك أخطائك للمراجعة الذكية</h3>
        ${mistakes.length === 0
          ? '<p class="muted-text">لا توجد أخطاء مسجلة حتى الآن. أي سؤال تخطئ فيه في الاختبارات سيظهر هنا مع زر لتحويله إلى Flashcard ومناقشته صوتياً مع Gemini.</p>'
          : mistakes.map((m) => `
            <div class="word-card" style="margin-bottom:10px;">
              <div class="en-text"><strong>${escapeHtml(m.question)}</strong></div>
              <div class="muted-text" style="margin:4px 0;">إجابتك: <span style="color:var(--neon-rose);">${escapeHtml(m.userAnswer)}</span> | الصح: <span style="color:var(--neon-emerald);">${escapeHtml(m.correctAnswer)}</span></div>
              <div style="display:flex;gap:8px;margin-top:8px;">
                <button class="btn btn-sm btn-neon-outline btn-ask-mistake" data-mid="${escapeHtml(m.id)}" type="button">ناقش Gemini صوتياً 🎙️</button>
              </div>
            </div>
          `).join('')}
      </div>
    `;

    $('btn-export-excel-basic')?.addEventListener('click', exportReadinessExcel);
    container.querySelectorAll('.btn-ask-mistake').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = mistakes.find((x) => x.id === btn.dataset.mid);
        if (m) askLiveAbout(m.question, m.userAnswer, m.correctAnswer);
      });
    });
  }

  function exportReadinessExcel() {
    const user = Storage.getActiveUser();
    if (!user) return;
    const st = Storage.getJourneyStats(user);
    const historyRows = (user.progress.examHistory || [])
      .map((h) => `<tr><td>${escapeHtml(h.title)}</td><td>${escapeHtml(h.type)}</td><td>${h.score}/${h.max}</td><td>${h.pct}%</td><td>${escapeHtml(h.date.slice(0, 10))}</td></tr>`)
      .join('');
    const mistakeRows = (user.progress.mistakes || [])
      .map((m) => `<tr><td>${escapeHtml(m.topic || '')}</td><td>${escapeHtml(m.question)}</td><td>${escapeHtml(m.userAnswer)}</td><td>${escapeHtml(m.correctAnswer)}</td><td>${escapeHtml(m.explanation || '')}</td></tr>`)
      .join('');

    const excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8" /></head>
      <body>
        <h2>Nahn Al-Amal Readiness Report — ${escapeHtml(user.name)}</h2>
        <table border="1">
          <tr><th>Metric</th><th>Value</th></tr>
          <tr><td>Total XP</td><td>${user.progress.xp}</td></tr>
          <tr><td>Overall Progress</td><td>${st.overallPct}%</td></tr>
          <tr><td>Words Mastered</td><td>${st.wordsMastered} / 180</td></tr>
          <tr><td>Best Final Score</td><td>${st.bestFinal} / 40</td></tr>
        </table>
        <h3>Exam History</h3>
        <table border="1">
          <tr><th>Exam</th><th>Type</th><th>Score</th><th>%</th><th>Date</th></tr>
          ${historyRows || '<tr><td colspan="5">No exams yet</td></tr>'}
        </table>
        <h3>Mistakes Bank</h3>
        <table border="1">
          <tr><th>Topic</th><th>Question</th><th>User Answer</th><th>Correct Answer</th><th>Explanation</th></tr>
          ${mistakeRows || '<tr><td colspan="5">Zero mistakes!</td></tr>'}
        </table>
      </body></html>
    `;
    const blob = new Blob(['\ufeff' + excelHtml], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Nahn_Al_Amal_Report_${user.id}_${new Date().toISOString().slice(0, 10)}.xls`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تحميل تقرير الجاهزية كملف Excel بنجاح!', 'success');
  }

  // ================= LIVE DOCK & AI BRIDGE =================
  function openLiveDock(autoStartVoice = false) {
    const dock = $('live-dock');
    dock.classList.remove('collapsed');
    $('live-expand-icon').textContent = '▼';
    if (autoStartVoice) toggleLiveVoiceCall();
  }

  function appendLiveMessage(role, text) {
    const box = $('live-transcript');
    if (!box) return;
    const div = document.createElement('div');
    div.className = `chat-msg ${role === 'user' ? 'msg-user' : 'msg-ai'}`;
    div.innerHTML = `<div class="msg-bubble">${escapeHtml(text)}</div>`;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  async function toggleLiveVoiceCall() {
    const user = Storage.getActiveUser();
    const apiKey = user?.progress?.settings?.geminiApiKey;
    if (!apiKey) {
      showToast('أضف مفتاح Gemini API أولاً من الإعدادات ⚙️', 'warn');
      openSettingsModal();
      return;
    }
    if (!window.NAHN_LIVE) {
      showToast('محرك Gemini Live الصوتي سيصل في المرحلة الثانية (gemini_live.js)', 'warn');
      return;
    }
    if (window.NAHN_LIVE.isConnected()) {
      window.NAHN_LIVE.disconnect();
    } else {
      $('live-dock').classList.remove('collapsed');
      $('live-expand-icon').textContent = '▼';
      await window.NAHN_LIVE.connect({
        apiKey,
        voice: user.progress.settings.voice || 'Aoede',
        model: user.progress.settings.liveModel,
        context: state.liveContext,
        userName: user.name
      });
    }
  }

  async function handleLiveTextSubmit(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    appendLiveMessage('user', clean);

    if (window.NAHN_LIVE && window.NAHN_LIVE.isConnected()) {
      window.NAHN_LIVE.sendText(clean);
      return;
    }
    if (window.NAHN_AI && typeof window.NAHN_AI.chatWithTutor === 'function') {
      try {
        const reply = await window.NAHN_AI.chatWithTutor(clean, state.liveContext);
        appendLiveMessage('ai', reply);
      } catch (err) {
        appendLiveMessage('ai', err.message || 'تأكد من صحة مفتاح Gemini API في الإعدادات.');
      }
    } else {
      appendLiveMessage('ai', 'تم استلام رسالتك — محرك Gemini الصوتي والنصي سيتفعل فور دمج ملف المرحلة الثانية.');
    }
  }

  function askLiveAbout(question, userAns, correctAns) {
    openLiveDock(false);
    const prompt = `سألت في الامتحان: "${question}". إجابتي كانت: "${userAns}"، والإجابة الصحيحة هي: "${correctAns}". اشرحلي الفرق ببساطة بالعربي والإنجليزي وإزاي ما أغلطش فيها تاني.`;
    setLiveContext('مناقشة خطأ امتحان', prompt);
    handleLiveTextSubmit(prompt);
  }

  // ================= SETTINGS & GITHUB SYNC =================
  function openSettingsModal() {
    const db = Storage.getDB();
    const user = Storage.getActiveUser();
    const s = user?.progress?.settings || {};
    const gh = db.githubSync || {};

    $('set-api-key').value = s.geminiApiKey || '';
    $('set-voice').value = s.voice || 'Aoede';
    $('set-live-model').value = (s.liveModel && !/2\.0|2\.5/.test(s.liveModel)) ? s.liveModel : 'gemini-3.8-flash-lite';
    $('set-text-model').value = (s.textModel && !['gemini-2.0-flash', 'gemini-2.5-flash'].includes(s.textModel)) ? s.textModel : 'gemini-3.5-flash-lite';
    $('set-music-vol').value = s.musicVolume ?? 25;

    $('set-gh-owner').value = gh.owner || '';
    $('set-gh-repo').value = gh.repo || '';
    $('set-gh-branch').value = gh.branch || 'main';
    $('set-gh-path').value = gh.path || 'data/leaderboard.json';
    $('set-gh-token').value = gh.token || '';

    $('modal-settings').classList.remove('hidden');
  }

  async function handleGitHubSync() {
    try {
      const pullRes = await Storage.pullFromGitHub();
      let msg = `تم تحديث الليدربورد (${pullRes.total || Storage.getUsersList().length} حساب)`;
      const pushRes = await Storage.pushToGitHub();
      if (pushRes.pushed) msg += ' + تم رفع نقاطك إلى GitHub ✓';
      showToast(msg, 'success');
      if (state.currentView === 'leaderboard') renderLeaderboardView();
      if (!$('auth-screen').classList.contains('hidden')) renderProfilesGrid();
      const pill = $('sync-status-pill');
      if (pill) pill.textContent = 'متزامن مع GitHub ✓';
    } catch (err) {
      showToast(err.message || 'تعذر المزامنة — يعمل التطبيق محلياً بكفاءة', 'warn');
    }
  }

  // ================= EVENT WIRING =================
  function bindEvents() {
    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.close;
        if (id) $(id).classList.add('hidden');
      });
    });

    // Password form
    $('pwd-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const pwd = $('pwd-input').value;
      const errBox = $('pwd-error');
      errBox.classList.add('hidden');
      try {
        if (state.pendingAuthMode === 'setup') {
          const confirmPwd = $('pwd-confirm-input').value;
          if (pwd !== confirmPwd) {
            errBox.textContent = 'كلمتا السر غير متطابقتين';
            errBox.classList.remove('hidden');
            return;
          }
          await Storage.setUserPassword(state.pendingAuthUserId, pwd);
          $('modal-password').classList.add('hidden');
          enterApp(state.pendingAuthUserId);
        } else {
          const ok = await Storage.verifyUserPassword(state.pendingAuthUserId, pwd);
          if (!ok) {
            Audio.playWrong();
            errBox.textContent = 'كلمة السر غير صحيحة — حاول مرة أخرى';
            errBox.classList.remove('hidden');
            return;
          }
          $('modal-password').classList.add('hidden');
          enterApp(state.pendingAuthUserId);
        }
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    });

    // Add User modal & form
    $('btn-open-add-user').addEventListener('click', () => {
      $('add-user-error').classList.add('hidden');
      $('new-user-name').value = '';
      $('new-user-pwd').value = '';
      $('modal-add-user').classList.remove('hidden');
    });

    $('avatar-color-picker').querySelectorAll('.color-swatch').forEach((sw) => {
      sw.addEventListener('click', () => {
        $('avatar-color-picker').querySelectorAll('.color-swatch').forEach((x) => x.classList.remove('selected'));
        sw.classList.add('selected');
        state.selectedColor = sw.dataset.color;
      });
    });

    $('add-user-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = $('add-user-error');
      errBox.classList.add('hidden');
      try {
        const created = await Storage.createUser({
          name: $('new-user-name').value,
          password: $('new-user-pwd').value,
          avatarColor: state.selectedColor
        });
        $('modal-add-user').classList.add('hidden');
        renderProfilesGrid();
        showToast(`تمت إضافة ${created.name} إلى شاشة الدخول والليدربورد!`, 'success');
        if ($('auth-screen').classList.contains('hidden')) {
          renderLeaderboardView();
        } else {
          enterApp(created.id);
        }
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    });

    $('btn-auth-sync').addEventListener('click', handleGitHubSync);

    // Top bar navigation
    $('main-nav').querySelectorAll('.nav-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.playClick();
        navigate(btn.dataset.view);
      });
    });
    $('btn-logo-home').addEventListener('click', () => navigate('map'));
    $('btn-user-chip').addEventListener('click', logoutToProfiles);
    $('btn-open-settings').addEventListener('click', openSettingsModal);
    $('api-status-badge').addEventListener('click', openSettingsModal);

    // Music & SFX toggles
    $('btn-toggle-music').addEventListener('click', () => {
      const playing = Audio.toggleMusic();
      $('btn-toggle-music').classList.toggle('active', playing);
      showToast(playing ? 'تم تشغيل موسيقى التركيز الهادئة (Alpha Waves)' : 'تم إيقاف موسيقى التركيز', 'info');
    });
    $('btn-toggle-sfx').addEventListener('click', () => {
      const next = !Audio.isSfxEnabled();
      Audio.setSfxEnabled(next);
      Storage.updateSettings({ sfxEnabled: next });
      updateHeaderAndTelemetry();
    });

    // Settings Form
    $('settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const vol = Number($('set-music-vol').value);
      Storage.updateSettings(
        {
          geminiApiKey: $('set-api-key').value.trim(),
          voice: $('set-voice').value,
          liveModel: $('set-live-model').value,
          textModel: $('set-text-model').value,
          musicVolume: vol
        },
        {
          owner: $('set-gh-owner').value.trim(),
          repo: $('set-gh-repo').value.trim(),
          branch: $('set-gh-branch').value.trim() || 'main',
          path: $('set-gh-path').value.trim() || 'data/leaderboard.json',
          token: $('set-gh-token').value.trim()
        }
      );
      Audio.setMusicVolume(vol);
      $('modal-settings').classList.add('hidden');
      updateHeaderAndTelemetry();
      showToast('تم حفظ الإعدادات بنجاح ✓', 'success');
    });

    $('btn-export-backup').addEventListener('click', () => Storage.exportBackupJSON());
    $('input-import-backup').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          Storage.importBackupJSON(reader.result);
          showToast('تم استيراد النسخة الاحتياطية بنجاح!', 'success');
          updateHeaderAndTelemetry();
          navigate(state.currentView);
        } catch (err) {
          showToast(err.message, 'error');
        }
      };
      reader.readAsText(file);
    });
    $('btn-sync-now').addEventListener('click', handleGitHubSync);

    // Celebration close
    $('btn-close-celeb').addEventListener('click', () => $('celebration-overlay').classList.add('hidden'));

    // Live Dock interactions
    $('live-dock-toggle').addEventListener('click', (e) => {
      if (e.target.closest('#btn-live-quick-call')) return;
      const dock = $('live-dock');
      const isCollapsed = dock.classList.toggle('collapsed');
      $('live-expand-icon').textContent = isCollapsed ? '▲' : '▼';
    });
    $('btn-live-quick-call').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleLiveVoiceCall();
    });
    $('live-text-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = $('live-text-input');
      const v = inp.value;
      inp.value = '';
      handleLiveTextSubmit(v);
    });
    document.querySelectorAll('.quick-chip').forEach((chip) => {
      chip.addEventListener('click', () => handleLiveTextSubmit(chip.dataset.prompt));
    });
  }

  // ================= BOOTSTRAP =================
  function init() {
    initParticles();
    bindEvents();
    renderProfilesGrid();

    const activeId = Storage.getActiveUserId();
    if (activeId && Storage.getUser(activeId)) {
      enterApp(activeId);
    }
  }

  // Expose unified public API for Phase 2 & Phase 3 modules
  window.NAHN_APP = {
    JOURNEY_STAGES,
    state,
    navigate,
    updateHeaderAndTelemetry,
    showToast,
    showCelebration,
    setLiveContext,
    openLiveDock,
    appendLiveMessage,
    askLiveAbout,
    openSettingsModal,
    exportReadinessExcel,
    escapeHtml
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
