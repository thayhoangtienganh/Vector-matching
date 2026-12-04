import { GameSettings, LevelNumber, MatchingPair } from '../types/game';

/** Fisher-Yates shuffle returning a new array */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Selects up to `maxPairs` (capped at 6) pairs for a level, strictly guaranteeing:
 * 1. Unique `answerKey` on the right side (no duplicate or ambiguous answers).
 * 2. Unique `leftText + leftDiagram` on the left side.
 * 3. Unique `conceptGroup` (if specified) so two cards about the exact same concept
 *    do not appear together and confuse students.
 */
export function selectRoundPairs(
  bank: MatchingPair[],
  level: LevelNumber,
  settings: GameSettings,
  excludeIds: Set<string> = new Set()
): MatchingPair[] {
  const targetCount = Math.min(6, Math.max(1, settings.pairsPerRound));

  const eligible = bank.filter((item) => {
    if (item.level !== level) return false;
    if (item.isAdvancedCoordinate && !settings.includeCoordinateAddition) return false;
    return true;
  });

  // Prefer fresh items not in excludeIds first, then fall back if needed
  const fresh = shuffleArray(eligible.filter((p) => !excludeIds.has(p.id)));
  const fallback = shuffleArray(eligible.filter((p) => excludeIds.has(p.id)));
  const orderedPool = [...fresh, ...fallback];

  const picked: MatchingPair[] = [];
  const usedAnswers = new Set<string>();
  const usedPrompts = new Set<string>();
  const usedConcepts = new Set<string>();

  for (const candidate of orderedPool) {
    if (picked.length >= targetCount) break;

    const normAnswer = candidate.answerKey.trim().toLowerCase();
    const normPrompt = `${candidate.leftText.trim().toLowerCase()}|${candidate.leftDiagram ?? ''}`;
    const normConcept = candidate.conceptGroup?.trim().toLowerCase();

    if (usedAnswers.has(normAnswer)) continue;
    if (usedPrompts.has(normPrompt)) continue;
    if (normConcept && usedConcepts.has(normConcept)) continue;

    picked.push(candidate);
    usedAnswers.add(normAnswer);
    usedPrompts.add(normPrompt);
    if (normConcept) usedConcepts.add(normConcept);
  }

  return picked;
}

/**
 * Ensures unique answers when creating a "Review Mistakes Only" round (up to 6 pairs).
 */
export function selectReviewPairs(mistakenPairs: MatchingPair[]): MatchingPair[] {
  const picked: MatchingPair[] = [];
  const usedAnswers = new Set<string>();
  const usedIds = new Set<string>();

  for (const item of shuffleArray(mistakenPairs)) {
    if (picked.length >= 6) break;
    const normAnswer = item.answerKey.trim().toLowerCase();
    if (usedIds.has(item.id) || usedAnswers.has(normAnswer)) continue;
    picked.push(item);
    usedIds.add(item.id);
    usedAnswers.add(normAnswer);
  }
  return picked;
}

/**
 * Scoring rules per specification:
 * - First try (0 prior mistakes on this pair): 10 points
 * - After 1 mistake on this pair: 5 points
 * - After 2+ mistakes on this pair: 2 points
 * - Mistakes never deduct points
 */
export function calculatePairPoints(mistakesOnThisPair: number): number {
  if (mistakesOnThisPair <= 0) return 10;
  if (mistakesOnThisPair === 1) return 5;
  return 2;
}

export function calculateAccuracy(correctPairs: number, mistakes: number): number {
  const attempts = correctPairs + mistakes;
  if (attempts === 0) return 0;
  return Math.round((correctPairs / attempts) * 100);
}

export function getStarRating(
  correctPairs: number,
  totalPairs: number,
  mistakes: number,
  timedOut: boolean
): {
  stars: number;
  messageEn: string;
  messageVi: string;
  celebrate: boolean;
} {
  if (timedOut || correctPairs < totalPairs) {
    return {
      stars: correctPairs >= Math.ceil(totalPairs / 2) ? 1 : 0,
      messageEn: 'Try again!',
      messageVi: 'Hãy thử lại nhé! Bạn làm được mà!',
      celebrate: false,
    };
  }

  const accuracy = calculateAccuracy(correctPairs, mistakes);
  if (accuracy >= 95 && mistakes === 0) {
    return {
      stars: 3,
      messageEn: 'Excellent!',
      messageVi: 'Xuất sắc! Không mắc lỗi nào!',
      celebrate: true,
    };
  }
  if (accuracy >= 85) {
    return {
      stars: 3,
      messageEn: 'Well done!',
      messageVi: 'Làm rất tốt! Rất chính xác!',
      celebrate: true,
    };
  }
  if (accuracy >= 70) {
    return {
      stars: 2,
      messageEn: 'Good job!',
      messageVi: 'Khá lắm! Cố gắng đạt 3 sao nhé!',
      celebrate: false,
    };
  }
  return {
    stars: 1,
    messageEn: 'Keep practicing!',
    messageVi: 'Tiếp tục luyện tập để nhớ chắc hơn nhé!',
    celebrate: false,
  };
}

export function formatTimeMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
