let activeUtterance: SpeechSynthesisUtterance | null = null;
let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

function playTone(freq: number, startOffset: number, duration: number, type: OscillatorType, gainPeak: number) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio context restrictions
  }
}

export function playCorrectChime(enabled = true) {
  if (!enabled) return;
  playTone(587.33, 0, 0.14, 'sine', 0.09); // D5
  playTone(880, 0.08, 0.22, 'sine', 0.1); // A5
}

export function playComboChime(enabled = true) {
  if (!enabled) return;
  playTone(523.25, 0, 0.12, 'triangle', 0.08); // C5
  playTone(659.25, 0.07, 0.12, 'triangle', 0.09); // E5
  playTone(783.99, 0.14, 0.16, 'triangle', 0.1); // G5
  playTone(1046.5, 0.21, 0.28, 'sine', 0.1); // C6
}

export function playWrongTone(enabled = true) {
  if (!enabled) return;
  playTone(220, 0, 0.18, 'triangle', 0.07);
  playTone(185, 0.09, 0.22, 'triangle', 0.06);
}

export function playVictoryChime(enabled = true) {
  if (!enabled) return;
  playTone(523.25, 0, 0.14, 'sine', 0.09);
  playTone(659.25, 0.1, 0.14, 'sine', 0.09);
  playTone(783.99, 0.2, 0.14, 'sine', 0.1);
  playTone(1046.5, 0.32, 0.38, 'sine', 0.11);
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakJapanese(text: string, rate = 0.92): Promise<void> {
  return new Promise((resolve) => {
    if (!text || !isSpeechSupported()) {
      resolve();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = rate;

      const voices = window.speechSynthesis.getVoices();
      const jpVoice =
        voices.find((v) => v.lang === 'ja-JP') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('ja'));
      if (jpVoice) {
        utterance.voice = jpVoice;
      }

      activeUtterance = utterance;
      utterance.onend = () => {
        if (activeUtterance === utterance) activeUtterance = null;
        resolve();
      };
      utterance.onerror = () => {
        if (activeUtterance === utterance) activeUtterance = null;
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      resolve();
    }
  });
}
