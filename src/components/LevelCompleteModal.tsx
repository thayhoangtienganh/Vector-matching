import React from 'react';
import { ArrowRight, RotateCcw, Star, Trophy, Clock, Target } from 'lucide-react';
import { LEVEL_METADATA, RoundOutcome } from '../types/game';
import { calculateAccuracy, formatTimeMMSS, getStarRating } from '../utils/gameLogic';
import { ConfettiCanvas } from './ConfettiCanvas';

interface LevelCompleteModalProps {
  outcome: RoundOutcome;
  hasNextLevel: boolean;
  showVietnamese: boolean;
  onNextLevel: () => void;
  onRetryLevel: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  outcome,
  hasNextLevel,
  showVietnamese,
  onNextLevel,
  onRetryLevel,
}) => {
  const totalPairs = Math.round(outcome.maxScore / 10);
  const accuracy = calculateAccuracy(outcome.correctPairs, outcome.mistakes);
  const rating = getStarRating(outcome.correctPairs, totalPairs, outcome.mistakes, outcome.timedOut);
  const levelMeta = LEVEL_METADATA[outcome.level];

  const canAdvance = !outcome.timedOut && outcome.correctPairs === totalPairs;

  return (
    <>
      <ConfettiCanvas active={rating.celebrate} />
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-popIn">
          {/* Header Banner */}
          <div
            className={`px-6 pt-7 pb-6 text-center text-white bg-gradient-to-br ${
              outcome.timedOut
                ? 'from-rose-500 to-orange-500'
                : levelMeta.gradient
            }`}
          >
            <div className="text-xs font-bold uppercase tracking-widest opacity-90">
              {outcome.timedOut ? "Time's Up!" : levelMeta.titleEn}
            </div>

            {/* Stars */}
            <div className="mt-3 flex items-center justify-center gap-2">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-10 h-10 transition-transform ${
                    s <= rating.stars
                      ? 'text-amber-300 fill-amber-300 drop-shadow-md scale-110'
                      : 'text-white/30'
                  }`}
                />
              ))}
            </div>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight">{rating.messageEn}</h2>
            {showVietnamese && (
              <p className="mt-1 text-sm font-medium text-white/90">{rating.messageVi}</p>
            )}
          </div>

          {/* Stats Grid */}
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-2xl bg-blue-50 border border-blue-100">
                <Trophy className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                <div className="text-xl font-extrabold text-slate-900">+{outcome.score}</div>
                <div className="text-[11px] font-bold text-slate-500">Points</div>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100">
                <Target className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                <div className="text-xl font-extrabold text-slate-900">{accuracy}%</div>
                <div className="text-[11px] font-bold text-slate-500">Accuracy</div>
              </div>
              <div className="p-3 rounded-2xl bg-purple-50 border border-purple-100">
                <Clock className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                <div className="text-xl font-extrabold text-slate-900">
                  {formatTimeMMSS(outcome.timeUsedSeconds)}
                </div>
                <div className="text-[11px] font-bold text-slate-500">Time</div>
              </div>
            </div>

            <div className="text-center text-sm text-slate-600">
              Matched <strong>{outcome.correctPairs}/{totalPairs}</strong> pairs • Mistakes:{' '}
              <strong>{outcome.mistakes}</strong>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                onClick={onRetryLevel}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart</span>
              </button>

              {canAdvance && (
                <button
                  onClick={onNextLevel}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl font-bold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/25 transition-all active:scale-95"
                >
                  <span>{hasNextLevel ? 'Next Level' : 'View Summary'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
