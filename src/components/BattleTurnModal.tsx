import React from 'react';
import { ArrowRight, Crown, Home, RotateCcw, Trophy } from 'lucide-react';
import {
  LEVEL_METADATA,
  LevelNumber,
  RoundOutcome,
  TEAM_COLOR_STYLES,
  TeamScoreState,
} from '../types/game';
import { ConfettiCanvas } from './ConfettiCanvas';

interface BattleTurnModalProps {
  teams: TeamScoreState[];
  lastTeam: TeamScoreState;
  lastOutcome: RoundOutcome;
  nextTeam: TeamScoreState | null;
  nextLevel: LevelNumber | null;
  isBattleFinished: boolean;
  showVietnamese: boolean;
  onContinueNextTurn: () => void;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export const BattleTurnModal: React.FC<BattleTurnModalProps> = ({
  teams,
  lastTeam,
  lastOutcome,
  nextTeam,
  nextLevel,
  isBattleFinished,
  showVietnamese,
  onContinueNextTurn,
  onPlayAgain,
  onGoHome,
}) => {
  const ranked = [...teams].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.mistakeCount !== b.mistakeCount) return a.mistakeCount - b.mistakeCount;
    return a.totalTimeSeconds - b.totalTimeSeconds;
  });

  const topScore = ranked[0]?.score ?? 0;
  const winners = ranked.filter((t) => t.score === topScore);
  const nextStyle = nextTeam ? TEAM_COLOR_STYLES[nextTeam.color] : null;

  return (
    <>
      <ConfettiCanvas active={isBattleFinished} durationMs={4500} />
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-4">
        <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-popIn">
          {/* Header */}
          <div
            className={`px-6 py-6 text-center text-white ${
              isBattleFinished
                ? 'bg-gradient-to-br from-amber-500 via-orange-500 to-purple-600'
                : 'bg-gradient-to-br from-blue-600 to-purple-600'
            }`}
          >
            {isBattleFinished ? (
              <>
                <Crown className="w-12 h-12 text-amber-200 mx-auto mb-2 drop-shadow" />
                <div className="text-xs font-extrabold uppercase tracking-widest opacity-90">
                  Classroom Battle Complete!
                </div>
                <h2 className="mt-1 text-3xl font-extrabold">
                  {winners.length > 1
                    ? `Tie: ${winners.map((w) => w.name).join(' & ')}!`
                    : `${winners[0].name} Wins!`}
                </h2>
                {showVietnamese && (
                  <p className="mt-1 text-sm text-white/90">
                    Chúc mừng đội chiến thắng!
                  </p>
                )}
              </>
            ) : (
              <>
                <div className="text-xs font-extrabold uppercase tracking-widest opacity-90">
                  Turn Complete • {LEVEL_METADATA[lastOutcome.level].shortTitle}
                </div>
                <h2 className="mt-1 text-2xl font-extrabold">
                  {lastTeam.name} earned +{lastOutcome.score} pts!
                </h2>
                <p className="mt-1 text-sm text-white/90">
                  Matched {lastOutcome.correctPairs} pairs • {lastOutcome.mistakes} mistakes
                </p>
              </>
            )}
          </div>

          {/* Live Leaderboard */}
          <div className="p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>Team Leaderboard</span>
              </div>
              <div className="space-y-2">
                {ranked.map((team, idx) => {
                  const style = TEAM_COLOR_STYLES[team.color];
                  return (
                    <div
                      key={team.id}
                      className={`flex items-center justify-between px-4 py-3 rounded-2xl border-2 ${style.softBg} ${style.border}`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold ${
                            idx === 0
                              ? 'bg-amber-400 text-amber-950'
                              : 'bg-white text-slate-700'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className={`w-3 h-3 rounded-full ${style.dot}`} />
                        <div>
                          <div className="font-extrabold text-slate-900 text-sm sm:text-base">
                            {team.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {team.correctCount} matched • {team.mistakeCount} mistakes
                          </div>
                        </div>
                      </div>
                      <div className={`text-xl font-extrabold ${style.text}`}>
                        {team.score} <span className="text-xs font-bold">pts</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Next Turn Preview */}
            {!isBattleFinished && nextTeam && nextLevel && nextStyle && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Up Next
                </div>
                <div className={`text-xl font-extrabold ${nextStyle.text}`}>
                  {nextTeam.name}
                </div>
                <div className="text-xs font-semibold text-slate-600">
                  {LEVEL_METADATA[nextLevel].titleEn}
                </div>
              </div>
            )}

            {/* Buttons */}
            {isBattleFinished ? (
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  onClick={onGoHome}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  <Home className="w-4 h-4" />
                  Home
                </button>
                <button
                  onClick={onPlayAgain}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl font-bold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg transition-all"
                >
                  <RotateCcw className="w-4 h-4" />
                  New Battle
                </button>
              </div>
            ) : (
              <button
                onClick={onContinueNextTurn}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl font-extrabold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/25 transition-all active:scale-95"
              >
                <span>Start {nextTeam?.name}&apos;s Turn</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
