// Synthesized sound effects via Web Audio API (100% offline) + English SpeechSynthesis

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSelectSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(660, now + 0.06);

  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.08);
}

export function playCorrectSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const start = now + idx * 0.065;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.14, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.26);
  });
}

export function playWrongSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.linearRampToValueAtTime(160, now + 0.2);

  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.24);
}

export function playLevelCompleteSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const melody = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  melody.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const start = now + i * 0.1;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.16, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.38);
  });
}

export function playHintSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(600, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.18);
}

/**
 * Voice profile derived from the reference MP3 analysis, corrected strictly to
 * authentic native English (en-US / en-GB) pronunciation:
 * - Voice character: Clear, bright, articulate female educational narrator
 * - Pitch: 1.05 (warm-bright female timbre matching reference audio)
 * - Rate: 0.95 (crisp, steady classroom cadence suitable for A1–A2 learners)
 * - Pronunciation: Strictly native English female voices (excludes novelty,
 *   robotic, male, and non-English voices)
 */
const PREFERRED_NATIVE_EN_FEMALE_VOICES = [
  // Premium Neural / Natural US English Female (Edge, Windows, Chrome, macOS)
  'Microsoft Ava Online (Natural)',
  'Microsoft Aria Online (Natural)',
  'Microsoft Jenny Online (Natural)',
  'Microsoft Emma Online (Natural)',
  'Microsoft Michelle Online (Natural)',
  'Google US English',
  'Ava (Enhanced)',
  'Ava (Premium)',
  'Samantha (Enhanced)',
  'Samantha',
  'Allison (Enhanced)',
  'Allison',
  'Zoe (Enhanced)',
  'Zoe',
  'Nicky',
  'Victoria',
  'Microsoft Zira',
  // Standard Native UK / AU / IE English Female fallbacks
  'Google UK English Female',
  'Microsoft Sonia Online (Natural)',
  'Microsoft Libby Online (Natural)',
  'Serena (Enhanced)',
  'Serena',
  'Kate',
  'Martha',
  'Karen',
  'Moira',
  'Tessa',
];

const EXCLUDED_VOICE_NAME_PATTERNS = [
  /albert/i,
  /bad news/i,
  /bahh/i,
  /bells/i,
  /boing/i,
  /bubbles/i,
  /cellos/i,
  /eddy/i,
  /flo/i,
  /fred/i,
  /good news/i,
  /grandma/i,
  /grandpa/i,
  /jester/i,
  /junior/i,
  /kathy/i,
  /organ/i,
  /ralph/i,
  /reed/i,
  /rocko/i,
  /sandy/i,
  /shelley/i,
  /superstar/i,
  /trinoids/i,
  /whisper/i,
  /wobble/i,
  /zarvox/i,
  /\b(alex|daniel|david|mark|george|guy|ryan|andrew|brian|christopher|eric|roger|steffan|oliver|arthur|aaron|gordon|rishi)\b/i,
  /male/i,
];

let cachedEnglishVoice: SpeechSynthesisVoice | null = null;

function isStandardEnglishLang(lang: string): boolean {
  const normalized = lang.replace('_', '-').toLowerCase();
  return (
    normalized === 'en-us' ||
    normalized === 'en-gb' ||
    normalized === 'en-au' ||
    normalized === 'en-ca' ||
    normalized === 'en-ie' ||
    normalized === 'en-nz' ||
    normalized === 'en'
  );
}

function isExcludedVoice(voice: SpeechSynthesisVoice): boolean {
  return EXCLUDED_VOICE_NAME_PATTERNS.some((pattern) => pattern.test(voice.name));
}

function selectStandardEnglishFemaleVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  const englishVoices = voices.filter((v) => isStandardEnglishLang(v.lang));
  if (!englishVoices.length) return null;

  // 1. Match prioritized natural native English female voices in ranked order
  for (const targetName of PREFERRED_NATIVE_EN_FEMALE_VOICES) {
    const exact = englishVoices.find(
      (v) => v.name.toLowerCase() === targetName.toLowerCase()
    );
    if (exact) return exact;

    const partial = englishVoices.find((v) =>
      v.name.toLowerCase().includes(targetName.toLowerCase())
    );
    if (partial) return partial;
  }

  // 2. Fallback to any clean non-novelty, non-male US/GB English voice
  const cleanUs = englishVoices.find(
    (v) => v.lang.replace('_', '-').toLowerCase() === 'en-us' && !isExcludedVoice(v)
  );
  if (cleanUs) return cleanUs;

  const cleanGb = englishVoices.find(
    (v) => v.lang.replace('_', '-').toLowerCase() === 'en-gb' && !isExcludedVoice(v)
  );
  if (cleanGb) return cleanGb;

  const cleanAnyEn = englishVoices.find((v) => !isExcludedVoice(v));
  if (cleanAnyEn) return cleanAnyEn;

  // 3. Ultimate fallback: any standard English voice
  return (
    englishVoices.find((v) => v.lang.replace('_', '-').toLowerCase() === 'en-us') ||
    englishVoices[0]
  );
}

function resolveEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedEnglishVoice = selectStandardEnglishFemaleVoice(voices);
  }
  return cachedEnglishVoice;
}

// Preload voice list as soon as browser populates SpeechSynthesis voices
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  resolveEnglishVoice();
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      resolveEnglishVoice();
    });
  } else {
    window.speechSynthesis.onvoiceschanged = () => {
      resolveEnglishVoice();
    };
  }
}

function normalizeMathSpeech(text: string): string {
  return text
    .replace(/−\s*vec\(([^)]+)\)/g, (_m, inner: string) => {
      if (inner === '0') return 'zero vector';
      return `negative vector ${inner.split('').join(' ')}`;
    })
    .replace(/vec\(([^)]+)\)/g, (_m, inner: string) => {
      if (inner === '0') return 'zero vector';
      return `vector ${inner.split('').join(' ')}`;
    })
    .replace(/−/g, ' minus ')
    .replace(/\+/g, ' plus ')
    .replace(/=/g, ' equals ')
    .replace(/:\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function speakEnglish(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const cleaned = normalizeMathSpeech(text);
  if (!cleaned) return;

  try {
    window.speechSynthesis.cancel();

    const voice = resolveEnglishVoice();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = voice?.lang || 'en-US';
    utterance.rate = 0.95; // Crisp, clear educational pace aligned with MP3 rhythm
    utterance.pitch = 1.05; // Bright, clear female tone aligned with MP3 timbre
    utterance.volume = 1.0;

    if (voice) {
      utterance.voice = voice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore speech synthesis errors on restricted browsers
  }
}
