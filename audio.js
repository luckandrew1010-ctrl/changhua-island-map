export function createAudioController() {
  const BGM_NORMAL_VOL = 0.28;
  const BGM_DUCKED_VOL = 0.06;

  let bgmAudio = null;
  let bgmEnabled = false;
  let voiceEnabled = true;
  let serverTtsReady = false;

  const speechAudio = new Audio();
  speechAudio.preload = 'auto';
  const ttsBlobCache = new Map();
  let activeAbort = null;
  let activeStateCb = null;
  let currentSpeechState = 'idle';

  function emitState(state) {
    currentSpeechState = state;
    if (activeStateCb) activeStateCb(state);
    updateBgmVolume();
  }

  let synthCtx = null;
  let synthGain = null;
  let synthTimer = null;

  function startSynthBgm() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!synthCtx) {
      synthCtx = new AudioCtx();
      synthGain = synthCtx.createGain();
      synthGain.gain.value = currentSpeechState === 'playing' ? BGM_DUCKED_VOL * 0.45 : BGM_NORMAL_VOL * 0.45;
      synthGain.connect(synthCtx.destination);
    }
    if (synthCtx.state === 'suspended') {
      synthCtx.resume();
    }
    if (synthTimer) clearInterval(synthTimer);
    const notes = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 349.23, 440.0, 523.25, 440.0, 349.23];
    let step = 0;
    const playNote = () => {
      if (!synthCtx || !bgmEnabled) return;
      const now = synthCtx.currentTime;
      const osc = synthCtx.createOscillator();
      const envGain = synthCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[step % notes.length], now);
      envGain.gain.setValueAtTime(0.001, now);
      envGain.gain.exponentialRampToValueAtTime(0.32, now + 0.04);
      envGain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
      osc.connect(envGain);
      envGain.connect(synthGain);
      osc.start(now);
      osc.stop(now + 0.65);
      step++;
    };
    playNote();
    synthTimer = setInterval(playNote, 520);
    return true;
  }

  function stopSynthBgm() {
    if (synthTimer) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
  }

  function updateBgmVolume() {
    if (bgmAudio) {
      bgmAudio.volume = currentSpeechState === 'playing' ? BGM_DUCKED_VOL : BGM_NORMAL_VOL;
    }
    if (synthGain && synthCtx) {
      synthGain.gain.setTargetAtTime(
        currentSpeechState === 'playing' ? BGM_DUCKED_VOL * 0.45 : BGM_NORMAL_VOL * 0.45,
        synthCtx.currentTime,
        0.08
      );
    }
  }

  async function initStatus() {
    try {
      const res = await fetch('./api/audio-status');
      if (res.ok) {
        const status = await res.json();
        serverTtsReady = Boolean(status.ttsReady);
        if (status.hasBgm && status.bgmUrl) {
          bgmAudio = new Audio(status.bgmUrl);
          bgmAudio.loop = true;
          bgmAudio.volume = BGM_NORMAL_VOL;
        }
        return;
      }
    } catch {
      // Static host fallback (e.g. GitHub Pages)
    }

    // Fallback to static BGM file when running on GitHub Pages without server.py
    bgmAudio = new Audio('./assets/audio/bgm_changhua.mp3');
    bgmAudio.loop = true;
    bgmAudio.volume = BGM_NORMAL_VOL;
  }
  const statusPromise = initStatus();

  async function toggleBgm() {
    await statusPromise;
    if (bgmEnabled) {
      if (bgmAudio) bgmAudio.pause();
      stopSynthBgm();
      bgmEnabled = false;
      return false;
    }

    updateBgmVolume();
    if (bgmAudio) {
      try {
        await bgmAudio.play();
        bgmEnabled = true;
        return true;
      } catch {
        // Fallback to gentle Web Audio marimba loop if static MP3 is absent
      }
    }
    bgmEnabled = true;
    if (!startSynthBgm()) {
      bgmEnabled = false;
    }
    return bgmEnabled;
  }

  function stopBrowserSpeech() {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  function speakWithBrowserFallback(text) {
    if (!('speechSynthesis' in window)) {
      emitState('error');
      return;
    }
    stopBrowserSpeech();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-TW';
    utter.rate = 1.03;
    utter.pitch = 1.02;
    const voices = window.speechSynthesis.getVoices();
    const zhVoice =
      voices.find((v) => v.lang === 'zh-TW' && /Natural|Yating|HsiaoChen|Meijia|Google/i.test(v.name)) ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('zh-tw')) ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('zh'));
    if (zhVoice) utter.voice = zhVoice;
    utter.onstart = () => emitState('playing');
    utter.onend = () => emitState('idle');
    utter.onerror = () => emitState('idle');
    emitState('playing');
    window.speechSynthesis.speak(utter);
  }

  function stopSpeech() {
    if (activeAbort) {
      activeAbort.abort();
      activeAbort = null;
    }
    stopBrowserSpeech();
    speechAudio.pause();
    speechAudio.currentTime = 0;
    emitState('idle');
  }

  function setVoiceEnabled(on) {
    voiceEnabled = Boolean(on);
    if (!voiceEnabled) {
      stopSpeech();
    }
  }

  speechAudio.addEventListener('ended', () => emitState('idle'));
  speechAudio.addEventListener('error', () => emitState('error'));

  async function speak(id, text, onStateChange) {
    if (onStateChange) activeStateCb = onStateChange;

    if (activeAbort) {
      activeAbort.abort();
      activeAbort = null;
    }
    stopBrowserSpeech();
    speechAudio.pause();
    speechAudio.currentTime = 0;

    if (!text) {
      emitState('idle');
      return;
    }

    await statusPromise;

    if (!serverTtsReady) {
      speakWithBrowserFallback(text);
      return;
    }

    if (ttsBlobCache.has(id)) {
      speechAudio.src = ttsBlobCache.get(id);
      try {
        emitState('playing');
        await speechAudio.play();
      } catch {
        emitState('idle');
      }
      return;
    }

    // Use OpenRouter Gemini TTS if configured or cached, otherwise fall back smoothly to browser zh-TW TTS
    const controller = new AbortController();
    activeAbort = controller;
    if (serverTtsReady) {
      emitState('loading');
    }

    try {
      const res = await fetch('./api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, text }),
        signal: controller.signal
      });
      if (!res.ok) {
        if (!controller.signal.aborted) {
          speakWithBrowserFallback(text);
        }
        return;
      }
      const blob = await res.blob();
      if (controller.signal.aborted) return;

      const blobUrl = URL.createObjectURL(blob);
      ttsBlobCache.set(id, blobUrl);
      speechAudio.src = blobUrl;
      emitState('playing');
      await speechAudio.play();
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      speakWithBrowserFallback(text);
    } finally {
      if (activeAbort === controller) {
        activeAbort = null;
      }
    }
  }

  return {
    toggleBgm,
    isBgmEnabled: () => bgmEnabled,
    setVoiceEnabled,
    isVoiceEnabled: () => voiceEnabled,
    getSpeechState: () => currentSpeechState,
    speak,
    stopSpeech
  };
}
