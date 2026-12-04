import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  AlertCircle,
  GripVertical,
  XCircle,
} from 'lucide-react';
import {
  GameMode,
  GameSettings,
  LEVEL_METADATA,
  LevelNumber,
  MatchingPair,
  MistakeEntry,
  RoundOutcome,
  TEAM_COLOR_STYLES,
  TeamScoreState,
} from '../types/game';
import {
  calculatePairPoints,
  formatTimeMMSS,
  shuffleArray,
} from '../utils/gameLogic';
import {
  playCorrectSound,
  playHintSound,
  playLevelCompleteSound,
  playSelectSound,
  playWrongSound,
  speakEnglish,
} from '../utils/sound';
import { MathRichText } from './MathRichText';
import { VectorDiagram } from './VectorDiagram';

interface MatchingBoardProps {
  pairs: MatchingPair[];
  level: LevelNumber;
  mode: GameMode;
  settings: GameSettings;
  isReviewMode?: boolean;
  currentLevelIndex: number;
  totalLevelsCount: number;
  cumulativeScore: number;
  activeTeam?: TeamScoreState;
  onRoundComplete: (outcome: RoundOutcome) => void;
  onRestartRound: () => void;
}

interface LineCoords {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export const MatchingBoard: React.FC<MatchingBoardProps> = ({
  pairs,
  level,
  mode,
  settings,
  isReviewMode = false,
  currentLevelIndex,
  totalLevelsCount,
  cumulativeScore,
  activeTeam,
  onRoundComplete,
  onRestartRound,
}) => {
  // Independently shuffle left & right columns while avoiding trivial row-for-row alignment
  const { leftCards, rightCards } = useMemo(() => {
    const left = shuffleArray(pairs);
    let right = shuffleArray(pairs);
    if (pairs.length > 1) {
      let guard = 0;
      while (right.every((r, idx) => r.id === left[idx].id) && guard < 10) {
        right = shuffleArray(pairs);
        guard++;
      }
    }
    return { leftCards: left, rightCards: right };
  }, [pairs]);

  const [matchedIds, setMatchedIds] = useState<Set<string>>(() => new Set());
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [wrongFlash, setWrongFlash] = useState<{ leftId: string; rightId: string } | null>(null);
  const [dragInfo, setDragInfo] = useState<{ side: 'left' | 'right'; id: string } | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<{ side: 'left' | 'right'; id: string } | null>(
    null
  );

  const [roundScore, setRoundScore] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [mistakesByPair, setMistakesByPair] = useState<Record<string, number>>({});
  const [recentPointPop, setRecentPointPop] = useState<{ pairId: string; points: number } | null>(
    null
  );
  const [hintPairId, setHintPairId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'correct' | 'wrong' | 'hint';
    title: string;
    detailEn: string;
    detailVi?: string;
  } | null>(null);

  const timerActive = mode !== 'practice' && settings.timerEnabled && !isReviewMode;
  const [secondsLeft, setSecondsLeft] = useState(settings.timeLimitSeconds);
  const startTimeRef = useRef<number>(Date.now());
  const completedRef = useRef(false);
  const wrongTimerRef = useRef<number | null>(null);

  // Refs for SVG connector lines
  const boardRef = useRef<HTMLDivElement | null>(null);
  const leftRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const rightRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [lines, setLines] = useState<LineCoords[]>([]);

  // Reset local state whenever pairs change (new level or restart)
  useEffect(() => {
    setMatchedIds(new Set());
    setSelectedLeftId(null);
    setSelectedRightId(null);
    setWrongFlash(null);
    setDragInfo(null);
    setDragOverTarget(null);
    setRoundScore(0);
    setTotalMistakes(0);
    setMistakesByPair({});
    setRecentPointPop(null);
    setHintPairId(null);
    setFeedback(null);
    setSecondsLeft(settings.timeLimitSeconds);
    startTimeRef.current = Date.now();
    completedRef.current = false;
    setLines([]);
    if (wrongTimerRef.current) {
      window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
  }, [pairs, settings.timeLimitSeconds]);

  // Build outcome helper
  const finishRound = useCallback(
    (
      finalScore: number,
      finalCorrectCount: number,
      finalMistakes: number,
      finalMistakesMap: Record<string, number>,
      timedOut: boolean
    ) => {
      if (completedRef.current) return;
      completedRef.current = true;

      const elapsed = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      const mistakenPairs: MistakeEntry[] = pairs
        .filter((p) => (finalMistakesMap[p.id] || 0) > 0)
        .map((p) => ({ pair: p, mistakesOnPair: finalMistakesMap[p.id] }));

      if (!timedOut) {
        playLevelCompleteSound(settings.soundEnabled);
      }

      onRoundComplete({
        level,
        score: finalScore,
        maxScore: pairs.length * 10,
        correctPairs: finalCorrectCount,
        mistakes: finalMistakes,
        timeUsedSeconds: timerActive
          ? Math.min(settings.timeLimitSeconds, elapsed)
          : elapsed,
        timedOut,
        mistakenPairs,
      });
    },
    [level, onRoundComplete, pairs, settings.soundEnabled, settings.timeLimitSeconds, timerActive]
  );

  // Countdown timer
  useEffect(() => {
    if (!timerActive || completedRef.current) return;
    if (matchedIds.size >= pairs.length && pairs.length > 0) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timerActive, matchedIds.size, pairs.length]);

  // Trigger timeout completion cleanly when secondsLeft hits 0
  useEffect(() => {
    if (timerActive && secondsLeft === 0 && !completedRef.current && matchedIds.size < pairs.length) {
      finishRound(roundScore, matchedIds.size, totalMistakes, mistakesByPair, true);
    }
  }, [
    timerActive,
    secondsLeft,
    matchedIds.size,
    pairs.length,
    finishRound,
    roundScore,
    totalMistakes,
    mistakesByPair,
  ]);

  // Recompute SVG connector line coordinates for matched pairs
  const recomputeLines = useCallback(() => {
    const container = boardRef.current;
    if (!container) return;
    const boardRect = container.getBoundingClientRect();
    const nextLines: LineCoords[] = [];

    matchedIds.forEach((id) => {
      const leftEl = leftRefs.current[id];
      const rightEl = rightRefs.current[id];
      if (!leftEl || !rightEl) return;
      const lr = leftEl.getBoundingClientRect();
      const rr = rightEl.getBoundingClientRect();
      nextLines.push({
        id,
        x1: lr.right - boardRect.left,
        y1: lr.top + lr.height / 2 - boardRect.top,
        x2: rr.left - boardRect.left,
        y2: rr.top + rr.height / 2 - boardRect.top,
      });
    });

    setLines(nextLines);
  }, [matchedIds]);

  useLayoutEffect(() => {
    recomputeLines();
    const container = boardRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => recomputeLines());
    observer.observe(container);
    window.addEventListener('resize', recomputeLines);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', recomputeLines);
    };
  }, [recomputeLines, leftCards, rightCards]);

