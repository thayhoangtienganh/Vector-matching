import { GameHistoryRecord, GameSettings, LevelNumber, MatchingPair } from '../types/game';
import { DEFAULT_QUESTION_BANK } from '../data/defaultBank';

const KEYS = {
  BANK: 'vector_matching_bank_v1',
  SETTINGS: 'vector_matching_settings_v1',
  HISTORY: 'vector_matching_history_v1',
  PLAYER_NAME: 'vector_matching_player_name_v1',
  PLAYER_CLASS: 'vector_matching_player_class_v1',
};

export function loadPlayerName(): string {
  try {
    return localStorage.getItem(KEYS.PLAYER_NAME) || '';
  } catch {
    return '';
  }
}

export function savePlayerName(name: string): void {
  try {
    localStorage.setItem(KEYS.PLAYER_NAME, name.slice(0, 50));
  } catch {
    // Ignore
  }
}

export function loadPlayerClass(): string {
  try {
    return localStorage.getItem(KEYS.PLAYER_CLASS) || '';
  } catch {
    return '';
  }
}

export function savePlayerClass(className: string): void {
  try {
    localStorage.setItem(KEYS.PLAYER_CLASS, className.slice(0, 30));
  } catch {
    // Ignore
  }
}

export const DEFAULT_SETTINGS: GameSettings = {
  pairsPerRound: 6,
  timeLimitSeconds: 120,
  timerEnabled: true,
  soundEnabled: true,
  hintsEnabled: true,
  showVietnamese: true,
  activeLevels: [1, 2, 3, 4],
  includeCoordinateAddition: false,
  bilingualGuide: true,
};

export function loadQuestionBank(): MatchingPair[] {
  try {
    const raw = localStorage.getItem(KEYS.BANK);
    if (!raw) return DEFAULT_QUESTION_BANK;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_QUESTION_BANK;
    return parsed as MatchingPair[];
  } catch {
    return DEFAULT_QUESTION_BANK;
  }
}

export function saveQuestionBank(bank: MatchingPair[]): void {
  try {
    localStorage.setItem(KEYS.BANK, JSON.stringify(bank));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetQuestionBank(): MatchingPair[] {
  saveQuestionBank(DEFAULT_QUESTION_BANK);
  return DEFAULT_QUESTION_BANK;
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const activeLevels = Array.isArray(parsed.activeLevels)
      ? (parsed.activeLevels.filter((l): l is LevelNumber => [1, 2, 3, 4].includes(l)) as LevelNumber[])
      : DEFAULT_SETTINGS.activeLevels;

    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      pairsPerRound: Math.min(6, Math.max(3, Number(parsed.pairsPerRound) || DEFAULT_SETTINGS.pairsPerRound)),
      timeLimitSeconds: Math.min(300, Math.max(30, Number(parsed.timeLimitSeconds) || DEFAULT_SETTINGS.timeLimitSeconds)),
      activeLevels: activeLevels.length > 0 ? activeLevels : [1, 2, 3, 4],
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHistory(): GameHistoryRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GameHistoryRecord[]) : [];
  } catch {
    return [];
  }
}

export function appendHistory(record: GameHistoryRecord): GameHistoryRecord[] {
  const existing = loadHistory().filter((item) => item.id !== record.id);
  const next = [record, ...existing].slice(0, 100);
  try {
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(KEYS.HISTORY);
  } catch {
    // Ignore
  }
}

export interface ExportBundle {
  version: number;
  exportedAt: string;
  settings: GameSettings;
  questionBank: MatchingPair[];
}

export function createExportJson(bank: MatchingPair[], settings: GameSettings): string {
  const payload: ExportBundle = {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    questionBank: bank,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportJson(rawText: string): {
  ok: true;
  questionBank: MatchingPair[];
  settings?: Partial<GameSettings>;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawText);
    const items: unknown = Array.isArray(parsed) ? parsed : parsed?.questionBank;

    if (!Array.isArray(items) || items.length === 0) {
      return { ok: false, error: 'JSON must contain a non-empty questionBank array.' };
    }

    const validated: MatchingPair[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i] as Partial<MatchingPair>;
      const level = Number(item.level);
      if (![1, 2, 3, 4].includes(level)) {
        return { ok: false, error: `Item #${i + 1} has an invalid level (must be 1, 2, 3, or 4).` };
      }
      if (!item.leftText && !item.leftDiagram) {
        return { ok: false, error: `Item #${i + 1} is missing left-side text or diagram.` };
      }
      if (!item.rightText && !item.rightDiagram) {
        return { ok: false, error: `Item #${i + 1} is missing right-side text or diagram.` };
      }
      validated.push({
        id: String(item.id || `imported-${Date.now()}-${i}`),
        level: level as LevelNumber,
        leftText: String(item.leftText ?? ''),
        leftSpeech: item.leftSpeech ? String(item.leftSpeech) : undefined,
        leftDiagram: item.leftDiagram,
        leftCustomDiagram: item.leftCustomDiagram,
        rightText: item.rightText ? String(item.rightText) : undefined,
        rightSpeech: item.rightSpeech ? String(item.rightSpeech) : undefined,
        rightDiagram: item.rightDiagram,
        rightCustomDiagram: item.rightCustomDiagram,
        hintVi: String(item.hintVi ?? 'Hãy quan sát kỹ hướng và ký hiệu của vectơ.'),
        hintEn: String(item.hintEn ?? 'Look closely at the vector direction and labels.'),
        explanationEn: String(item.explanationEn ?? 'Check the matching vector concept carefully.'),
        explanationVi: String(item.explanationVi ?? 'Hãy kiểm tra lại khái niệm vectơ tương ứng.'),
        answerKey: String(
          item.answerKey ||
            item.rightText ||
            item.rightDiagram ||
            `ans-${i}`
        ),
        conceptGroup: item.conceptGroup ? String(item.conceptGroup) : undefined,
        isAdvancedCoordinate: Boolean(item.isAdvancedCoordinate),
        isCustom: Boolean(item.isCustom),
      });
    }

    return {
      ok: true,
      questionBank: validated,
      settings: parsed && !Array.isArray(parsed) ? parsed.settings : undefined,
    };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? `Invalid JSON format: ${e.message}` : 'Invalid JSON file.',
    };
  }
}
