(function (window, document) {
  'use strict';

  let ws = null;
  let connected = false;
  let mode = 'idle'; // 'idle' | 'live_ws' | 'smart_voice'
  let currentCfg = null;

  // Audio I/O state
  let micStream = null;
  let inputCtx = null;
  let inputProcessor = null;
  let outputCtx = null;
  let nextPlayTime = 0;
  let activeSources = [];
  let isModelSpeaking = false;
  let bargeInFrames = 0;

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

  function appendOrUpdateStream(role, chunkText, reset = false) {
    const box = $('live-transcript');
    if (!box) return;
    const clean = String(chunkText || '');
    if (!clean && !reset) return;

    if (role === 'ai') {
      if (reset || !activeAiBubble) {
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
      if (reset || !activeUserBubble) {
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
  function downsampleTo16k(float32Array, sourceRate) {
    if (sourceRate === 16000) return float32Array;
    const ratio = sourceRate / 16000;
    const outLen = Math.floor(float32Array.length / ratio);
    const out = new Float32Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const idx = Math.floor(i * ratio);
      out[i] = float32Array[idx];
    }
    return out;
  }

  function floatTo16BitPCMBase64(float32Array) {
    const buf = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buf);
    for (let i = 0; i < float32Array.length; i++) {
      let s = Math.max(-1, Math.min(1, float32Array[i]));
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
    setDockUI('أستمع إليك الآن (المقاطعة الفورية مفعلة)', connected, false);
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
    if (nextPlayTime < now + 0.02) nextPlayTime = now + 0.03;
    src.start(nextPlayTime);
    nextPlayTime += audioBuffer.duration;

    isModelSpeaking = true;
    setDockUI('Gemini يتحدث... (قاطعه في أي لحظة)', true, true);
    activeSources.push(src);

    src.onended = () => {
      activeSources = activeSources.filter((s) => s !== src);
      if (activeSources.length === 0) {
        isModelSpeaking = false;
        if (connected) setDockUI('أستمع إليك الآن — تحدث بحرية 🎙️', true, false);
      }
    };
  }

  async function startMicStreaming() {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1
      }
    });

    const Ctx = window.AudioContext || window.webkitAudioContext;
    inputCtx = new Ctx();
    const source = inputCtx.createMediaStreamSource(micStream);
    inputProcessor = inputCtx.createScriptProcessor(4096, 1, 1);

    inputProcessor.onaudioprocess = (ev) => {
      if (!connected || !ws || ws.readyState !== WebSocket.OPEN) return;
      const input = ev.inputBuffer.getChannelData(0);

      // Compute RMS for instant client-side Barge-in
      let sum = 0;
      for (let i = 0; i < input.length; i++) sum += input[i] * input[i];
      const rms = Math.sqrt(sum / input.length);

      if (isModelSpeaking && rms > 0.055) {
        bargeInFrames += 1;
        if (bargeInFrames >= 2) {
          stopAllPlayback();
          bargeInFrames = 0;
        }
      } else {
        bargeInFrames = 0;
      }

      const pcm16k = downsampleTo16k(input, inputCtx.sampleRate);
      const b64 = floatTo16BitPCMBase64(pcm16k);
      try {
        ws.send(
          JSON.stringify({
            realtimeInput: {
              mediaChunks: [{ mimeType: 'audio/pcm;rate=16000', data: b64 }]
            }
          })
        );
      } catch (_) {}
    };

    source.connect(inputProcessor);
    inputProcessor.connect(inputCtx.destination);
  }

  function stopMicStreaming() {
    try { if (inputProcessor) inputProcessor.disconnect(); } catch (_) {}
    try { if (inputCtx) inputCtx.close(); } catch (_) {}
    if (micStream) {
      micStream.getTracks().forEach((t) => { try { t.stop(); } catch (_) {} });
    }
    inputProcessor = null;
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

  function openWebSocketAttempt(cfg, apiVersion, modelName) {
    return new Promise((resolve, reject) => {
      const endpoint = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.${apiVersion}.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(cfg.apiKey)}`;
      const socket = new WebSocket(endpoint);
      let setupDone = false;

      const timer = setTimeout(() => {
        if (!setupDone) {
          try { socket.close(); } catch (_) {}
          reject(new Error('timeout'));
        }
      }, 8000);

      socket.onopen = () => {
        const modelPath = modelName.startsWith('models/') ? modelName : `models/${modelName}`;
        const setupPayload = {
          setup: {
            model: modelPath,
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: cfg.voice || 'Aoede' }
                }
              }
            },
            systemInstruction: {
              parts: [{ text: buildLiveSystemPrompt(cfg) }]
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {}
          }
        };
        socket.send(JSON.stringify(setupPayload));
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

      socket.onerror = () => {
        if (!setupDone) {
          clearTimeout(timer);
          reject(new Error('ws_error'));
        }
      };

      socket.onclose = (ev) => {
        if (!setupDone) {
          clearTimeout(timer);
          reject(new Error(`ws_closed_${ev.code}`));
        } else if (ws === socket) {
          GeminiLive.disconnect();
        }
      };
    });
  }

  // ================= SMART VOICE FALLBACK (ALWAYS-ON RELIABILITY) =================
  function startSmartVoiceFallback(cfg) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setDockUI('المتصفح لا يدعم المايك التلقائي — استخدم الشات النصي بالأسفل', false, false);
      if (window.NAHN_APP) window.NAHN_APP.showToast('يمكنك الكتابة لـ Gemini مباشرة في الشات التفاعلي', 'warn');
      return;
    }

    mode = 'smart_voice';
    connected = true;
    setDockUI('وضع الصوت الذكي (Smart Voice) نشط — تحدث الآن 🎙️', true, false);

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

      // Instant barge-in cancellation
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
        if (connected) setDockUI('وضع الصوت الذكي نشط — تحدث الآن 🎙️', true, false);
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
      currentCfg = Object.assign({ voice: 'Aoede', context: { label: 'خريطة الرحلة', details: '' } }, cfg || {});
      setDockUI('جارٍ الاتصال بـ Gemini Live الصوتي...', false, false);

      const candidates = [
        ['v1beta', currentCfg.model || 'gemini-2.5-flash-native-audio-preview-12-2025'],
        ['v1alpha', currentCfg.model || 'gemini-2.5-flash-native-audio-preview-12-2025'],
        ['v1alpha', 'gemini-2.0-flash-live-001'],
        ['v1beta', 'gemini-2.0-flash-exp']
      ];

      let liveSocket = null;
      for (const [ver, mdl] of candidates) {
        try {
          liveSocket = await openWebSocketAttempt(currentCfg, ver, mdl);
          break;
        } catch (_) {}
      }

      if (liveSocket) {
        ws = liveSocket;
        connected = true;
        mode = 'live_ws';
        try {
          await startMicStreaming();
          setDockUI('متصل بـ Gemini Live — تحدث بحرية وقاطعه في أي لحظة 🎙️', true, false);
          if (window.NAHN_APP) window.NAHN_APP.showToast('تم الاتصال بـ Gemini Live الصوتي بنجاح! 🎙️', 'success');
          this.sendText(`أهلاً يا Gemini، أنا ${currentCfg.userName || 'ممدوح'} وحالياً فاتح: ${currentCfg.context?.label || 'خريطة الرحلة'}. حيّيني سريعاً وابدأ معايا!`);
        } catch (micErr) {
          this.disconnect();
          if (window.NAHN_APP) window.NAHN_APP.showToast('يرجى السماح بصلاحية الميكروفون للمتصفح', 'error');
        }
      } else {
        if (window.NAHN_APP) {
          window.NAHN_APP.showToast('تم التبديل تلقائياً لوضع الصوت الذكي (Smart Voice) لضمان استمرار المحادثة', 'info');
        }
        startSmartVoiceFallback(currentCfg);
      }
    },

    disconnect() {
      connected = false;
      mode = 'idle';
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
        ws.send(
          JSON.stringify({
            clientContent: {
              turns: [{ role: 'user', parts: [{ text: ctxNote + clean }] }],
              turnComplete: true
            }
          })
        );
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
            connected ? 'وضع الصوت الذكي نشط — تحدث الآن 🎙️' : 'جاهز للاستماع والمقاطعة الفورية (Barge-in)',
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