  // Core match evaluation
  const evaluateMatch = useCallback(
    (leftId: string, rightId: string) => {
      if (completedRef.current) return;
      if (matchedIds.has(leftId) || matchedIds.has(rightId)) return;

      // Clear any previous red shake immediately so cards never lock
      if (wrongTimerRef.current) {
        window.clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = null;
      }
      setWrongFlash(null);

      const leftPair = pairs.find((p) => p.id === leftId);
      if (!leftPair) return;

      if (leftId === rightId) {
        // CORRECT MATCH!
        const priorMistakes = mistakesByPair[leftId] || 0;
        const earned = calculatePairPoints(priorMistakes);
        const nextMatched = new Set(matchedIds);
        nextMatched.add(leftId);
        const nextScore = roundScore + earned;

        setMatchedIds(nextMatched);
        setRoundScore(nextScore);
        setSelectedLeftId(null);
        setSelectedRightId(null);
        setHintPairId((prev) => (prev === leftId ? null : prev));
        setRecentPointPop({ pairId: leftId, points: earned });
        setFeedback({
          type: 'correct',
          title: `Correct! +${earned} pts`,
          detailEn: leftPair.explanationEn,
          detailVi: settings.showVietnamese ? leftPair.explanationVi : undefined,
        });
        playCorrectSound(settings.soundEnabled);

        if (nextMatched.size === pairs.length) {
          window.setTimeout(() => {
            finishRound(nextScore, nextMatched.size, totalMistakes, mistakesByPair, false);
          }, 520);
        }
      } else {
        // WRONG MATCH
        const nextMistakesMap = {
          ...mistakesByPair,
          [leftId]: (mistakesByPair[leftId] || 0) + 1,
        };
        const nextTotalMistakes = totalMistakes + 1;

        setMistakesByPair(nextMistakesMap);
        setTotalMistakes(nextTotalMistakes);
        setWrongFlash({ leftId, rightId });
        setSelectedLeftId(null);
        setSelectedRightId(null);
        setFeedback({
          type: 'wrong',
          title: 'Not a match — try again!',
          detailEn: leftPair.hintEn,
          detailVi: settings.showVietnamese ? leftPair.hintVi : undefined,
        });
        playWrongSound(settings.soundEnabled);

        wrongTimerRef.current = window.setTimeout(() => {
          setWrongFlash(null);
          wrongTimerRef.current = null;
        }, 520);
      }
    },
    [
      finishRound,
      matchedIds,
      mistakesByPair,
      pairs,
      roundScore,
      settings.showVietnamese,
      settings.soundEnabled,
      totalMistakes,
    ]
  );

