import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Home,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  Trophy,
  Volume2,
} from 'lucide-react';
import { GameMode, MistakeEntry, RoundOutcome } from '../types/game';
import { calculateAccuracy, formatTimeMMSS, getStarRating } from '../utils/gameLogic';
import { speakEnglish } from '../utils/sound';
import { ConfettiCanvas } from './ConfettiCanvas';
import { MathRichText } from './MathRichText';
import { VectorDiagram } from './VectorDiagram';

interface SummaryScreenProps {
  mode: GameMode;
  outcomes: RoundOutcome[];
  showVietnamese: boolean;
  onPlayAllAgain: () => void;
  onReviewMistakes: () => void;
  onGoHome: () => void;
}

export const SummaryScreen: React.FC<SummaryScreenProps> = ({
  mode,
  outcomes,
  showVietnamese,
  onPlayAllAgain,
  onReviewMistakes,
  onGoHome,
}) => {
  const totalScore = outcomes.reduce((acc, o) => acc + o.score, 0);
  const totalCorrect = outcomes.reduce((acc, o) => acc + o.correctPairs, 0);
  const totalMistakes = outcomes.reduce((acc, o) => acc + o.mistakes, 0);
  const totalPairsExpected = outcomes.reduce((acc, o) => acc + Math.round(o.maxScore / 10), 0);
  const totalTime = outcomes.reduce((acc, o) => acc + o.timeUsedSeconds, 0);
  const accuracy = calculateAccuracy(totalCorrect, totalMistakes);
  const anyTimedOut = outcomes.some((o) => o.timedOut);

  const rating = getStarRating(totalCorrect, totalPairsExpected, totalMistakes, anyTimedOut);

  // Deduplicate mistaken pairs across all rounds
  const mistakenMap = new Map<string, MistakeEntry>();
  outcomes.forEach((o) => {
    o.mistakenPairs.forEach((entry) => {
      const existing = mistakenMap.get(entry.pair.id);
      if (existing) {
        existing.mistakesOnPair += entry.mistakesOnPair;
      } else {
        mistakenMap.set(entry.pair.id, { ...entry });
      }
    });
  });
  const mistakenList = Array.from(mistakenMap.values());

  return (
    <>
      <ConfettiCanvas active={rating.celebrate} durationMs={4000} />
      <div className="max-w-4xl mx-auto px-3 sm:px-5 py-6 sm:py-8 space-y-6">
        {/* Hero Score Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden animate-popIn">
          <div className="px-6 py-8 text-center text-white bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700">
            <div className="text-xs font-extrabold uppercase tracking-widest opacity-85">
              {mode === 'practice' ? 'Practice Complete' : 'Challenge Complete'}
            </div>

            <div className="mt-3 flex items-center justify-center gap-2.5">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-11 h-11 ${
                    s <= rating.stars
                      ? 'text-amber-300 fill-amber-300 drop-shadow-md scale-110'
                      : 'text-white/25'
                  }`}
                />
              ))}
            </div>

            <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold">{rating.messageEn}</h1>
            {showVietnamese && (
              <p className="mt-1 text-sm sm:text-base text-blue-100">{rating.messageVi}</p>
            )}
          </div>

          {/* Metrics Grid */}
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100">
                <Trophy className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                <div className="text-2xl font-extrabold text-slate-900">{totalScore}</div>
                <div className="text-xs font-bold text-slate-500">Total Score</div>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                <div className="text-2xl font-extrabold text-slate-900">{totalCorrect}</div>
                <div className="text-xs font-bold text-slate-500">Correct Pairs</div>
              </div>
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100">
                <AlertTriangle className="w-5 h-5 text-rose-500 mx-auto mb-1" />
                <div className="text-2xl font-extrabold text-slate-900">{totalMistakes}</div>
                <div className="text-xs font-bold text-slate-500">Mistakes</div>
              </div>
              <div className="p-4 rounded-2xl bg-purple-50 border border-purple-100">
                <Target className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                <div className="text-2xl font-extrabold text-slate-900">{accuracy}%</div>
                <div className="text-xs font-bold text-slate-500">Accuracy</div>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100 col-span-2 sm:col-span-1">
                <Clock className="w-5 h-5 text-amber-600 mx-auto mb-1" />
                <div className="text-2xl font-extrabold text-slate-900">
                  {formatTimeMMSS(totalTime)}
                </div>
                <div className="text-xs font-bold text-slate-500">Total Time</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={onPlayAllAgain}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-extrabold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/20 transition-all active:scale-95"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again (All Levels)</span>
              </button>

              {mistakenList.length > 0 && (
                <button
                  onClick={onReviewMistakes}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-extrabold text-amber-900 bg-amber-300 hover:bg-amber-200 border border-amber-400 shadow-md transition-all active:scale-95"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Review Mistakes Only ({mistakenList.length})</span>
                </button>
              )}

              <button
                onClick={onGoHome}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mistaken Concepts / Vocabulary Review List */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                {mistakenList.length > 0
                  ? 'Concepts to Review'
                  : 'Perfect Mastery — Zero Mistakes!'}
              </h2>
              {showVietnamese && (
                <p className="text-sm text-slate-500">
                  {mistakenList.length > 0
                    ? 'Danh sách từ vựng và kiến thức bạn còn nhầm lẫn để ôn lại'
                    : 'Tuyệt vời! Bạn không nhầm lẫn câu nào trong suốt lượt chơi!'}
                </p>
              )}
            </div>
          </div>

          {mistakenList.length === 0 ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center text-emerald-800 font-bold">
              You matched every single vector concept accurately on the first try!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {mistakenList.map(({ pair, mistakesOnPair }) => (
                <div
                  key={pair.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-rose-100 text-rose-700">
                      Level {pair.level} • Missed {mistakesOnPair}×
                    </span>
                    {(pair.leftSpeech || pair.rightSpeech) && (
                      <button
                        onClick={() => speakEnglish(pair.leftSpeech || pair.rightSpeech || '')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs font-bold hover:bg-blue-200 transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Listen
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                      {pair.leftDiagram && (
                        <VectorDiagram
                          preset={pair.leftDiagram}
                          customData={pair.leftCustomDiagram}
                          compact
                        />
                      )}
                      {pair.leftText && (
                        <div className="font-bold text-slate-900 text-sm">
                          <MathRichText text={pair.leftText} />
                        </div>
                      )}
                    </div>

                    <div className="text-center text-xs font-extrabold text-emerald-600">
                      ↓ Correct Match ↓
                    </div>

                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                      {pair.rightDiagram && (
                        <VectorDiagram
                          preset={pair.rightDiagram}
                          customData={pair.rightCustomDiagram}
                          compact
                        />
                      )}
                      {pair.rightText && (
                        <div className="font-bold text-emerald-900 text-sm">
                          <MathRichText text={pair.rightText} />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 pt-1">
                    <div>
                      <MathRichText text={pair.explanationEn} />
                    </div>
                    {showVietnamese && (
                      <div className="text-blue-700 mt-0.5">
                        <MathRichText text={pair.explanationVi} />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
