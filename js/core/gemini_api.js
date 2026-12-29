(function (window) {
  'use strict';

  const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
  const DEPRECATED_MODELS = new Set(['gemini-2.0-flash', 'gemini-2.5-flash', 'gemini-1.5-flash', 'gemini-1.5-pro']);
  let chatHistory = [];
  let cachedWorkingModel = null;

  function getSettings() {
    const user = window.NAHN_STORAGE && window.NAHN_STORAGE.getActiveUser();
    const s = (user && user.progress && user.progress.settings) || {};
    const savedModel = (!s.textModel || DEPRECATED_MODELS.has(s.textModel))
      ? 'gemini-3.5-flash-lite'
      : s.textModel;

    return {
      userName: (user && user.name) || 'ممدوح',
      apiKey: (s.geminiApiKey || '').trim(),
      textModel: savedModel,
      voice: s.voice || 'Aoede',
      liveModel: s.liveModel || 'gemini-2.5-flash-native-audio-preview-12-2025'
    };
  }

  function buildSystemInstruction(contextObj) {
    const kb = (window.NAHN_LESSONS_DATA && window.NAHN_LESSONS_DATA.knowledgeBase) || '';
    const user = window.NAHN_STORAGE && window.NAHN_STORAGE.getActiveUser();
    const st = user && window.NAHN_STORAGE ? window.NAHN_STORAGE.getJourneyStats(user) : null;
    const recentMistakes = ((user && user.progress && user.progress.mistakes) || [])
      .slice(0, 6)
      .map((m) => `- Q: ${m.question} | User: ${m.userAnswer} | Correct: ${m.correctAnswer}`)
      .join('\n');

    const ctxLabel = (contextObj && contextObj.label) || 'خريطة الرحلة';
    const ctxDetails = (contextObj && contextObj.details) || '';

    return [
      `أنت المدرب الشخصي التفاعلي داخل منصة «نحن الأمل» لطلاب جامعة مصر للمعلوماتية (EUI) — هدفنا إقفال امتحان فاينال Business English B1+ بنتيجة 40/40.`,
      `اسم الطالب الحالي: ${(user && user.name) || 'ممدوح'}.`,
      st ? `تقدمه الحالي: المرحلة ${st.currentStage}/14، الكلمات المتقنة ${st.wordsMastered}/180، أعلى فاينال ${st.bestFinal}/40.` : '',
      `أسلوبك: دافئ، مشجع، عملي، تمزج بين العربية المصرية الواضحة والمصطلحات الإنجليزية الدقيقة بالنطق الصحيح والأمثلة الواقعية والقصص الذكية لترسيخ الحفظ.`,
      `لا تكتب مقدمات روبوتية طويلة؛ ادخل في الشرح والتدريب مباشرة، وعند شرح أي كلمة اربطها بفخ الامتحان والمتلازمة اللفظية (Collocation).`,
      `السياق المعروض حالياً على شاشة الطالب: ${ctxLabel}`,
      ctxDetails ? `تفاصيل الشاشة الحالية:\n${ctxDetails}` : '',
      recentMistakes ? `أحدث أخطاء الطالب المسجلة للانتباه لها:\n${recentMistakes}` : '',
      `\nالمرجع الكامل للمنهج الرسمي:\n${kb}`
    ]
      .filter(Boolean)
      .join('\n');
  }

  async function discoverAvailableModels(apiKey) {
    try {
      const res = await fetch(`${API_BASE}?key=${encodeURIComponent(apiKey)}`);
      if (!res.ok) return [];
      const data = await res.json();
      const models = (data && data.models) || [];
      const candidates = models
        .filter((m) =>
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent') &&
          /gemini/i.test(m.name) &&
          !/embedding|imagen|veo|aqa|tts|audio|live|robotics|computer-use/i.test(m.name)
        )
        .map((m) => m.name.replace(/^models\//, ''))
        .filter((n) => !DEPRECATED_MODELS.has(n));

      return candidates.sort((a, b) => {
        const score = (x) =>
          (/3\.5-flash-lite/i.test(x) ? 100 : 0) +
          (/flash-lite/i.test(x) ? 60 : 0) +
          (/3\./.test(x) ? 40 : 0) +
          (/flash/i.test(x) ? 20 : 0);
        return score(b) - score(a);
      });
    } catch (_) {
      return [];
    }
  }

  async function trySingleModel(model, apiKey, payload) {
    const url = `${API_BASE}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = (data && data.error && data.error.message) || `HTTP ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim() || '';
    if (!text) throw new Error('لم يرجع النموذج نصاً — حاول مجدداً.');
    return text;
  }

  async function callGenerateContent(payload, preferredModel) {
    const cfg = getSettings();
    if (!cfg.apiKey) {
      throw new Error('يرجى إدخال مفتاح Gemini API الخاص بك من الإعدادات ⚙️ أولاً.');
    }

    const baseCandidates = [
      cachedWorkingModel,
      'gemini-3.6-flash',
      'gemini-3.5-flash-lite',
      preferredModel,
      cfg.textModel,
      'gemini-3.8-flash'
    ].filter((m) => m && !DEPRECATED_MODELS.has(m));

    const tried = new Set();
    let lastErr = null;

    const runList = async (list) => {
      for (const model of list) {
        if (tried.has(model)) continue;
        tried.add(model);
        try {
          const text = await trySingleModel(model, cfg.apiKey, payload);
          cachedWorkingModel = model;
          return { text, model };
        } catch (err) {
          lastErr = err;
          const msg = String(err.message || '');
          if (/API key|permission|quota|429|403|401/i.test(msg)) throw err;
          if (err.status === 404 || err.status === 503 || /not found|not supported|no longer available|deprecated|high demand|overloaded|unavailable/i.test(msg)) {
            continue;
          }
          throw err;
        }
      }
      return null;
    };

    const firstPass = await runList(baseCandidates);
    if (firstPass) return firstPass;

    const discovered = await discoverAvailableModels(cfg.apiKey);
    const secondPass = await runList(discovered);
    if (secondPass) return secondPass;

    throw lastErr || new Error('تعذر الاتصال بخدمة Gemini — تأكد من المفتاح والإنترنت.');
  }

  function extractJSON(rawText) {
    const cleaned = String(rawText || '')
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    try {
      return JSON.parse(cleaned);
    } catch (_) {
      const m = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
      if (m) return JSON.parse(m[1]);
      throw new Error('تعذر تحليل استجابة JSON من Gemini — أعد المحاولة.');
    }
  }

  const GeminiAPI = {
    buildSystemInstruction,

    resetChat() {
      chatHistory = [];
    },

    async chatWithTutor(userMessage, contextObj) {
      const sys = buildSystemInstruction(contextObj);
      chatHistory.push({ role: 'user', parts: [{ text: String(userMessage || '') }] });
      if (chatHistory.length > 16) chatHistory = chatHistory.slice(-16);

      try {
        const { text } = await callGenerateContent({
          systemInstruction: { parts: [{ text: sys }] },
          contents: chatHistory,
          generationConfig: { temperature: 0.7, maxOutputTokens: 900 }
        });
        chatHistory.push({ role: 'model', parts: [{ text }] });
        return text;
      } catch (err) {
        chatHistory.pop();
        throw err;
      }
    },

    async gradeAnswer({ type, question, rubric, modelAnswer, userAnswer }) {
      const prompt = `
You are an EUI Business English B1+ Final Exam official grader.
Grade the student's answer strictly using the official rubric and return ONLY valid JSON.

Question Type: ${type}
Question / Task: ${question}
Official Rubric: ${rubric || 'Formal business English, accurate structure, specific evidence/numbers where required, accurate grammar.'}
Model Answer: ${modelAnswer}
Student Answer: ${userAnswer}

Return ONLY this JSON object:
{
  "score": <number between 0 and 3, decimals like 0.5 allowed>,
  "maxScore": <number, usually 3 for open-ended bullet/writing or 1.5 for spot-the-error>,
  "isCorrect": <boolean, true if score >= 65% of maxScore>,
  "feedbackAr": "<clear, encouraging Arabic explanation of what was right and what to fix>",
  "improvedAnswer": "<polished 100% full-mark formal English version>",
  "keyTip": "<short 1-line exam rule to remember>"
}`;

      const { text } = await callGenerateContent({
        systemInstruction: { parts: [{ text: buildSystemInstruction({ label: 'تصحيح إجابة طالب' }) }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.25, responseMimeType: 'application/json' }
      });

      return extractJSON(text);
    },

    async generateCustomExam({ type, topic, count = 10, notes = '' }) {
      const n = Math.max(3, Math.min(15, Number(count) || 10));
      const topicMap = {
        all: 'All 5 Final Exam lessons (Formal/Semi-Formal Emails, CV Writing & ATS, Cover Letters, LinkedIn, Job Interviews & Feedback) + course vocabulary',
        emails: 'Formal & Semi-Formal Emails (7 blocks, Subject lines, F vs SF phrases, Email Detective, CRAFT)',
        cv: 'CV Writing, ATS software, Contact details traps, Reverse-chronological order, Professional Profile, Action-Verb + Metric bullets',
        cover_letter: 'Cover Letter 4-paragraph structure, formal upgrades, evidence, tenses, Yours faithfully vs Yours sincerely',
        linkedin: 'LinkedIn Profile Setup (all 7 recruiter search & visibility rules)',
        interviews: 'Job Interviews (STAR method, behavioral Q&A, etiquette) & Unit 8 Feedback',
        custom_notes: 'Strictly based on the student notes/text provided below'
      };

      const schemaDesc = `
Return ONLY valid JSON with this exact schema:
{
  "id": "custom_${Date.now()}",
  "title": "<short engaging Arabic + English title>",
  "type": "${type}",
  "topic": "${topic}",
  "createdAt": "${new Date().toISOString()}",
  "questions": [
    // 1) mcq: { "kind": "mcq", "topic": "...", "q": "...", "options": ["A...", "B...", "C...", "D..."], "answer": 0, "explanation": "<Arabic+English explanation>" }
    // 2) tf: { "kind": "tf", "topic": "...", "q": "...", "answer": true, "explanation": "..." }
    // 3) gap: { "kind": "gap", "topic": "...", "q": "Sentence with _____ and hint", "accepted": ["word1", "word2"], "answer": "word1", "explanation": "..." }
    // 4) ordering: { "kind": "ordering", "topic": "...", "q": "Arrange in exact order:", "items": ["Step 1", "Step 2", "Step 3", "Step 4"], "explanation": "..." }
    // 5) spot: { "kind": "spot", "topic": "...", "q": "Draft with error to rewrite formally", "wrongPart": "...", "modelAnswer": "...", "keywords": ["formal", "words"], "rubric": "...", "explanation": "..." }
    // 6) open: { "kind": "open", "topic": "...", "q": "Open-ended task / rough notes", "modelAnswer": "...", "keywords": ["verb", "metric"], "rubric": "...", "explanation": "..." }
  ]
}`;

      const prompt = `
Create an authentic, high-quality EUI Business English B1+ interactive exam with EXACTLY ${n} questions.
Requested Exam Format: ${type}
Target Topic: ${topicMap[topic] || topic}
${notes && notes.trim() ? `\nStudent's Custom Notes / Source Material:\n${notes.trim()}\n` : ''}
Make every question exam-realistic, challenging, and free of ambiguity. Explanations should be crisp Arabic + English.
${schemaDesc}`;

      const { text } = await callGenerateContent({
        systemInstruction: { parts: [{ text: buildSystemInstruction({ label: 'توليد اختبار مخصص' }) }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.6, responseMimeType: 'application/json' }
      });

      const parsed = extractJSON(text);
      if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
        throw new Error('لم يتم توليد أسئلة صالحة — حاول مرة أخرى.');
      }
      parsed.id = parsed.id || `custom_${Date.now()}`;
      return parsed;
    },

    async generateVisualCard(wordObj) {
      const prompt = `
Create a memorable visual learning card for an Egyptian Computer Engineering student learning the Business English term "${wordObj.word}" (${wordObj.enDef} | Arabic: ${wordObj.arMeaning}).
Return ONLY valid JSON:
{
  "memoryStoryAr": "<fun 2-sentence Arabic+English memory story linking the word to a real tech/business scene>",
  "pronunciationGuide": "<simple phonetic breakdown + Arabic approximation>",
  "examTrapAlert": "<1 short warning about how exams test this word>",
  "svgScene": "<a clean, self-contained, futuristic dark-neon inline <svg viewBox='0 0 360 180' xmlns='http://www.w3.org/2000/svg'>...</svg> illustration representing the concept with cyan #00f0ff, violet #a855f7, and emerald #10b981 accents and clear English label>"
}`;

      const { text } = await callGenerateContent({
        systemInstruction: { parts: [{ text: 'You design crisp educational SVG visual mnemonics. Return strictly valid JSON only.' }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.65, responseMimeType: 'application/json' }
      });

      return extractJSON(text);
    },

    async generateDiagnosticReport(progress, stats) {
      const mistakesSummary = (progress.mistakes || [])
        .slice(0, 20)
        .map((m) => `- [${m.topic || 'General'}] Q: ${m.question} | Student: ${m.userAnswer} | Correct: ${m.correctAnswer}`)
        .join('\n');

      const historySummary = (progress.examHistory || [])
        .slice(0, 12)
        .map((h) => `- ${h.title}: ${h.score}/${h.max} (${h.pct}%)`)
        .join('\n');

      const prompt = `
Analyze this student's Business English B1+ Final Exam readiness and return ONLY valid JSON:
Stats: Overall ${stats.overallPct}%, Words ${stats.wordsMastered}/180, Exams Passed ${stats.totalExamsPassed}/70, Best Final ${stats.bestFinal}/40.
Recent Exams:
${historySummary || 'None yet'}
Recorded Mistakes:
${mistakesSummary || 'None yet'}

Return ONLY valid JSON:
{
  "readinessScore": <0..100>,
  "verdictAr": "<encouraging 1-sentence readiness verdict>",
  "strengthsAr": ["<strength 1>", "<strength 2>"],
  "weakAreasAr": ["<weak area 1>", "<weak area 2>", "<weak area 3>"],
  "next3StepsAr": ["<concrete next action 1>", "<action 2>", "<action 3>"]
}`;

      const { text } = await callGenerateContent({
        systemInstruction: { parts: [{ text: buildSystemInstruction({ label: 'تقرير تشخيصي ذكي' }) }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, responseMimeType: 'application/json' }
      });

      return extractJSON(text);
    }
  };

  window.NAHN_AI = GeminiAPI;
})(window);
