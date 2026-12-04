export type LevelNumber = 1 | 2 | 3 | 4;

export type GameMode = 'practice' | 'challenge' | 'battle';

export type DiagramPresetId =
  | 'equal-vectors'
  | 'opposite-vectors'
  | 'zero-vector'
  | 'initial-point'
  | 'terminal-point'
  | 'magnitude'
  | 'parallel-vectors'
  | 'same-direction'
  | 'add-two-vectors'
  | 'resultant-vector'
  | 'triangle-rule'
  | 'parallelogram-rule'
  | 'parallelogram-abcd'
  | 'subtract-two-vectors'
  | 'find-opposite-vector'
  | 'reverse-direction'
  | 'add-opposite-vector'
  | 'custom';

export interface CustomVectorArrow {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  label: string;
  dashed?: boolean;
}

export interface CustomDiagramData {
  vectors: CustomVectorArrow[];
  caption?: string;
  uploadedImageDataUrl?: string;
}

export interface MatchingPair {
  id: string;
  level: LevelNumber;
  leftText: string;
  leftSpeech?: string;
  leftDiagram?: DiagramPresetId;
  leftCustomDiagram?: CustomDiagramData;
  rightText?: string;
  rightSpeech?: string;
  rightDiagram?: DiagramPresetId;
  rightCustomDiagram?: CustomDiagramData;
  hintVi: string;
  hintEn: string;
  explanationEn: string;
  explanationVi: string;
  /** Canonical answer identity to guarantee zero duplicate answers in a round */
  answerKey: string;
  /** Optional concept group to prevent confusing overlapping concepts in the same round */
  conceptGroup?: string;
  /** True for optional Level 3 coordinate-based vector addition */
  isAdvancedCoordinate?: boolean;
  isCustom?: boolean;
}

export interface GameSettings {
  pairsPerRound: number; // 3..6
  timeLimitSeconds: number; // default 120
  timerEnabled: boolean;
  soundEnabled: boolean;
  hintsEnabled: boolean;
  showVietnamese: boolean;
  activeLevels: LevelNumber[];
  includeCoordinateAddition: boolean;
  bilingualGuide: boolean;
}

export type TeamColorKey = 'blue' | 'purple' | 'amber' | 'mint';

export interface TeamConfig {
  id: string;
  name: string;
  color: TeamColorKey;
}

export interface TeamScoreState extends TeamConfig {
  score: number;
  correctCount: number;
  mistakeCount: number;
  turnsPlayed: number;
  totalTimeSeconds: number;
}

export interface BattleConfig {
  teams: TeamConfig[];
  levels: LevelNumber[];
}

export interface MistakeEntry {
  pair: MatchingPair;
  mistakesOnPair: number;
}

export interface RoundOutcome {
  level: LevelNumber;
  score: number;
  maxScore: number;
  correctPairs: number;
  mistakes: number;
  timeUsedSeconds: number;
  timedOut: boolean;
  mistakenPairs: MistakeEntry[];
}

export interface GameHistoryRecord {
  id: string;
  playerName?: string;
  playerClass?: string;
  dateIso: string;
  mode: GameMode;
  levelsPlayed: LevelNumber[];
  totalScore: number;
  correctPairs: number;
  mistakes: number;
  accuracyPercent: number;
  timeSeconds: number;
  stars: number;
  winnerTeamName?: string;
  teamSummary?: Array<{ name: string; score: number; color: TeamColorKey }>;
}

export interface LevelMeta {
  level: LevelNumber;
  shortTitle: string;
  titleEn: string;
  titleVi: string;
  descriptionEn: string;
  descriptionVi: string;
  badgeColor: string;
  gradient: string;
}

export const LEVEL_METADATA: Record<LevelNumber, LevelMeta> = {
  1: {
    level: 1,
    shortTitle: 'Vocabulary',
    titleEn: 'Level 1: Vector Vocabulary',
    titleVi: 'Cấp độ 1: Từ vựng về vectơ',
    descriptionEn: 'Match English math terms with their Vietnamese meanings.',
    descriptionVi: 'Ghép thuật ngữ toán học tiếng Anh với nghĩa tiếng Việt tương ứng.',
    badgeColor: 'bg-blue-100 text-blue-700 border-blue-200',
    gradient: 'from-blue-600 to-indigo-600',
  },
  2: {
    level: 2,
    shortTitle: 'Concepts',
    titleEn: 'Level 2: Understanding Vectors',
    titleVi: 'Cấp độ 2: Hiểu khái niệm vectơ',
    descriptionEn: 'Match vector diagrams and terms with English concepts & definitions.',
    descriptionVi: 'Ghép hình ảnh minh họa và thuật ngữ với khái niệm, định nghĩa tiếng Anh.',
    badgeColor: 'bg-purple-100 text-purple-700 border-purple-200',
    gradient: 'from-purple-600 to-violet-600',
  },
  3: {
    level: 3,
    shortTitle: 'Addition',
    titleEn: 'Level 3: Vector Addition',
    titleVi: 'Cấp độ 3: Phép cộng hai vectơ',
    descriptionEn: 'Apply the triangle rule, parallelogram rule, and addition statements.',
    descriptionVi: 'Áp dụng quy tắc ba điểm, hình bình hành và câu mô tả phép cộng vectơ.',
    badgeColor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    gradient: 'from-emerald-500 to-teal-600',
  },
  4: {
    level: 4,
    shortTitle: 'Subtraction',
    titleEn: 'Level 4: Vector Subtraction',
    titleVi: 'Cấp độ 4: Phép trừ hai vectơ',
    descriptionEn: 'Subtract vectors by adding the opposite vector.',
    descriptionVi: 'Thực hiện phép trừ vectơ bằng cách cộng với vectơ đối.',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    gradient: 'from-amber-500 to-orange-500',
  },
};

export const TEAM_COLOR_STYLES: Record<
  TeamColorKey,
  {
    label: string;
    bg: string;
    softBg: string;
    border: string;
    text: string;
    ring: string;
    dot: string;
    hex: string;
  }
> = {
  blue: {
    label: 'Royal Blue',
    bg: 'bg-blue-600',
    softBg: 'bg-blue-50',
    border: 'border-blue-300',
    text: 'text-blue-700',
    ring: 'ring-blue-500',
    dot: 'bg-blue-500',
    hex: '#2563EB',
  },
  purple: {
    label: 'Vivid Purple',
    bg: 'bg-purple-600',
    softBg: 'bg-purple-50',
    border: 'border-purple-300',
    text: 'text-purple-700',
    ring: 'ring-purple-500',
    dot: 'bg-purple-500',
    hex: '#7C3AED',
  },
  amber: {
    label: 'Sunny Gold',
    bg: 'bg-amber-500',
    softBg: 'bg-amber-50',
    border: 'border-amber-300',
    text: 'text-amber-700',
    ring: 'ring-amber-500',
    dot: 'bg-amber-500',
    hex: '#F59E0B',
  },
  mint: {
    label: 'Fresh Mint',
    bg: 'bg-emerald-500',
    softBg: 'bg-emerald-50',
    border: 'border-emerald-300',
    text: 'text-emerald-700',
    ring: 'ring-emerald-500',
    dot: 'bg-emerald-500',
    hex: '#10B981',
  },
};
