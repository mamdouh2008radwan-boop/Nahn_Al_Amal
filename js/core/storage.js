(function (window) {
  'use strict';

  const DB_KEY = 'nahn_al_amal_db_v1';
  const SESSION_KEY = 'nahn_al_amal_active_user_v1';

  const DEFAULT_USER_PROGRESS = () => ({
    xp: 0,
    level: 1,
    streak: 1,
    badges: [],
    masteredWords: [],         // array of word IDs (1..180)
    vocabGroupExams: {},       // { groupId: { bestScore, maxScore, passed, attempts } }
    masterVocabExam: { bestPct: 0, passed: false, attempts: 0 },
    formatLessonsDone: {},     // { mcq: true, gap: true, ... }
    formatExamsPassed: {},     // { mcq: [1,2,...], tf: [...], ... }
    finalMocks: {},            // { 1: { score, max:40, date }, ... }
    mistakes: [],              // [{ id, source, question, userAnswer, correctAnswer, topic, explanation, addedAt, asFlashcard }]
    customFlashcards: [],      // user-promoted mistakes or custom words
    customExams: [],           // AI-generated custom exams saved per user
    examHistory: [],           // [{ title, type, score, max, pct, date, weakTopics }]
    settings: {
      geminiApiKey: '',
      voice: 'Puck',
      liveModel: 'gemini-3.8-live',
      textModel: 'gemini-3.6-flash',
      musicVolume: 25,
      sfxEnabled: true
    }
  });

  function createInitialDB() {
    return {
      version: 1,
      githubSync: {
        owner: '',
        repo: '',
        branch: 'main',
        path: 'data/leaderboard.json',
        token: '',
        lastSyncedAt: null
      },
      users: {
        mamdouh: {
          id: 'mamdouh',
          name: 'ممدوح',
          englishName: 'Mamdouh',
          isPrimary: true,
          avatarColor: '#00f0ff',
          avatarInitials: 'MR',
          passwordHash: null,
          createdAt: new Date().toISOString(),
          lastActive: new Date().toISOString(),
          progress: Object.assign(DEFAULT_USER_PROGRESS(), { badges: ['المؤسس'] })
        }
      }
    };
  }

  // SHA-256 with deterministic fallback if Web Crypto is unavailable on file://
  async function hashPassword(plainText) {
    const text = String(plainText || '');
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode('NAHN_AL_AMAL::' + text);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    // Lightweight FNV-1a 64-bit style fallback for offline file://
    let h1 = 0xdeadbeef ^ text.length;
    let h2 = 0x41c6ce57 ^ text.length;
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 'fb_' + (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }

  function computeInitials(name) {
    const clean = String(name || 'U').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return clean.slice(0, 2).toUpperCase();
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) {
        const fresh = createInitialDB();
        saveDB(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.users || !parsed.users.mamdouh) {
        const fresh = createInitialDB();
        saveDB(fresh);
        return fresh;
      }
      // Ensure schema completeness for every user
      Object.keys(parsed.users).forEach((uid) => {
        const u = parsed.users[uid];
        u.progress = Object.assign(DEFAULT_USER_PROGRESS(), u.progress || {});
        u.progress.settings = Object.assign(DEFAULT_USER_PROGRESS().settings, u.progress.settings || {});

        const validLive = [
          'gemini-3.8-live',
          'gemini-2.5-flash-native-audio-preview-12-2025',
          'gemini-2.5-flash-native-audio-preview-09-2025'
        ];
        if (!validLive.includes(u.progress.settings.liveModel)) {
          u.progress.settings.liveModel = 'gemini-3.8-live';
        }

        const validText = ['gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.8-flash'];
        if (!validText.includes(u.progress.settings.textModel)) {
          u.progress.settings.textModel = 'gemini-3.6-flash';
        }
      });
      if (!parsed.githubSync) parsed.githubSync = createInitialDB().githubSync;
      return parsed;
    } catch (e) {
      const fresh = createInitialDB();
      saveDB(fresh);
      return fresh;
    }
  }

  function saveDB(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (e) {
      console.warn('LocalStorage quota warning:', e);
    }
  }

  const Storage = {
    getDB: loadDB,
    saveDB,
    hashPassword,

    getUsersList() {
      const db = loadDB();
      return Object.values(db.users).sort((a, b) => {
        if (a.isPrimary) return -1;
        if (b.isPrimary) return 1;
        return (b.progress?.xp || 0) - (a.progress?.xp || 0);
      });
    },

    getUser(userId) {
      const db = loadDB();
      return db.users[userId] || null;
    },

    getActiveUserId() {
      return sessionStorage.getItem(SESSION_KEY) || null;
    },

    getActiveUser() {
      const id = this.getActiveUserId();
      return id ? this.getUser(id) : null;
    },

    setActiveUser(userId) {
      if (!userId) {
        sessionStorage.removeItem(SESSION_KEY);
        return;
      }
      sessionStorage.setItem(SESSION_KEY, userId);
      const db = loadDB();
      if (db.users[userId]) {
        db.users[userId].lastActive = new Date().toISOString();
        saveDB(db);
      }
    },

    async setUserPassword(userId, plainPassword) {
      const db = loadDB();
      if (!db.users[userId]) throw new Error('المستخدم غير موجود');
      db.users[userId].passwordHash = await hashPassword(plainPassword);
      db.users[userId].lastActive = new Date().toISOString();
      saveDB(db);
      return db.users[userId];
    },

    async verifyUserPassword(userId, plainPassword) {
      const user = this.getUser(userId);
      if (!user || !user.passwordHash) return false;
      const hashed = await hashPassword(plainPassword);
      return hashed === user.passwordHash;
    },

    async createUser({ name, password, avatarColor }) {
      const cleanName = String(name || '').trim();
      if (cleanName.length < 2) throw new Error('يرجى إدخال اسم لا يقل عن حرفين');
      if (String(password || '').length < 4) throw new Error('كلمة السر يجب ألا تقل عن 4 أحرف أو أرقام');

      const db = loadDB();
      const baseSlug = cleanName
        .toLowerCase()
        .replace(/[^a-z0-9\u0621-\u064a]+/g, '_')
        .replace(/^_|_$/g, '') || 'user';
      let id = baseSlug;
      let n = 2;
      while (db.users[id]) {
        id = `${baseSlug}_${n++}`;
      }

      const pwdHash = await hashPassword(password);
      db.users[id] = {
        id,
        name: cleanName,
        englishName: cleanName,
        isPrimary: false,
        avatarColor: avatarColor || '#a855f7',
        avatarInitials: computeInitials(cleanName),
        passwordHash: pwdHash,
        createdAt: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        progress: Object.assign(DEFAULT_USER_PROGRESS(), { badges: ['بداية الرحلة'] })
      };
      saveDB(db);
      return db.users[id];
    },

    updateActiveProgress(mutatorFn) {
      const id = this.getActiveUserId();
      if (!id) return null;
      const db = loadDB();
      const user = db.users[id];
      if (!user) return null;
      mutatorFn(user.progress, user);
      user.progress.level = Math.max(1, Math.floor((user.progress.xp || 0) / 250) + 1);
      user.lastActive = new Date().toISOString();
      saveDB(db);
      return user;
    },

    addXP(amount, reasonBadge) {
      return this.updateActiveProgress((p) => {
        p.xp = Math.max(0, (p.xp || 0) + Number(amount || 0));
        if (reasonBadge && !p.badges.includes(reasonBadge)) {
          p.badges.push(reasonBadge);
        }
      });
    },

toggleMasteredWord(wordId) {
      let becameMastered = false;
      const user = this.updateActiveProgress((p) => {
        const idx = p.masteredWords.indexOf(wordId);
        if (idx === -1) {
          p.masteredWords.push(wordId);
          p.xp = (p.xp || 0) + 10;
          becameMastered = true;
        } else {
          p.masteredWords.splice(idx, 1);
          p.xp = Math.max(0, (p.xp || 0) - 10);
        }
      });
      return { user, becameMastered };
    },

    recordVocabGroupExam(groupId, score, maxScore) {
      // Gate: strictly > 45 points (out of 50 / 60 depending on 2pts per Q)
      const passed = score > 45;
      const user = this.updateActiveProgress((p) => {
        const prev = p.vocabGroupExams[groupId] || { bestScore: 0, maxScore, passed: false, attempts: 0 };
        prev.attempts += 1;
        prev.maxScore = maxScore;
        if (score > prev.bestScore) prev.bestScore = score;
        if (passed) {
          if (!prev.passed) p.xp += 120;
          prev.passed = true;
          const b = `بطل المجموعة ${groupId}`;
          if (!p.badges.includes(b)) p.badges.push(b);
        }
        p.vocabGroupExams[groupId] = prev;
        p.examHistory.unshift({
          title: `اختبار كلمات المجموعة ${groupId}`,
          type: 'vocab_group',
          score,
          max: maxScore,
          pct: Math.round((score / Math.max(1, maxScore)) * 100),
          date: new Date().toISOString()
        });
      });
      return { user, passed };
    },

    recordMasterVocabExam(score, maxScore) {
      const pct = Math.round((score / Math.max(1, maxScore)) * 100);
      const passed = pct >= 80;
      const user = this.updateActiveProgress((p) => {
        p.masterVocabExam.attempts += 1;
        if (pct > p.masterVocabExam.bestPct) p.masterVocabExam.bestPct = pct;
        if (passed && !p.masterVocabExam.passed) {
          p.masterVocabExam.passed = true;
          p.xp += 250;
          if (!p.badges.includes('سيد الـ 180 كلمة')) p.badges.push('سيد الـ 180 كلمة');
        }
        p.examHistory.unshift({
          title: 'الامتحان المجمع الشامل للكلمات (180 كلمة)',
          type: 'vocab_master',
          score,
          max: maxScore,
          pct,
          date: new Date().toISOString()
        });
      });
      return { user, passed, pct };
    },

    recordFormatExam(formatKey, examIndex, score, maxScore, weakTopics) {
      const pct = Math.round((score / Math.max(1, maxScore)) * 100);
      const passed = pct >= 70;
      const user = this.updateActiveProgress((p) => {
        if (!p.formatExamsPassed[formatKey]) p.formatExamsPassed[formatKey] = [];
        if (passed && !p.formatExamsPassed[formatKey].includes(examIndex)) {
          p.formatExamsPassed[formatKey].push(examIndex);
          p.xp += 60;
        }
        p.examHistory.unshift({
          title: `${formatKey.toUpperCase()} — Exam #${examIndex}`,
          type: formatKey,
          score,
          max: maxScore,
          pct,
          weakTopics: weakTopics || [],
          date: new Date().toISOString()
        });
      });
      return { user, passed, pct };
    },

    recordFinalMock(mockId, score, maxScore, weakTopics) {
      const pct = Math.round((score / Math.max(1, maxScore)) * 100);
      const user = this.updateActiveProgress((p) => {
        const prev = p.finalMocks[mockId];
        if (!prev || score > prev.score) {
          p.finalMocks[mockId] = { score, max: maxScore, pct, date: new Date().toISOString() };
        }
        p.xp += Math.round(score * 5);
        if (score >= 38 && !p.badges.includes('أسطورة 40/40')) {
          p.badges.push('أسطورة 40/40');
        }
        p.examHistory.unshift({
          title: `Final Mock Exam #${mockId}`,
          type: 'final_mock',
          score,
          max: maxScore,
          pct,
          weakTopics: weakTopics || [],
          date: new Date().toISOString()
        });
      });
      return { user, pct };
    },

    addMistake(entry) {
      return this.updateActiveProgress((p) => {
        const id = entry.id || ('m_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6));
        const exists = p.mistakes.some((m) => m.question === entry.question);
        if (!exists) {
          p.mistakes.unshift(Object.assign({ id, addedAt: new Date().toISOString(), asFlashcard: false }, entry));
        }
      });
    },

    promoteMistakeToFlashcard(mistakeId) {
      return this.updateActiveProgress((p) => {
        const m = p.mistakes.find((x) => x.id === mistakeId);
        if (m) {
          m.asFlashcard = true;
          if (!p.customFlashcards.some((c) => c.front === m.question)) {
            p.customFlashcards.unshift({
              id: 'fc_' + Date.now(),
              front: m.question,
              back: m.correctAnswer,
              note: m.explanation || '',
              topic: m.topic || 'مراجعة الأخطاء'
            });
          }
        }
      });
    },

    updateSettings(newSettings, githubSyncConfig) {
      const db = loadDB();
      const id = this.getActiveUserId();
      if (id && db.users[id]) {
        db.users[id].progress.settings = Object.assign(db.users[id].progress.settings, newSettings || {});
      }
      if (githubSyncConfig) {
        db.githubSync = Object.assign(db.githubSync, githubSyncConfig);
      }
      saveDB(db);
      return db;
    },

    getJourneyStats(user) {
      const p = (user && user.progress) || DEFAULT_USER_PROGRESS();
      const rs = (user && user.remoteStats) || null;
      const localWords = (p.masteredWords || []).length;
      const wordsMastered = Math.max(localWords, rs ? (rs.wordsMastered || 0) : 0);

      const vocabGroupsPassed = Object.values(p.vocabGroupExams || {}).filter((g) => g.passed).length;
      const formatExamsPassedCount = Object.values(p.formatExamsPassed || {}).reduce(
        (acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0),
        0
      );
      const finalsCompleted = Object.keys(p.finalMocks || {}).length;
      const localBestFinal = Object.values(p.finalMocks || {}).reduce((m, item) => Math.max(m, item.score || 0), 0);
      const bestFinal = Math.max(localBestFinal, rs ? (rs.bestFinal || 0) : 0);

      // Total milestone gates: 6 vocab groups + 1 master vocab + 60 format exams + 3 finals = 70
      const localExamsPassed = vocabGroupsPassed + (p.masterVocabExam?.passed ? 1 : 0) + formatExamsPassedCount + finalsCompleted;
      const totalExamsPassed = Math.max(localExamsPassed, rs ? (rs.examsPassed || 0) : 0);
      const totalMilestones = 180 + 70;
      const completedUnits = Math.min(180, wordsMastered) + Math.min(70, totalExamsPassed);
      const overallPct = Math.min(100, Math.round((completedUnits / totalMilestones) * 100));

      // Highest unlocked stage (1..14)
      let currentStage = 1;
      for (let g = 1; g <= 6; g++) {
        if (p.vocabGroupExams?.[g]?.passed) currentStage = g + 1;
        else break;
      }
      if (currentStage === 7 && p.masterVocabExam?.passed) currentStage = 8;
      const formatOrder = ['mcq', 'gap', 'tf', 'ordering', 'spot', 'open'];
      if (currentStage >= 8) {
        for (let i = 0; i < formatOrder.length; i++) {
          const passedArr = p.formatExamsPassed?.[formatOrder[i]] || [];
          if (passedArr.length >= 1) currentStage = 9 + i;
          else break;
        }
      }
      if (rs && (rs.stage || 1) > currentStage) currentStage = rs.stage;

      return {
        wordsMastered,
        vocabGroupsPassed,
        formatExamsPassedCount,
        finalsCompleted,
        totalExamsPassed,
        bestFinal,
        overallPct,
        currentStage
      };
    },

    // Build safe public snapshot for GitHub JSON leaderboard (NEVER exports API keys!)
    buildLeaderboardSnapshot() {
      const db = loadDB();
      const users = Object.values(db.users).map((u) => {
        const st = this.getJourneyStats(u);
        return {
          id: u.id,
          name: u.name,
          englishName: u.englishName || u.name,
          isPrimary: !!u.isPrimary,
          avatarColor: u.avatarColor || '#00f0ff',
          avatarInitials: u.avatarInitials || computeInitials(u.name),
          passwordHash: u.passwordHash || null,
          xp: u.progress?.xp || 0,
          level: u.progress?.level || 1,
          stage: st.currentStage,
          wordsMastered: st.wordsMastered,
          examsPassed: st.totalExamsPassed,
          bestFinal: st.bestFinal,
          badges: u.progress?.badges || [],
          lastActive: u.lastActive || new Date().toISOString()
        };
      });
      return {
        platform: 'Nahn Al-Amal',
        target: '40/40',
        updatedAt: new Date().toISOString(),
        users
      };
    },

    // Pull leaderboard from GitHub API (zero cache when token set) or raw/local JSON
    async pullFromGitHub() {
      const db = loadDB();
      const cfg = db.githubSync || {};
      const activeId = this.getActiveUserId();
      const branch = cfg.branch || 'main';
      const path = cfg.path || 'data/leaderboard.json';

      let remote = null;
      if (cfg.owner && cfg.repo && cfg.token) {
        try {
          const apiUrl = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}?ref=${encodeURIComponent(branch)}&t=${Date.now()}`;
          const apiRes = await fetch(apiUrl, {
            cache: 'no-store',
            headers: {
              Authorization: `Bearer ${cfg.token}`,
              Accept: 'application/vnd.github+json'
            }
          });
          if (apiRes.ok) {
            const meta = await apiRes.json();
            if (meta && meta.content) {
              const cleanB64 = String(meta.content).replace(/\s+/g, '');
              remote = JSON.parse(decodeURIComponent(escape(atob(cleanB64))));
            }
          }
        } catch (_) {}
      }

      if (!remote) {
        let url = 'data/leaderboard.json';
        if (cfg.owner && cfg.repo) {
          url = `https://raw.githubusercontent.com/${cfg.owner}/${cfg.repo}/${branch}/${path}?t=${Date.now()}`;
        }
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error('تعذر قراءة ملف الليدربورد من GitHub');
        remote = await res.json();
      }

      if (!remote || !Array.isArray(remote.users)) return { merged: 0 };

      let merged = 0;
      remote.users.forEach((ru) => {
        if (!ru.id) return;
        const local = db.users[ru.id];
        const rStats = {
          stage: ru.stage || 1,
          wordsMastered: ru.wordsMastered || 0,
          examsPassed: ru.examsPassed || 0,
          bestFinal: ru.bestFinal || 0
        };
        if (!local) {
          db.users[ru.id] = {
            id: ru.id,
            name: ru.name,
            englishName: ru.englishName || ru.name,
            isPrimary: !!ru.isPrimary,
            avatarColor: ru.avatarColor || '#a855f7',
            avatarInitials: ru.avatarInitials || computeInitials(ru.name),
            passwordHash: ru.passwordHash || null,
            createdAt: ru.lastActive || new Date().toISOString(),
            lastActive: ru.lastActive || new Date().toISOString(),
            remoteStats: rStats,
            progress: Object.assign(DEFAULT_USER_PROGRESS(), {
              xp: ru.xp || 0,
              level: ru.level || 1,
              badges: ru.badges || []
            })
          };
          merged++;
        } else if (ru.id !== activeId || (ru.xp || 0) > (local.progress?.xp || 0)) {
          if ((ru.xp || 0) >= (local.progress?.xp || 0)) {
            local.progress.xp = ru.xp || 0;
            local.progress.level = ru.level || local.progress.level;
            local.remoteStats = rStats;
          }
          local.progress.badges = Array.from(new Set([...(local.progress.badges || []), ...(ru.badges || [])]));
          merged++;
        }
      });
      db.githubSync.lastSyncedAt = new Date().toISOString();
      saveDB(db);
      return { merged, total: Object.keys(db.users).length };
    },

    // Push updated leaderboard JSON directly to GitHub repo via free GitHub REST API (if PAT set)
    async pushToGitHub() {
      const db = loadDB();
      const cfg = db.githubSync || {};
      if (!cfg.owner || !cfg.repo || !cfg.token) {
        return { pushed: false, reason: 'missing_config' };
      }
      // Pull & merge first so neither user overwrites the other's score
      try { await this.pullFromGitHub(); } catch (_) {}

      const branch = cfg.branch || 'main';
      const path = cfg.path || 'data/leaderboard.json';
      const apiUrl = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}`;

      let sha = undefined;
      try {
        const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}&t=${Date.now()}`, {
          cache: 'no-store',
          headers: { Authorization: `Bearer ${cfg.token}`, Accept: 'application/vnd.github+json' }
        });
        if (getRes.ok) {
          const meta = await getRes.json();
          sha = meta.sha;
        }
      } catch (_) {}

      const snapshot = this.buildLeaderboardSnapshot();
      const jsonStr = JSON.stringify(snapshot, null, 2);
      const b64 = btoa(unescape(encodeURIComponent(jsonStr)));

      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: `Sync Nahn Al-Amal leaderboard (${new Date().toISOString()})`,
          content: b64,
          branch,
          sha
        })
      });
      if (!putRes.ok) throw new Error('فشل الرفع إلى GitHub — تأكد من صلاحية الـ Token واسم الـ Repo');
      const freshDb = loadDB();
      freshDb.githubSync.lastSyncedAt = new Date().toISOString();
      saveDB(freshDb);
      return { pushed: true };
    },

    exportBackupJSON() {
      const db = loadDB();
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nahn_al_amal_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },

    importBackupJSON(jsonString) {
      const parsed = JSON.parse(jsonString);
      if (!parsed || !parsed.users) throw new Error('ملف النسخة الاحتياطية غير صالح');
      saveDB(parsed);
      return parsed;
    }
  };

  window.NAHN_STORAGE = Storage;
})(window);
