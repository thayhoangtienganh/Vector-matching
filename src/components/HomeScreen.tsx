import React, { useState } from 'react';
import {
  BookOpen,
  Flame,
  GraduationCap,
  HelpCircle,
  Play,
  Settings2,
  Sparkles,
  Users,
  Volume2,
  CheckCircle2,
} from 'lucide-react';
import {
  GameMode,
  GameSettings,
  LEVEL_METADATA,
  LevelNumber,
  MatchingPair,
} from '../types/game';
import { speakEnglish } from '../utils/sound';
import { VectorDiagram } from './VectorDiagram';

interface HomeScreenProps {
  settings: GameSettings;
  bank: MatchingPair[];
  onStartGame: (mode: GameMode, startLevel?: LevelNumber) => void;
  onOpenBattleSetup: () => void;
  onOpenTeacherMode: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  settings,
  bank,
  onStartGame,
  onOpenBattleSetup,
  onOpenTeacherMode,
}) => {
  const [selectedMode, setSelectedMode] = useState<'practice' | 'challenge'>('practice');
  const [showGuide, setShowGuide] = useState(false);

  const countByLevel = (lvl: LevelNumber) =>
    bank.filter((p) => p.level === lvl && (!p.isAdvancedCoordinate || settings.includeCoordinateAddition))
      .length;

  const activeBankCount = ([1, 2, 3, 4] as LevelNumber[]).reduce(
    (sum, lvl) => sum + countByLevel(lvl),
    0
  );

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-5 py-6 sm:py-8 space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 text-white shadow-xl shadow-blue-900/15 p-6 sm:p-9">
        {/* Decorative background geometry */}
        <div
          className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -left-12 -bottom-16 w-64 h-64 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs sm:text-sm font-bold">
              <GraduationCap className="w-4 h-4 text-amber-300" />
              <span>Grade 12 GDNN–GDTX • A1–A2 Math in English</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Vector Matching
              <span className="block text-amber-300 text-2xl sm:text-3xl mt-1">
                Learn Vectors in English!
              </span>
            </h1>

            <p className="text-sm sm:text-base text-blue-100 max-w-xl leading-relaxed">
              Match vector terms, diagrams, addition rules, and subtraction rules across 4 interactive
              levels. Listen to English pronunciation and practice at your own pace!
              {settings.showVietnamese && (
                <span className="block mt-1.5 text-white/90 font-medium">
                  Ôn tập từ vựng, khái niệm, phép cộng và phép trừ vectơ bằng tiếng Anh trực quan, dễ hiểu.
                </span>
              )}
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onStartGame(selectedMode)}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl font-extrabold text-base text-slate-900 bg-amber-300 hover:bg-amber-200 shadow-lg shadow-amber-900/20 transition-all active:scale-95"
              >
                <Play className="w-5 h-5 fill-slate-900" />
                <span>Start Game</span>
              </button>

              <button
                onClick={onOpenBattleSetup}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl font-bold text-sm sm:text-base text-white bg-white/15 hover:bg-white/25 border border-white/25 backdrop-blur-sm transition-all active:scale-95"
              >
                <Users className="w-5 h-5 text-emerald-300" />
                <span>Classroom Battle</span>
              </button>

              <button
                onClick={() => setShowGuide((s) => !s)}
                className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl font-bold text-sm text-blue-100 hover:text-white hover:bg-white/10 transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
                <span>How to Play</span>
              </button>
            </div>
          </div>

          {/* Interactive Vector Preview Card */}
          <div className="lg:col-span-5">
            <div className="bg-white/95 text-slate-800 rounded-3xl p-4 shadow-2xl border border-white/60 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-purple-700 bg-purple-100 px-2.5 py-1 rounded-full">
                  Interactive Preview
                </span>
                <button
                  onClick={() => speakEnglish('Use the parallelogram rule. Vector A B plus vector A D equals vector A C.')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Listen
                </button>
              </div>
              <VectorDiagram preset="parallelogram-rule" />
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 px-1">
                <span>Parallelogram Rule</span>
                <span className="text-emerald-600">4 Levels • {activeBankCount} Cards</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bilingual How-to-Play Panel */}
      {showGuide && (
        <section className="bg-white rounded-3xl border-2 border-blue-200 p-5 sm:p-6 shadow-sm animate-popIn">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-blue-600" />
              How to Play {settings.showVietnamese ? '• Hướng dẫn chơi' : ''}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 space-y-1">
              <div className="font-extrabold text-blue-800">1. Match Pairs</div>
              <p className="text-slate-700">
                Click one card in Column A and its matching card in Column B — or drag and drop one
                card onto the other.
              </p>
              {settings.showVietnamese && (
                <p className="text-xs text-blue-700/90 pt-1">
                  Bấm chọn 1 thẻ bên trái và 1 thẻ tương ứng bên phải, hoặc kéo thả để ghép cặp.
                </p>
              )}
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 space-y-1">
              <div className="font-extrabold text-emerald-800">2. Earn Points</div>
              <p className="text-slate-700">
                1st try: <strong>+10 pts</strong> • After 1 mistake: <strong>+5 pts</strong> •
                After 2+ mistakes: <strong>+2 pts</strong>. No points are deducted!
              </p>
              {settings.showVietnamese && (
                <p className="text-xs text-emerald-700/90 pt-1">
                  Đúng lần đầu +10đ, sau 1 lần sai +5đ, sau nhiều lần sai +2đ. Không trừ điểm!
                </p>
              )}
            </div>
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100 space-y-1">
              <div className="font-extrabold text-amber-800">3. Listen &amp; Use Hints</div>
              <p className="text-slate-700">
                Click the speaker icon to hear English pronunciation. Click <strong>Hint</strong>{' '}
                whenever you need help.
              </p>
              {settings.showVietnamese && (
                <p className="text-xs text-amber-800/90 pt-1">
                  Bấm biểu tượng loa để nghe phát âm tiếng Anh. Bấm Hint để xem gợi ý.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Game Modes Selector */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Choose Game Mode</h2>
            {settings.showVietnamese && (
              <p className="text-sm text-slate-500">Chọn chế độ luyện tập, thử thách hoặc thi đấu trên lớp</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Practice Mode */}
          <div
            onClick={() => setSelectedMode('practice')}
            className={`rounded-3xl p-5 border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
              selectedMode === 'practice'
                ? 'bg-emerald-50/90 border-emerald-500 shadow-lg shadow-emerald-500/10'
                : 'bg-white border-slate-200 hover:border-emerald-300 hover:shadow-md'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
                  <BookOpen className="w-6 h-6" />
                </div>
                {selectedMode === 'practice' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-600 text-white">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Selected
                  </span>
                )}
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Practice Mode</h3>
                {settings.showVietnamese && (
                  <div className="text-xs font-bold text-emerald-700">Chế độ luyện tập</div>
                )}
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  No time limit. Use hints, listen to pronunciation, and retry mistaken pairs freely.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onStartGame('practice');
              }}
              className="w-full py-2.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
            >
              Play Practice
            </button>
          </div>

          {/* Challenge Mode */}
          <div
            onClick={() => setSelectedMode('challenge')}
            className={`rounded-3xl p-5 border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
              selectedMode === 'challenge'
                ? 'bg-purple-50/90 border-purple-500 shadow-lg shadow-purple-500/10'
                : 'bg-white border-slate-200 hover:border-purple-300 hover:shadow-md'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center shadow-md shadow-purple-500/20">
                  <Flame className="w-6 h-6" />
                </div>
                {selectedMode === 'challenge' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-purple-600 text-white">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Selected
                  </span>
                )}
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Challenge Mode</h3>
                {settings.showVietnamese && (
                  <div className="text-xs font-bold text-purple-700">Chế độ thử thách</div>
                )}
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Beat the {settings.timerEnabled ? `${settings.timeLimitSeconds}s` : 'optional'}{' '}
                  timer, aim for 100% accuracy, and earn 3 stars!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onStartGame('challenge');
              }}
              className="w-full py-2.5 rounded-xl font-bold text-sm text-white bg-purple-600 hover:bg-purple-700 transition-colors"
            >
              Play Challenge
            </button>
          </div>

          {/* Classroom Battle Mode */}
          <div
            onClick={onOpenBattleSetup}
            className="rounded-3xl p-5 border-2 border-amber-200 bg-gradient-to-br from-amber-50/80 to-orange-50/70 hover:border-amber-400 hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/25">
                  <Users className="w-6 h-6" />
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-200/80 text-amber-900">
                  2–4 Teams
                </span>
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Classroom Battle</h3>
                {settings.showVietnamese && (
                  <div className="text-xs font-bold text-amber-700">Chế độ thi đấu trên lớp</div>
                )}
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Split the class into 2–4 custom teams, compete turn by turn, and crown the winner!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenBattleSetup();
              }}
              className="w-full py-2.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 transition-colors"
            >
              Setup Teams
            </button>
          </div>
        </div>
      </section>

      {/* 4 Levels Overview */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              4 Progressive Levels
            </h2>
            {settings.showVietnamese && (
              <p className="text-sm text-slate-500">
                Chọn bất kỳ cấp độ nào để bắt đầu nhanh ({settings.pairsPerRound} cặp/màn)
              </p>
            )}
          </div>
          <button
            onClick={onOpenTeacherMode}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 transition-colors"
          >
            <Settings2 className="w-4 h-4" />
            <span>Teacher Mode &amp; Settings</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {([1, 2, 3, 4] as LevelNumber[]).map((lvl) => {
            const meta = LEVEL_METADATA[lvl];
            const isEnabled = settings.activeLevels.includes(lvl);
            const cardCount = countByLevel(lvl);
            return (
              <button
                key={lvl}
                onClick={() => onStartGame(selectedMode, lvl)}
                className={`group text-left rounded-3xl p-5 bg-white border-2 transition-all hover:-translate-y-1 hover:shadow-lg flex flex-col justify-between gap-4 ${
                  isEnabled
                    ? 'border-slate-200 hover:border-blue-400'
                    : 'border-dashed border-slate-300 opacity-65'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-extrabold border ${meta.badgeColor}`}
                    >
                      Level {lvl}
                    </span>
                    <span className="text-xs font-bold text-slate-400">{cardCount} items</span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {meta.shortTitle}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{meta.descriptionEn}</p>
                  {settings.showVietnamese && (
                    <p className="text-xs text-blue-600/85 font-medium">{meta.titleVi}</p>
                  )}
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-600 group-hover:translate-x-1 transition-transform">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Start from Level {lvl} →</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
