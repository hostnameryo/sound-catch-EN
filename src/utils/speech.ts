import type { PlaybackSpeed } from '../types/learning';

export interface SpeakOptions {
  text: string;
  speaker?: 'A' | 'B';
  speed?: PlaybackSpeed;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

export interface VoiceSummary {
  speakerA: string;
  speakerB: string;
  available: boolean;
}

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeRunToken = 0;

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    loadVoices();
  };
}

const PREFERRED_A_PATTERNS = [
  /Samantha/i,
  /Ava/i,
  /Allison/i,
  /Victoria/i,
  /Aria/i,
  /Jenny/i,
  /Google US English/i,
  /Zira/i,
  /Susan/i,
];

const PREFERRED_B_PATTERNS = [
  /Alex/i,
  /Daniel/i,
  /Aaron/i,
  /Nathan/i,
  /Tom/i,
  /Guy/i,
  /Davis/i,
  /David/i,
  /Mark/i,
  /Fred/i,
];

function scoreVoice(voice: SpeechSynthesisVoice, patterns: RegExp[]): number {
  let score = 0;
  if (voice.lang === 'en-US') score += 50;
  else if (voice.lang.startsWith('en_US')) score += 48;
  else if (voice.lang.startsWith('en')) score += 10;

  if (voice.localService) score += 8;
  if (/natural|neural|enhanced|premium/i.test(voice.name)) score += 20;

  for (let i = 0; i < patterns.length; i++) {
    if (patterns[i].test(voice.name)) {
      score += 40 - i * 2;
      break;
    }
  }
  return score;
}

function pickPairVoices(): {
  voiceA: SpeechSynthesisVoice | null;
  voiceB: SpeechSynthesisVoice | null;
  sameVoice: boolean;
} {
  const all = loadVoices();
  const enUsVoices = all.filter((v) => v.lang.replace('_', '-').toLowerCase() === 'en-us');
  const pool = enUsVoices.length > 0 ? enUsVoices : all.filter((v) => v.lang.toLowerCase().startsWith('en'));

  if (pool.length === 0) {
    return { voiceA: null, voiceB: null, sameVoice: true };
  }

  const rankedA = [...pool].sort((a, b) => scoreVoice(b, PREFERRED_A_PATTERNS) - scoreVoice(a, PREFERRED_A_PATTERNS));
  const voiceA = rankedA[0];

  const rankedB = [...pool].sort((a, b) => scoreVoice(b, PREFERRED_B_PATTERNS) - scoreVoice(a, PREFERRED_B_PATTERNS));
  const distinctB = rankedB.find((v) => v.voiceURI !== voiceA.voiceURI) ?? null;

  if (distinctB) {
    return { voiceA, voiceB: distinctB, sameVoice: false };
  }
  return { voiceA, voiceB: voiceA, sameVoice: true };
}

export function getVoiceSummary(): VoiceSummary {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { speakerA: '未対応ブラウザ', speakerB: '未対応ブラウザ', available: false };
  }
  const { voiceA, voiceB, sameVoice } = pickPairVoices();
  if (!voiceA) {
    return { speakerA: 'en-US 既定', speakerB: 'en-US 既定 (低め)', available: true };
  }
  return {
    speakerA: voiceA.name,
    speakerB: sameVoice ? `${voiceB?.name ?? voiceA.name} (低め)` : voiceB?.name ?? voiceA.name,
    available: true,
  };
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  activeRunToken += 1;
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakSentence(options: SpeakOptions): () => void {
  const { text, speaker = 'A', speed = 1, onStart, onEnd, onError } = options;

  stopSpeaking();
  const runToken = activeRunToken;

  if (!isSpeechSupported()) {
    onError?.();
    return () => {};
  }

  const utterance = new SpeechSynthesisUtterance(text);
  const { voiceA, voiceB, sameVoice } = pickPairVoices();

  utterance.lang = 'en-US';
  if (speaker === 'A') {
    if (voiceA) utterance.voice = voiceA;
    utterance.pitch = sameVoice ? 1.06 : 1.02;
    utterance.rate = speed === 1 ? 0.98 : 0.75;
  } else {
    if (voiceB) utterance.voice = voiceB;
    utterance.pitch = sameVoice ? 0.84 : 0.96;
    utterance.rate = speed === 1 ? 0.95 : 0.74;
  }

  let finished = false;
  const finish = (cb?: () => void) => {
    if (finished || runToken !== activeRunToken) return;
    finished = true;
    cb?.();
  };

  utterance.onstart = () => {
    if (runToken === activeRunToken) {
      onStart?.();
    }
  };
  utterance.onend = () => finish(onEnd);
  utterance.onerror = () => finish(onError ?? onEnd);

  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    finish(onError);
  }

  return () => {
    if (runToken === activeRunToken) {
      stopSpeaking();
    }
  };
}

export function speakSequence(
  items: Array<{ text: string; speaker: 'A' | 'B' }>,
  speed: PlaybackSpeed,
  callbacks: {
    onTurnStart?: (index: number) => void;
    onComplete?: () => void;
    onError?: () => void;
  }
): () => void {
  stopSpeaking();
  const runToken = activeRunToken;

  if (!isSpeechSupported() || items.length === 0) {
    callbacks.onComplete?.();
    return () => {};
  }

  const { voiceA, voiceB, sameVoice } = pickPairVoices();
  let timerId: number | null = null;

  const playIndex = (index: number) => {
    if (runToken !== activeRunToken) return;
    if (index >= items.length) {
      callbacks.onComplete?.();
      return;
    }

    const current = items[index];
    const utterance = new SpeechSynthesisUtterance(current.text);
    utterance.lang = 'en-US';

    if (current.speaker === 'A') {
      if (voiceA) utterance.voice = voiceA;
      utterance.pitch = sameVoice ? 1.06 : 1.02;
      utterance.rate = speed === 1 ? 0.98 : 0.75;
    } else {
      if (voiceB) utterance.voice = voiceB;
      utterance.pitch = sameVoice ? 0.84 : 0.96;
      utterance.rate = speed === 1 ? 0.95 : 0.74;
    }

    utterance.onstart = () => {
      if (runToken === activeRunToken) {
        callbacks.onTurnStart?.(index);
      }
    };

    utterance.onend = () => {
      if (runToken !== activeRunToken) return;
      timerId = window.setTimeout(() => playIndex(index + 1), speed === 1 ? 360 : 520);
    };

    utterance.onerror = () => {
      if (runToken !== activeRunToken) return;
      callbacks.onError?.();
      callbacks.onComplete?.();
    };

    callbacks.onTurnStart?.(index);
    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      callbacks.onError?.();
      callbacks.onComplete?.();
    }
  };

  playIndex(0);

  return () => {
    if (timerId !== null) window.clearTimeout(timerId);
    if (runToken === activeRunToken) {
      stopSpeaking();
    }
  };
}
