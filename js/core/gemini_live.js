(function (window, document) {
  'use strict';

  let ws = null;
  let connected = false;
  let mode = 'idle'; // 'idle' | 'live_ws' | 'smart_voice'
  let currentCfg = null;
  let activeLiveModel = null;
  let activeApiVersion = 'v1beta';
  let useLegacyMediaChunks = false;

  // Audio I/O state
  let micStream = null;
  let inputCtx = null;
  let inputProcessor = null;
  let inputSilentGain = null;
  let outputCtx = null;
  let nextPlayTime = 0;
  let activeSources = [];
  let isModelSpeaking = false;
  let sentAudioChunks = 0;

  // Streaming transcript bubbles
  let activeAiBubble = null;
  let activeAiText = '';
  let activeUserBubble = null;
  let activeUserText = '';

  // Smart Voice fallback state
  let recognition = null;

  function $(id) { return document.getElementById(id); }

  function setDockUI(statusText, isLive, isSpeaking = false) {
    const dot = $('live-pulse-dot');
    const btn = $('btn-live-quick-call');
    const icon = $('live-call-icon');
    const btnTxt = $('live-call-text');
    const statusEl = $('live-status-text');
    const waves = $('live-wave-bars');
    const voiceBadge = $('live-voice-badge');

    if (dot) dot.classList.toggle('live-active', !!isLive);
    if (btn) btn.classList.toggle('active-call', !!isLive);
    if (icon) icon.textContent = isLive ? '⏹️' : '🎙️';
    if (btnTxt) btnTxt.textContent = isLive ? 'إنهاء اللايف' : 'تحدث لايف';
    if (statusEl && statusText) statusEl.textContent = statusText;
    if (waves) waves.classList.toggle('speaking', !!isSpeaking);
    if (voiceBadge && currentCfg && currentCfg.voice) voiceBadge.textContent = currentCfg.voice;
  }

  function updateMicWaveVisual(rms) {
    if (isModelSpeaking) return;
    const waves = $('live-wave-bars');
    if (!waves) return;
    const bars = waves.querySelectorAll('span');
    const level = Math.min(1, rms * 16);
    bars.forEach((bar, i) => {
      const h = level > 0.06 ? Math.max(5, Math.round(5 + level * (10 + (i % 4) * 3))) : 6;
      bar.style.height = `${h}px`;
    });
  }

  function appendOrUpdateStream(role, chunkText) {
    const box = $('live-transcript');
    if (!box) return;
    const clean = String(chunkText || '');
    if (!clean) return;

    if (role === 'ai') {
      // Close user bubble once AI starts replying
      activeUserBubble = null;
      activeUserText = '';
      if (!activeAiBubble) {
        activeAiText = clean;
        const wrap = document.createElement('div');
        wrap.className = 'chat-msg msg-ai';
        const b = document.createElement('div');
        b.className = 'msg-bubble';
        b.textContent = activeAiText;
        wrap.appendChild(b);
        box.appendChild(wrap);
        activeAiBubble = b;
      } else {
        activeAiText += clean;
        activeAiBubble.textContent = activeAiText;
      }
    } else {
      // Close AI bubble once user speaks
      activeAiBubble = null;
      activeAiText = '';
      if (!activeUserBubble) {
        activeUserText = clean;
        const wrap = document.createElement('div');
        wrap.className = 'chat-msg msg-user';
        const b = document.createElement('div');
        b.className = 'msg-bubble';
        b.textContent = activeUserText;
        wrap.appendChild(b);
        box.appendChild(wrap);
        activeUserBubble = b;
      } else {
        activeUserText += clean;
        activeUserBubble.textContent = activeUserText;
      }
    }
    box.scrollTop = box.scrollHeight;
  }

  function finalizeStreamBubbles() {
    activeAiBubble = null;
    activeAiText = '';
    activeUserBubble = null;
    activeUserText = '';
  }

  // ================= PCM AUDIO UTILITIES =================
  // Anti-aliased averaging downsampler (only runs if browser ignores 16kHz AudioContext)
  function downsampleTo16k(float32Array, sourceRate) {
    if (!sourceRate || sourceRate === 16000) return float32Array;
    const ratio = sourceRate / 16000;
    const outLen = Math.max(1, Math.floor(float32Array.length / ratio));
    const out = new Float32Array(outLen);
    let offsetResult = 0;
    let offsetBuffer = 0;
    while (offsetResult < outLen) {
      const nextOffsetBuffer = Math.min(float32Array.length, Math.round((offsetResult + 1) * ratio));
      let accum = 0;
      let count = 0;
      for (let i = offsetBuffer; i < nextOffsetBuffer; i++) {
        accum += float32Array[i];
        count++;
      }
      out[offsetResult] = count > 0 ? accum / count : 0;
      offsetResult++;
      offsetBuffer = nextOffsetBuffer;
    }
    return out;
  }

  function floatTo16BitPCMBase64(float32Array) {
    const buf = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buf);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    const bytes = new Uint8Array(buf);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  function stopAllPlayback() {
    activeSources.forEach((src) => {
      try { src.stop(); } catch (_) {}
      try { src.disconnect(); } catch (_) {}
    });
    activeSources = [];
    if (outputCtx) nextPlayTime = outputCtx.currentTime;
    isModelSpeaking = false;
    setDockUI(
      connected && activeLiveModel
        ? `Live (${activeLiveModel}) — أستمع إليك الآن 🎙️`
        : 'أستمع إليك الآن (المقاطعة الفورية مفعلة)',
      connected,
      false
    );
  }

  function playPCM24kBase64(base64Data) {
    if (!outputCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      outputCtx = new Ctx({ sampleRate: 24000 });
    }
    if (outputCtx.state === 'suspended') outputCtx.resume().catch(() => {});

    const bin = atob(base64Data);
    const len = bin.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    const int16 = new Int16Array(bytes.buffer);
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) {
      float32[i] = int16[i] / 32768.0;
    }

    const audioBuffer = outputCtx.createBuffer(1, float32.length, 24000);
    audioBuffer.getChannelData(0).set(float32);

    const src = outputCtx.createBufferSource();
    src.buffer = audioBuffer;
    src.connect(outputCtx.destination);

    const now = outputCtx.currentTime;
    if (nextPlayTime < now) nextPlayTime = now + 0.05;
    src.start(nextPlayTime);
    nextPlayTime += audioBuffer.duration;

    isModelSpeaking = true;
    setDockUI(`Gemini يتحدث (${activeLiveModel || 'Live'})... قاطعه بصوتك عادي`, true, true);
    activeSources.push(src);

    src.onended = () => {
      activeSources = activeSources.filter((s) => s !== src);
      if (activeSources.length === 0) {
        isModelSpeaking = false;
        if (connected) {
          setDockUI(`متصل Live (${activeLiveModel || 'Live'}) — أستمع لصوتك 🎙️`, true, false);
        }
      }
    };
  }

  async function startMicStreaming() {
    sentAudioChunks = 0;
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1
      }
    });

    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!inputCtx || inputCtx.state === 'closed') {
      try {
        inputCtx = new Ctx({ sampleRate: 16000 });
      } catch (_) {
        inputCtx = new Ctx();
      }
    }
    if (inputCtx.state === 'suspended') {
      await inputCtx.resume();
    }

    const source = inputCtx.createMediaStreamSource(micStream);
    // 2048 @ 16kHz = 128ms chunks | 4096 @ 48kHz = 85ms chunks
    const bufSize = inputCtx.sampleRate <= 24000 ? 2048 : 4096;
    inputProcessor = inputCtx.createScriptProcessor(bufSize, 1, 1);

    inputSilentGain = inputCtx.createGain();
    inputSilentGain.gain.value = 0;

    inputProcessor.onaudioprocess = (ev) => {
      if (!connected || !ws || ws.readyState !== WebSocket.OPEN) return;
      const rawInput = ev.inputBuffer.getChannelData(0);

      let sum = 0;
      for (let i = 0; i < rawInput.length; i++) sum += rawInput[i] * rawInput[i];
      const rms = Math.sqrt(sum / rawInput.length);
      updateMicWaveVisual(rms);

      // Gentle boost for quiet laptop mics without clipping
      const pcm16k = downsampleTo16k(rawInput, inputCtx.sampleRate);
      for (let i = 0; i < pcm16k.length; i++) {
        pcm16k[i] = Math.max(-1, Math.min(1, pcm16k[i] * 1.4));
      }
      const b64 = floatTo16BitPCMBase64(pcm16k);

      const payload = (activeApiVersion === 'v1alpha' || useLegacyMediaChunks)
        ? {
            realtimeInput: {
              mediaChunks: [{ mimeType: 'audio/pcm;rate=16000', data: b64 }]
            }
          }
        : {
            realtimeInput: {
              audio: { mimeType: 'audio/pcm;rate=16000', data: b64 }
            }
          };

      try {
        ws.send(JSON.stringify(payload));
        sentAudioChunks += 1;
        if (sentAudioChunks === 5 && !isModelSpeaking) {
          setDockUI(`متصل Live (${activeLiveModel}) — المايك يرسل صوتك ✓ 🎙️`, true, false);
        }
      } catch (err) {
        console.warn('[LIVE] Audio send error:', err);
      }
    };

    source.connect(inputProcessor);
    inputProcessor.connect(inputSilentGain);
    inputSilentGain.connect(inputCtx.destination);
  }

  function stopMicStreaming() {
    try { if (inputProcessor) inputProcessor.disconnect(); } catch (_) {}
    try { if (inputSilentGain) inputSilentGain.disconnect(); } catch (_) {}
    try { if (inputCtx && inputCtx.state !== 'closed') inputCtx.close(); } catch (_) {}
    if (micStream) {
      micStream.getTracks().forEach((t) => { try { t.stop(); } catch (_) {} });
    }
    inputProcessor = null;
    inputSilentGain = null;
    inputCtx = null;
    micStream = null;
  }

  // ================= LIVE WEBSOCKET ENGINE =================
  function buildLiveSystemPrompt(cfg) {
    const base = window.NAHN_AI
      ? window.NAHN_AI.buildSystemInstruction(cfg.context)
      : 'You are an encouraging bilingual Egyptian Arabic & English Business English B1+ tutor.';
    return `${base}\n\nتعليمات المحادثة الصوتية المباشرة:\n- تحدث بصوت طبيعي ومريح ومتفاعل (عربي مصري واضح + إنجليزي بنطق سليم).\n- اجعل ردودك مركزة وسلسة (2 إلى 4 جمل) ثم اسأل الطالب سؤالاً تفاعلياً صغيراً.\n- إذا قاطعك الطالب توقف فوراً واستمع له بترحيب.`;
  }

  function openWebSocketAttempt(cfg, apiVersion, modelName, opts = {}) {
    const withTranscription = opts.withTranscription !== false;
    const withVad = !!opts.withVad;

    return new Promise((resolve, reject) => {
      const endpoint = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.${apiVersion}.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(cfg.apiKey)}`;
      const socket = new WebSocket(endpoint);
      let setupDone = false;

      const timer = setTimeout(() => {
        if (!setupDone) {
          try { socket.close(); } catch (_) {}
          reject(new Error('timeout'));
        }
      }, 6500);

      socket.onopen = () => {
        const modelPath = modelName.startsWith('models/') ? modelName : `models/${modelName}`;
        const setupObj = {
          model: modelPath,
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: cfg.voice || 'Puck' }
              }
            }
          },
          systemInstruction: {
            parts: [{ text: buildLiveSystemPrompt(cfg) }]
          }
        };
        if (withTranscription) {
          setupObj.inputAudioTranscription = {};
          setupObj.outputAudioTranscription = {};
        }
        if (withVad) {
          setupObj.realtimeInputConfig = {
            automaticActivityDetection: {
              disabled: false,
              startOfSpeechSensitivity: 'START_SENSITIVITY_HIGH',
              endOfSpeechSensitivity: 'END_SENSITIVITY_HIGH',
              prefixPaddingMs: 120,
              silenceDurationMs: 500
            }
          };
        }
        socket.send(JSON.stringify({ setup: setupObj }));
      };

      socket.onmessage = async (event) => {
        let textData = event.data;
        if (textData instanceof Blob) textData = await textData.text();
        let msg = null;
        try { msg = JSON.parse(textData); } catch (_) { return; }

        if (msg.setupComplete && !setupDone) {
          setupDone = true;
          clearTimeout(timer);
          resolve(socket);
          return;
        }

        if (msg.serverContent) {
          const sc = msg.serverContent;
          if (sc.interrupted) {
            stopAllPlayback();
            finalizeStreamBubbles();
          }
          if (sc.inputTranscription && sc.inputTranscription.text) {
            appendOrUpdateStream('user', sc.inputTranscription.text);
          }
          if (sc.outputTranscription && sc.outputTranscription.text) {
            appendOrUpdateStream('ai', sc.outputTranscription.text);
          }
          if (sc.modelTurn && Array.isArray(sc.modelTurn.parts)) {
            sc.modelTurn.parts.forEach((part) => {
              if (part.inlineData && part.inlineData.data && String(part.inlineData.mimeType || '').includes('audio/pcm')) {
                playPCM24kBase64(part.inlineData.data);
              }
              if (part.text) {
                appendOrUpdateStream('ai', part.text);
              }
            });
          }
          if (sc.turnComplete) {
            finalizeStreamBubbles();
          }
        }
      };

      socket.onerror = (err) => {
        console.warn(`[LIVE] WS error (${apiVersion}/${modelName}):`, err);
        if (!setupDone) {
          clearTimeout(timer);
          reject(new Error('ws_error'));
        }
      };

      socket.onclose = (ev) => {
        console.warn(`[LIVE] WS closed (${apiVersion}/${modelName}) code=${ev.code} reason=${ev.reason || 'none'}`);
        if (!setupDone) {
          clearTimeout(timer);
          reject(new Error(`ws_closed_${ev.code}`));
        } else if (ws === socket) {
          // If server rejected `realtimeInput.audio` with 1007, retry automatically with `mediaChunks`
          if (ev.code === 1007 && !useLegacyMediaChunks && sentAudioChunks > 0) {
            useLegacyMediaChunks = true;
            const retryCfg = currentCfg;
            GeminiLive.disconnect();
            GeminiLive.connect(retryCfg);
            return;
          }
          GeminiLive.disconnect();
        }
      };
    });
  }

  // ================= SMART VOICE FALLBACK =================
  function startSmartVoiceFallback(cfg) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setDockUI('المتصفح لا يدعم المايك التلقائي — استخدم الشات النصي بالأسفل', false, false);
      return;
    }

    mode = 'smart_voice';
    connected = true;
    activeLiveModel = null;
    setDockUI('وضع الصوت الاحتياطي (Smart Voice) — تحدث الآن 🎙️', true, false);

    recognition = new SpeechRec();
    recognition.lang = 'ar-EG';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onstart = () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };

    recognition.onresult = async (ev) => {
      const last = ev.results[ev.results.length - 1];
      if (!last || !last.isFinal) return;
      const spoken = last[0].transcript.trim();
      if (!spoken) return;

      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (window.NAHN_APP) window.NAHN_APP.appendLiveMessage('user', spoken);
      setDockUI('Gemini يفكر في الرد...', true, false);

      try {
        const reply = await window.NAHN_AI.chatWithTutor(spoken, currentCfg.context);
        if (window.NAHN_APP) window.NAHN_APP.appendLiveMessage('ai', reply);
        if (window.NAHN_AUDIO) {
          setDockUI('Gemini يتحدث... (قاطعه بالكلام)', true, true);
          const hasArabic = /[\u0600-\u06FF]/.test(reply);
          window.NAHN_AUDIO.speak(reply, hasArabic ? 'ar-EG' : 'en-GB', 1.0);
        }
      } catch (err) {
        if (window.NAHN_APP) window.NAHN_APP.appendLiveMessage('ai', err.message || 'حدث خطأ في الاتصال.');
      } finally {
        if (connected) setDockUI('وضع الصوت الاحتياطي — تحدث الآن 🎙️', true, false);
      }
    };

    recognition.onerror = () => {};
    recognition.onend = () => {
      if (connected && mode === 'smart_voice') {
        try { recognition.start(); } catch (_) {}
      }
    };

    try { recognition.start(); } catch (_) {}
  }

  function stopSmartVoiceFallback() {
    if (recognition) {
      try { recognition.onend = null; recognition.stop(); } catch (_) {}
      recognition = null;
    }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  // ================= PUBLIC CONTROLLER =================
  const GeminiLive = {
    isConnected: () => connected,
    getMode: () => mode,

    async connect(cfg) {
      if (connected) this.disconnect();
      currentCfg = Object.assign({ voice: 'Puck', context: { label: 'خريطة الرحلة', details: '' } }, cfg || {});
      setDockUI('جارٍ الاتصال بـ Gemini Live...', false, false);

      // Unlock AudioContexts inside click gesture (16kHz input, 24kHz output)
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) {
          if (!inputCtx || inputCtx.state === 'closed') {
            try { inputCtx = new Ctx({ sampleRate: 16000 }); } catch (_) { inputCtx = new Ctx(); }
          }
          if (inputCtx.state === 'suspended') inputCtx.resume().catch(() => {});
          if (!outputCtx || outputCtx.state === 'closed') outputCtx = new Ctx({ sampleRate: 24000 });
          if (outputCtx.state === 'suspended') outputCtx.resume().catch(() => {});
        }
      } catch (_) {}

      const userModel =
        currentCfg.model && currentCfg.model !== 'auto' && currentCfg.model !== 'gemini-3.8-flash-lite'
          ? currentCfg.model
          : null;

      const rawCandidates = [
        ...(userModel ? [['v1beta', userModel]] : []),
        ['v1beta', 'gemini-3.8-live'],
        ['v1beta', 'gemini-2.5-flash-native-audio-preview-12-2025'],
        ['v1beta', 'gemini-2.5-flash-native-audio-preview-09-2025'],
        ['v1alpha', 'gemini-3.8-live'],
        ['v1alpha', 'gemini-2.5-flash-native-audio-preview-12-2025']
      ];

      const seen = new Set();
      const candidates = rawCandidates.filter(([v, m]) => {
        const key = `${v}:${m}`;
        if (!m || seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      let liveSocket = null;
      let chosenModel = null;
      let chosenVer = 'v1beta';

      for (const [ver, mdl] of candidates) {
        for (const opts of [
          { withTranscription: true, withVad: true },
          { withTranscription: true, withVad: false },
          { withTranscription: false, withVad: false }
        ]) {
          try {
            liveSocket = await openWebSocketAttempt(currentCfg, ver, mdl, opts);
            chosenModel = mdl;
            chosenVer = ver;
            break;
          } catch (_) {}
        }
        if (liveSocket) break;
      }

      if (liveSocket) {
        ws = liveSocket;
        connected = true;
        mode = 'live_ws';
        activeLiveModel = chosenModel;
        activeApiVersion = chosenVer;
        try {
          await startMicStreaming();
          setDockUI(`متصل Live (${chosenModel}) — تحدث بحرية 🎙️`, true, false);
          if (window.NAHN_APP) {
            window.NAHN_APP.showToast(`تم الاتصال بـ Gemini Live (${chosenModel}) بنجاح! 🎙️`, 'success');
          }
          this.sendText(`أهلاً يا Gemini، أنا ${currentCfg.userName || 'ممدوح'} وحالياً فاتح: ${currentCfg.context?.label || 'خريطة الرحلة'}. حيّيني سريعاً في جملة واحدة واسمعني!`);
        } catch (micErr) {
          this.disconnect();
          if (window.NAHN_APP) window.NAHN_APP.showToast('يرجى السماح بصلاحية الميكروفون للمتصفح', 'error');
        }
      } else {
        if (window.NAHN_APP) {
          window.NAHN_APP.showToast('تعذر فتح WebSocket Live — تم التبديل للوضع الاحتياطي', 'warn');
        }
        startSmartVoiceFallback(currentCfg);
      }
    },

    disconnect() {
      connected = false;
      mode = 'idle';
      activeLiveModel = null;
      stopAllPlayback();
      stopMicStreaming();
      stopSmartVoiceFallback();
      if (ws) {
        try { ws.onclose = null; ws.close(); } catch (_) {}
        ws = null;
      }
      finalizeStreamBubbles();
      setDockUI('جاهز للاستماع والمقاطعة الفورية (Barge-in)', false, false);
    },

    async sendText(text) {
      const clean = String(text || '').trim();
      if (!clean) return;

      if (connected && mode === 'live_ws' && ws && ws.readyState === WebSocket.OPEN) {
        stopAllPlayback();
        finalizeStreamBubbles();
        const ctxNote = currentCfg?.context?.label ? `[السياق: ${currentCfg.context.label}] ` : '';
        // Match nextronic_live.py: send_realtime_input(text=...) so audio VAD stays 100% active!
        const payload = activeApiVersion === 'v1alpha'
          ? {
              clientContent: {
                turns: [{ role: 'user', parts: [{ text: ctxNote + clean }] }],
                turnComplete: true
              }
            }
          : {
              realtimeInput: { text: ctxNote + clean }
            };
        ws.send(JSON.stringify(payload));
        return;
      }

      if (window.NAHN_AI && typeof window.NAHN_AI.chatWithTutor === 'function') {
        setDockUI('Gemini يكتب ويرد الآن...', connected, false);
        try {
          const reply = await window.NAHN_AI.chatWithTutor(clean, currentCfg?.context);
          if (window.NAHN_APP) window.NAHN_APP.appendLiveMessage('ai', reply);
          if (connected && window.NAHN_AUDIO) {
            const hasArabic = /[\u0600-\u06FF]/.test(reply);
            window.NAHN_AUDIO.speak(reply, hasArabic ? 'ar-EG' : 'en-GB', 1.0);
          }
        } catch (err) {
          if (window.NAHN_APP) window.NAHN_APP.appendLiveMessage('ai', err.message || 'تأكد من مفتاح Gemini API في الإعدادات.');
        } finally {
          setDockUI(
            connected ? 'وضع الصوت الاحتياطي — تحدث الآن 🎙️' : 'جاهز للاستماع والمقاطعة الفورية (Barge-in)',
            connected,
            false
          );
        }
      }
    },

    updateContext(contextObj) {
      if (!currentCfg) currentCfg = { context: contextObj };
      else currentCfg.context = contextObj;
    }
  };

  window.NAHN_LIVE = GeminiLive;
})(window, document);