  // Click handlers (supports selecting Left→Right OR Right→Left)
  const handleLeftClick = (id: string) => {
    if (matchedIds.has(id) || completedRef.current) return;
    if (selectedRightId) {
      evaluateMatch(id, selectedRightId);
    } else if (selectedLeftId === id) {
      setSelectedLeftId(null);
    } else {
      setSelectedLeftId(id);
      playSelectSound(settings.soundEnabled);
    }
  };

  const handleRightClick = (id: string) => {
    if (matchedIds.has(id) || completedRef.current) return;
    if (selectedLeftId) {
      evaluateMatch(selectedLeftId, id);
    } else if (selectedRightId === id) {
      setSelectedRightId(null);
    } else {
      setSelectedRightId(id);
      playSelectSound(settings.soundEnabled);
    }
  };

  // Drag-and-drop handlers
  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    side: 'left' | 'right',
    id: string
  ) => {
    if (matchedIds.has(id) || completedRef.current) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('application/json', JSON.stringify({ side, id }));
    e.dataTransfer.effectAllowed = 'link';
    setDragInfo({ side, id });
    if (side === 'left') {
      setSelectedLeftId(id);
      setSelectedRightId(null);
    } else {
      setSelectedRightId(id);
      setSelectedLeftId(null);
    }
  };

  const handleDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    targetSide: 'left' | 'right',
    targetId: string
  ) => {
    if (matchedIds.has(targetId) || !dragInfo || dragInfo.side === targetSide) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'link';
    if (dragOverTarget?.id !== targetId || dragOverTarget?.side !== targetSide) {
      setDragOverTarget({ side: targetSide, id: targetId });
    }
  };

  const handleDrop = (
    e: React.DragEvent<HTMLDivElement>,
    targetSide: 'left' | 'right',
    targetId: string
  ) => {
    e.preventDefault();
    setDragOverTarget(null);
    if (matchedIds.has(targetId) || completedRef.current) return;

    let payload = dragInfo;
    try {
      const raw = e.dataTransfer.getData('application/json');
      if (raw) payload = JSON.parse(raw);
    } catch {
      // fallback to dragInfo state
    }

    setDragInfo(null);
    if (!payload || payload.side === targetSide) return;

    if (payload.side === 'left' && targetSide === 'right') {
      evaluateMatch(payload.id, targetId);
    } else if (payload.side === 'right' && targetSide === 'left') {
      evaluateMatch(targetId, payload.id);
    }
  };

  const handleDragEnd = () => {
    setDragInfo(null);
    setDragOverTarget(null);
  };

  // Hint button handler
  const handleHint = () => {
    if (!settings.hintsEnabled || completedRef.current) return;
    const targetPair =
      (selectedLeftId && !matchedIds.has(selectedLeftId)
        ? pairs.find((p) => p.id === selectedLeftId)
        : null) || leftCards.find((p) => !matchedIds.has(p.id));

    if (!targetPair) return;

    setHintPairId(targetPair.id);
    setSelectedLeftId(targetPair.id);
    setSelectedRightId(null);
    playHintSound(settings.soundEnabled);
    setFeedback({
      type: 'hint',
      title: 'Hint',
      detailEn: targetPair.hintEn,
      detailVi: settings.showVietnamese ? targetPair.hintVi : undefined,
    });
  };

  const levelMeta = LEVEL_METADATA[level];
  const progressPercent = pairs.length > 0 ? Math.round((matchedIds.size / pairs.length) * 100) : 0;
  const teamTheme = activeTeam ? TEAM_COLOR_STYLES[activeTeam.color] : null;

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-5 py-4 sm:py-6 space-y-4">
      {/* Active Team Banner (Classroom Battle Mode) */}
      {activeTeam && teamTheme && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl border-2 ${teamTheme.softBg} ${teamTheme.border} shadow-sm`}
        >
          <div className="flex items-center gap-3">
            <span className={`w-4 h-4 rounded-full ${teamTheme.dot} ring-4 ring-white`} />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Active Turn • Classroom Battle
              </div>
              <div className={`text-lg font-extrabold ${teamTheme.text}`}>
                {activeTeam.name}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm font-bold text-slate-700">
            <span>Team Total: {activeTeam.score + roundScore} pts</span>
          </div>
        </div>
      )}

      {/* Level Header + HUD */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold border ${
                  isReviewMode
                    ? 'bg-rose-100 text-rose-700 border-rose-200'
                    : levelMeta.badgeColor
                }`}
              >
                {isReviewMode
                  ? 'Mistake Review Round'
                  : `Level ${level} of 4 • Stage ${currentLevelIndex + 1}/${totalLevelsCount}`}
              </span>
              {mode === 'practice' && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  No Time Limit
                </span>
              )}
            </div>
            <h1 className="mt-1.5 text-xl sm:text-2xl font-extrabold text-slate-900">
              {isReviewMode ? 'Review Your Mistaken Pairs' : levelMeta.titleEn}
            </h1>
            <p className="text-sm text-slate-600">
              {isReviewMode
                ? 'Match these concepts again to master them!'
                : levelMeta.descriptionEn}
              {settings.showVietnamese && !isReviewMode && (
                <span className="block sm:inline sm:ml-2 text-blue-600/90 font-medium">
                  ({levelMeta.descriptionVi})
                </span>
              )}
            </p>
          </div>

          {/* Action Buttons: Hint & Restart */}
          <div className="flex items-center gap-2">
            {settings.hintsEnabled && (
              <button
                onClick={handleHint}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 border border-amber-300 transition-all active:scale-95"
              >
                <Lightbulb className="w-4 h-4" />
                <span>Hint</span>
              </button>
            )}
            <button
              onClick={onRestartRound}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all active:scale-95"
              title="Restart this level"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restart</span>
            </button>
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-blue-50/80 border border-blue-100">
            <Trophy className="w-5 h-5 text-blue-600 shrink-0" />
            <div>
              <div className="text-[11px] font-bold uppercase text-blue-600/80">Score</div>
              <div className="text-lg font-extrabold text-slate-900 leading-none">
                {cumulativeScore + roundScore}
                <span className="ml-1 text-xs font-semibold text-blue-600">
                  (+{roundScore})
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-emerald-50/80 border border-emerald-100">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <div className="text-[11px] font-bold uppercase text-emerald-600/80">Matched</div>
              <div className="text-lg font-extrabold text-slate-900 leading-none">
                {matchedIds.size} / {pairs.length}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-rose-50/80 border border-rose-100">
            <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
            <div>
              <div className="text-[11px] font-bold uppercase text-rose-600/80">Mistakes</div>
              <div className="text-lg font-extrabold text-slate-900 leading-none">
                {totalMistakes}
              </div>
            </div>
          </div>

          <div
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border ${
              !timerActive
                ? 'bg-slate-50 border-slate-200'
                : secondsLeft <= 15
                  ? 'bg-rose-100 border-rose-300 animate-pulse'
                  : secondsLeft <= 30
                    ? 'bg-amber-50 border-amber-200'
                    : 'bg-purple-50/80 border-purple-100'
            }`}
          >
            <Clock
              className={`w-5 h-5 shrink-0 ${
                !timerActive
                  ? 'text-slate-400'
                  : secondsLeft <= 15
                    ? 'text-rose-600'
                    : secondsLeft <= 30
                      ? 'text-amber-600'
                      : 'text-purple-600'
              }`}
            />
            <div>
              <div className="text-[11px] font-bold uppercase text-slate-500">Time</div>
              <div className="text-lg font-extrabold text-slate-900 leading-none tabular-nums">
                {timerActive ? formatTimeMMSS(secondsLeft) : '∞'}
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold text-slate-500">
            <span>Level Progress</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Live Feedback / Hint / Explanation Banner */}
      {feedback && (
        <div
          className={`flex items-start gap-3 px-4 py-3 rounded-2xl border shadow-sm animate-popIn ${
            feedback.type === 'correct'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : feedback.type === 'wrong'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
          role="status"
          aria-live="polite"
        >
          {feedback.type === 'correct' ? (
            <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : feedback.type === 'wrong' ? (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          ) : (
            <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div className="text-sm leading-snug">
            <div className="font-extrabold">{feedback.title}</div>
            <div className="font-medium mt-0.5">
              <MathRichText text={feedback.detailEn} />
            </div>
            {feedback.detailVi && (
              <div className="text-xs opacity-85 mt-0.5">
                <MathRichText text={feedback.detailVi} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Instruction Tip */}
      <div className="flex items-center justify-between text-xs sm:text-sm text-slate-500 px-1">
        <span>
          Click a card on the left and its match on the right — or{' '}
          <strong className="text-slate-700">drag &amp; drop</strong> to connect!
        </span>
        {settings.showVietnamese && (
          <span className="hidden md:inline text-blue-600 font-medium">
            Bấm chọn 2 thẻ hoặc kéo thả để ghép cặp
          </span>
        )}
      </div>

      {/* Two-Column Matching Area + SVG Connecting Lines Overlay */}
      <div ref={boardRef} className="relative">
        {/* SVG Connecting Lines (Visible on md+ two-column layout) */}
        <svg
          className="hidden md:block absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible"
          aria-hidden="true"
        >
          {lines.map((line) => {
            const dx = Math.max(40, Math.abs(line.x2 - line.x1) * 0.45);
            const path = `M ${line.x1} ${line.y1} C ${line.x1 + dx} ${line.y1}, ${line.x2 - dx} ${line.y2}, ${line.x2} ${line.y2}`;
            return (
              <g key={line.id}>
                <path
                  d={path}
                  fill="none"
                  stroke="#A7F3D0"
                  strokeWidth="7"
                  strokeLinecap="round"
                  opacity="0.7"
                />
                <path
                  d={path}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle cx={line.x1} cy={line.y1} r="5.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
                <circle cx={line.x2} cy={line.y2} r="5.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
              </g>
            );
          })}
        </svg>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-16 lg:gap-24 items-stretch">
          {/* LEFT COLUMN */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-700 bg-blue-100/80 px-3 py-1 rounded-full">
                Column A • Prompt / Term
              </span>
              <span className="text-xs font-semibold text-slate-400">
                {leftCards.length} cards
              </span>
            </div>

            {leftCards.map((pair) => {
              const isMatched = matchedIds.has(pair.id);
              const isSelected = selectedLeftId === pair.id;
              const isWrong = wrongFlash?.leftId === pair.id;
              const isHinted = hintPairId === pair.id && !isMatched;
              const isDragging = dragInfo?.side === 'left' && dragInfo?.id === pair.id;
              const isDropTarget =
                dragOverTarget?.side === 'left' && dragOverTarget?.id === pair.id;
              const showPop = recentPointPop?.pairId === pair.id;

              return (
                <div
                  key={`left-${pair.id}`}
                  ref={(el) => {
                    leftRefs.current[pair.id] = el;
                  }}
                  draggable={!isMatched}
                  onDragStart={(e) => handleDragStart(e, 'left', pair.id)}
                  onDragOver={(e) => handleDragOver(e, 'left', pair.id)}
                  onDragLeave={() => setDragOverTarget(null)}
                  onDrop={(e) => handleDrop(e, 'left', pair.id)}
                  onDragEnd={handleDragEnd}
                  onClick={() => handleLeftClick(pair.id)}
                  role="button"
                  tabIndex={isMatched ? -1 : 0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleLeftClick(pair.id);
                    }
                  }}
                  aria-pressed={isSelected}
                  aria-disabled={isMatched}
                  className={`relative group rounded-2xl border-2 p-3.5 sm:p-4 transition-all duration-200 select-none ${
                    isMatched
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-sm cursor-default animate-matchPulse'
                      : isWrong
                        ? 'bg-rose-50 border-rose-500 text-rose-950 shadow-md animate-shake cursor-pointer'
                        : isSelected
                          ? 'bg-blue-50 border-blue-600 ring-4 ring-blue-500/20 shadow-lg -translate-y-0.5 cursor-pointer'
                          : isHinted
                            ? 'bg-amber-50 border-amber-400 ring-4 ring-amber-400/25 shadow-md cursor-pointer'
                            : 'bg-white border-slate-200 hover:border-blue-400 hover:shadow-md hover:-translate-y-0.5 cursor-pointer'
                  } ${isDragging ? 'card-dragging' : ''} ${isDropTarget ? 'card-drop-target' : ''}`}
                >
                  {/* Floating +10 / +5 / +2 badge */}
                  {isMatched && showPop && recentPointPop && (
                    <span className="absolute -top-3 right-3 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-600 text-white shadow-md animate-popIn">
                      +{recentPointPop.points} pts
                    </span>
                  )}

                  <div className="flex items-center gap-3">
                    {!isMatched ? (
                      <GripVertical className="w-4 h-4 text-slate-300 group-hover:text-blue-400 shrink-0 hidden sm:block" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    )}

                    <div className="flex-1 min-w-0">
                      {pair.leftDiagram ? (
                        <VectorDiagram
                          preset={pair.leftDiagram}
                          customData={pair.leftCustomDiagram}
                        />
                      ) : null}

                      {pair.leftText && (
                        <div
                          className={`text-base sm:text-lg font-bold text-slate-900 ${
                            pair.leftDiagram ? 'mt-2 text-center' : ''
                          }`}
                        >
                          <MathRichText text={pair.leftText} />
                        </div>
                      )}
                    </div>

                    {/* Pronunciation Listen Button */}
                    {pair.leftSpeech && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakEnglish(pair.leftSpeech!);
                        }}
                        className="p-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200/80 transition-colors shrink-0"
                        title="Listen (English pronunciation)"
                        aria-label={`Listen to ${pair.leftSpeech}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-purple-700 bg-purple-100/80 px-3 py-1 rounded-full">
                Column B • Match / Illustration
              </span>
              <span className="text-xs font-semibold text-slate-400">
                {rightCards.length} cards
              </span>
            </div>

            {rightCards.map((pair) => {
              const isMatched = matchedIds.has(pair.id);
              const isSelected = selectedRightId === pair.id;
              const isWrong = wrongFlash?.rightId === pair.id;
              const isDragging = dragInfo?.side === 'right' && dragInfo?.id === pair.id;
              const isDropTarget =
                dragOverTarget?.side === 'right' && dragOverTarget?.id === pair.id;

              return (
                <div
                  key={`right-${pair.id}`}
                  ref={(el) => {
                    rightRefs.current[pair.id] = el;
                  }}
                  draggable={!isMatched}
                  onDragStart={(e) => handleDragStart(e, 'right', pair.id)}
                  onDragOver={(e) => handleDragOver(e, 'right', pair.id)}
                  onDragLeave={() => setDragOverTarget(null)}
                  onDrop={(e) => handleDrop(e, 'right', pair.id)}
                  onDragEnd={handleDragEnd}
                  onClick={() => handleRightClick(pair.id)}
                  role="button"
                  tabIndex={isMatched ? -1 : 0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleRightClick(pair.id);
                    }
                  }}
                  aria-pressed={isSelected}
                  aria-disabled={isMatched}
                  className={`relative group rounded-2xl border-2 p-3.5 sm:p-4 transition-all duration-200 select-none ${
                    isMatched
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-sm cursor-default animate-matchPulse'
                      : isWrong
                        ? 'bg-rose-50 border-rose-500 text-rose-950 shadow-md animate-shake cursor-pointer'
                        : isSelected
                          ? 'bg-purple-50 border-purple-600 ring-4 ring-purple-500/20 shadow-lg -translate-y-0.5 cursor-pointer'
                          : 'bg-white border-slate-200 hover:border-purple-400 hover:shadow-md hover:-translate-y-0.5 cursor-pointer'
                  } ${isDragging ? 'card-dragging' : ''} ${isDropTarget ? 'card-drop-target' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    {isMatched ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <GripVertical className="w-4 h-4 text-slate-300 group-hover:text-purple-400 shrink-0 hidden sm:block" />
                    )}

                    <div className="flex-1 min-w-0">
                      {pair.rightDiagram ? (
                        <VectorDiagram
                          preset={pair.rightDiagram}
                          customData={pair.rightCustomDiagram}
                        />
                      ) : null}

                      {pair.rightText && (
                        <div
                          className={`text-base sm:text-lg font-bold text-slate-900 ${
                            pair.rightDiagram ? 'mt-2 text-center' : ''
                          }`}
                        >
                          <MathRichText text={pair.rightText} />
                        </div>
                      )}
                    </div>

                    {pair.rightSpeech && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakEnglish(pair.rightSpeech!);
                        }}
                        className="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-600 border border-purple-200/80 transition-colors shrink-0"
                        title="Listen (English pronunciation)"
                        aria-label={`Listen to ${pair.rightSpeech}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
