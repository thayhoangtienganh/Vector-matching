import React, { useCallback, useEffect, useState } from 'react';
import {
  BattleConfig,
  GameHistoryRecord,
  GameMode,
  GameSettings,
  LevelNumber,
  MatchingPair,
  RoundOutcome,
  TeamScoreState,
} from './types/game';
import {
  appendHistory,
  clearHistory,
  loadHistory,
  loadPlayerClass,
  loadPlayerName,
  loadQuestionBank,
  loadSettings,
  resetQuestionBank,
  savePlayerClass,
  savePlayerName,
  saveQuestionBank,
  saveSettings,
} from './utils/storage';
import {
  clearDatabasePlays,
  DatabaseStatus,
  fetchDatabasePlays,
  savePlayToDatabase,
} from './utils/api';
import {
  calculateAccuracy,
  getStarRating,
  selectReviewPairs,
  selectRoundPairs,
} from './utils/gameLogic';
import { TopBar } from './components/TopBar';
import { HomeScreen } from './components/HomeScreen';
import { MatchingBoard } from './components/MatchingBoard';
import { LevelCompleteModal } from './components/LevelCompleteModal';
import { SummaryScreen } from './components/SummaryScreen';
import { BattleSetupModal } from './components/BattleSetupModal';
import { BattleTurnModal } from './components/BattleTurnModal';
import { TeacherMode } from './components/TeacherMode';
import { StudentInfoModal } from './components/StudentInfoModal';

type AppView = 'home' | 'game' | 'summary' | 'teacher';

interface BattleSession {
  teams: TeamScoreState[];
  levels: LevelNumber[];
  levelIdx: number;
  teamIdx: number;
  usedIdsInCurrentLevel: Set<string>;
}

export const App: React.FC = () => {
  const [bank, setBank] = useState<MatchingPair[]>(() => loadQuestionBank());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [history, setHistory] = useState<GameHistoryRecord[]>(() => loadHistory());
  const [playerName, setPlayerName] = useState<string>(() => loadPlayerName());
  const [playerClass, setPlayerClass] = useState<string>(() => loadPlayerClass());
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [pendingStartRequest, setPendingStartRequest] = useState<{
    mode: GameMode;
    startFromLevel?: LevelNumber;
  } | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [dbStatus, setDbStatus] = useState<DatabaseStatus>({
    connected: false,
    driver: 'local',
  });

  const syncHistoryFromDatabase = useCallback(async () => {
    const { status, plays } = await fetchDatabasePlays();
    setDbStatus(status);
    if (plays) {
      setHistory(plays);
    }
  }, []);

  useEffect(() => {
    syncHistoryFromDatabase();
  }, [syncHistoryFromDatabase]);

  const persistGameRecord = useCallback(async (record: GameHistoryRecord) => {
    const localUpdated = appendHistory(record);
    setHistory(localUpdated);
    const result = await savePlayToDatabase(record);
    if (result.saved) {
      setDbStatus({ connected: true, driver: result.driver });
      const { plays } = await fetchDatabasePlays();
      if (plays) setHistory(plays);
    }
  }, []);

  const [view, setView] = useState<AppView>('home');
  const [mode, setMode] = useState<GameMode>('practice');
  const [showBattleSetup, setShowBattleSetup] = useState(false);

  // Solo (Practice / Challenge / Review) session state
  const [levelQueue, setLevelQueue] = useState<LevelNumber[]>([1, 2, 3, 4]);
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [currentPairs, setCurrentPairs] = useState<MatchingPair[]>([]);
  const [roundNonce, setRoundNonce] = useState(0);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [sessionOutcomes, setSessionOutcomes] = useState<RoundOutcome[]>([]);
  const [pendingLevelOutcome, setPendingLevelOutcome] = useState<RoundOutcome | null>(null);

  // Classroom Battle session state
  const [battle, setBattle] = useState<BattleSession | null>(null);
  const [pendingBattleTurn, setPendingBattleTurn] = useState<{
    lastTeam: TeamScoreState;
    lastOutcome: RoundOutcome;
    nextTeam: TeamScoreState | null;
    nextLevel: LevelNumber | null;
    isFinished: boolean;
  } | null>(null);

  const handleUpdateBank = useCallback((next: MatchingPair[]) => {
    setBank(next);
    saveQuestionBank(next);
  }, []);

  const handleResetBank = useCallback(() => {
    const fresh = resetQuestionBank();
    setBank(fresh);
  }, []);

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const handleClearHistory = useCallback(() => {
    clearHistory();
    setHistory([]);
    clearDatabasePlays().catch(() => {});
  }, []);

  const launchSoloGameNow = useCallback(
    (chosenMode: GameMode, startFromLevel?: LevelNumber) => {
      const baseQueue: LevelNumber[] =
        settings.activeLevels.length > 0 ? [...settings.activeLevels] : [1, 2, 3, 4];

      let queue = baseQueue;
      if (startFromLevel) {
        if (baseQueue.includes(startFromLevel)) {
          queue = baseQueue.slice(baseQueue.indexOf(startFromLevel));
        } else {
          queue = [startFromLevel];
        }
      }

      const firstLevel = queue[0];
      const pairs = selectRoundPairs(bank, firstLevel, settings);

      setMode(chosenMode);
      setBattle(null);
      setPendingBattleTurn(null);
      setIsReviewMode(false);
      setLevelQueue(queue);
      setCurrentLevelIdx(0);
      setCurrentPairs(pairs);
      setSessionOutcomes([]);
      setPendingLevelOutcome(null);
      setCurrentSessionId(`play-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
      setRoundNonce((n) => n + 1);
      setView('game');
    },
    [bank, settings]
  );

  const startSoloGame = useCallback(
    (chosenMode: GameMode, startFromLevel?: LevelNumber) => {
      if (!playerName.trim() || !playerClass.trim()) {
        setPendingStartRequest({ mode: chosenMode, startFromLevel });
        setShowStudentModal(true);
        return;
      }
      launchSoloGameNow(chosenMode, startFromLevel);
    },
    [launchSoloGameNow, playerClass, playerName]
  );

  const handleConfirmStudentInfo = useCallback(
    (nextName: string, nextClass: string) => {
      setPlayerName(nextName);
      setPlayerClass(nextClass);
      savePlayerName(nextName);
      savePlayerClass(nextClass);
      setShowStudentModal(false);

      if (pendingStartRequest) {
        const req = pendingStartRequest;
        setPendingStartRequest(null);
        launchSoloGameNow(req.mode, req.startFromLevel);
      }
    },
    [launchSoloGameNow, pendingStartRequest]
  );

  const startBattleGame = useCallback(
    (config: BattleConfig) => {
      const teams: TeamScoreState[] = config.teams.map((t) => ({
        ...t,
        score: 0,
        correctCount: 0,
        mistakeCount: 0,
        turnsPlayed: 0,
        totalTimeSeconds: 0,
      }));
      const firstLevel = config.levels[0];
      const firstPairs = selectRoundPairs(bank, firstLevel, settings);
      const usedSet = new Set(firstPairs.map((p) => p.id));

      setShowBattleSetup(false);
      setMode('battle');
      setIsReviewMode(false);
      setSessionOutcomes([]);
      setPendingLevelOutcome(null);
      setPendingBattleTurn(null);
      setBattle({
        teams,
        levels: config.levels,
        levelIdx: 0,
        teamIdx: 0,
        usedIdsInCurrentLevel: usedSet,
      });
      setCurrentPairs(firstPairs);
      setRoundNonce((n) => n + 1);
      setView('game');
    },
    [bank, settings]
  );

  const handleRestartCurrentRound = useCallback(() => {
    if (mode === 'battle' && battle) {
      const lvl = battle.levels[battle.levelIdx];
      const freshPairs = selectRoundPairs(bank, lvl, settings);
      setCurrentPairs(freshPairs);
      setPendingBattleTurn(null);
      setRoundNonce((n) => n + 1);
      return;
    }

    if (isReviewMode) {
      setCurrentPairs((prev) => [...prev]);
      setPendingLevelOutcome(null);
      setRoundNonce((n) => n + 1);
      return;
    }

    const lvl = levelQueue[currentLevelIdx];
    const freshPairs = selectRoundPairs(bank, lvl, settings);
    setCurrentPairs(freshPairs);
    setPendingLevelOutcome(null);
    setRoundNonce((n) => n + 1);
  }, [bank, battle, currentLevelIdx, isReviewMode, levelQueue, mode, settings]);

  const handleRoundComplete = useCallback(
    (outcome: RoundOutcome) => {
      if (mode === 'battle' && battle) {
        const updatedTeams = battle.teams.map((t, idx) =>
          idx === battle.teamIdx
            ? {
                ...t,
                score: t.score + outcome.score,
                correctCount: t.correctCount + outcome.correctPairs,
                mistakeCount: t.mistakeCount + outcome.mistakes,
                turnsPlayed: t.turnsPlayed + 1,
                totalTimeSeconds: t.totalTimeSeconds + outcome.timeUsedSeconds,
              }
            : t
        );

        const lastTeam = updatedTeams[battle.teamIdx];
        let nextTeamIdx = battle.teamIdx + 1;
        let nextLevelIdx = battle.levelIdx;
        let nextUsedSet = battle.usedIdsInCurrentLevel;

        if (nextTeamIdx >= updatedTeams.length) {
          nextTeamIdx = 0;
          nextLevelIdx += 1;
          nextUsedSet = new Set();
        }

        const isFinished = nextLevelIdx >= battle.levels.length;
        const updatedBattle: BattleSession = {
          ...battle,
          teams: updatedTeams,
          teamIdx: nextTeamIdx,
          levelIdx: nextLevelIdx,
          usedIdsInCurrentLevel: nextUsedSet,
        };
        setBattle(updatedBattle);

        if (isFinished) {
          const ranked = [...updatedTeams].sort((a, b) => b.score - a.score);
          const totalScore = updatedTeams.reduce((s, t) => s + t.score, 0);
          const totalCorrect = updatedTeams.reduce((s, t) => s + t.correctCount, 0);
          const totalMistakes = updatedTeams.reduce((s, t) => s + t.mistakeCount, 0);
          const totalTime = updatedTeams.reduce((s, t) => s + t.totalTimeSeconds, 0);
          const record: GameHistoryRecord = {
            id: `hist-${Date.now()}`,
            playerName: ranked[0]?.name ? `Battle (${ranked[0].name})` : 'Classroom Battle',
            playerClass: playerClass.trim() || 'Battle',
            dateIso: new Date().toISOString(),
            mode: 'battle',
            levelsPlayed: battle.levels,
            totalScore,
            correctPairs: totalCorrect,
            mistakes: totalMistakes,
            accuracyPercent: calculateAccuracy(totalCorrect, totalMistakes),
            timeSeconds: totalTime,
            stars: 3,
            winnerTeamName: ranked[0]?.name,
            teamSummary: ranked.map((t) => ({ name: t.name, score: t.score, color: t.color })),
          };
          persistGameRecord(record);
        }

        setPendingBattleTurn({
          lastTeam,
          lastOutcome: outcome,
          nextTeam: isFinished ? null : updatedTeams[nextTeamIdx],
          nextLevel: isFinished ? null : battle.levels[nextLevelIdx],
          isFinished,
        });
        return;
      }

      // Solo (Practice / Challenge / Review): save progress to DB immediately on EVERY completed level
      if (!isReviewMode) {
        const combinedOutcomes = [...sessionOutcomes, outcome];
        const totalScore = combinedOutcomes.reduce((s, o) => s + o.score, 0);
        const totalCorrect = combinedOutcomes.reduce((s, o) => s + o.correctPairs, 0);
        const totalMistakes = combinedOutcomes.reduce((s, o) => s + o.mistakes, 0);
        const totalExpected = combinedOutcomes.reduce((s, o) => s + Math.round(o.maxScore / 10), 0);
        const totalTime = combinedOutcomes.reduce((s, o) => s + o.timeUsedSeconds, 0);
        const anyTimedOut = combinedOutcomes.some((o) => o.timedOut);
        const rating = getStarRating(totalCorrect, totalExpected, totalMistakes, anyTimedOut);
        const levelsCompleted = Array.from(new Set(combinedOutcomes.map((o) => o.level)));

        const record: GameHistoryRecord = {
          id: currentSessionId || `play-${Date.now()}`,
          playerName: playerName.trim() || 'Guest',
          playerClass: playerClass.trim(),
          dateIso: new Date().toISOString(),
          mode,
          levelsPlayed: levelsCompleted,
          totalScore,
          correctPairs: totalCorrect,
          mistakes: totalMistakes,
          accuracyPercent: calculateAccuracy(totalCorrect, totalMistakes),
          timeSeconds: totalTime,
          stars: rating.stars,
        };
        persistGameRecord(record);
      }

      setPendingLevelOutcome(outcome);
    },
    [
      battle,
      currentSessionId,
      isReviewMode,
      mode,
      persistGameRecord,
      playerClass,
      playerName,
      sessionOutcomes,
    ]
  );

  const handleNextSoloLevel = useCallback(() => {
    if (!pendingLevelOutcome) return;

    const updatedOutcomes = [...sessionOutcomes, pendingLevelOutcome];
    setSessionOutcomes(updatedOutcomes);
    setPendingLevelOutcome(null);

    if (isReviewMode || currentLevelIdx + 1 >= levelQueue.length) {
      setView('summary');
      return;
    }

    const nextIdx = currentLevelIdx + 1;
    const nextLevel = levelQueue[nextIdx];
    const nextPairs = selectRoundPairs(bank, nextLevel, settings);
    setCurrentLevelIdx(nextIdx);
    setCurrentPairs(nextPairs);
    setRoundNonce((n) => n + 1);
  }, [
    bank,
    currentLevelIdx,
    isReviewMode,
    levelQueue,
    pendingLevelOutcome,
    sessionOutcomes,
    settings,
  ]);

  const handleContinueBattleTurn = useCallback(() => {
    if (!battle || !pendingBattleTurn || pendingBattleTurn.isFinished) return;
    const nextLvl = battle.levels[battle.levelIdx];
    // Pick fresh pairs for the next team in the same level (avoiding exact repetition where possible)
    const nextPairs = selectRoundPairs(bank, nextLvl, settings, battle.usedIdsInCurrentLevel);
    const nextUsed = new Set(battle.usedIdsInCurrentLevel);
    nextPairs.forEach((p) => nextUsed.add(p.id));

    setBattle({ ...battle, usedIdsInCurrentLevel: nextUsed });
    setCurrentPairs(nextPairs);
    setPendingBattleTurn(null);
    setRoundNonce((n) => n + 1);
  }, [bank, battle, pendingBattleTurn, settings]);

  const handleReviewMistakesOnly = useCallback(() => {
    const allMistaken = sessionOutcomes.flatMap((o) => o.mistakenPairs.map((m) => m.pair));
    const reviewPairs = selectReviewPairs(allMistaken);
    if (reviewPairs.length === 0) return;

    setIsReviewMode(true);
    setLevelQueue([reviewPairs[0].level]);
    setCurrentLevelIdx(0);
    setCurrentPairs(reviewPairs);
    setSessionOutcomes([]);
    setPendingLevelOutcome(null);
    setRoundNonce((n) => n + 1);
    setView('game');
  }, [sessionOutcomes]);

  const cumulativeScore = sessionOutcomes.reduce((s, o) => s + o.score, 0);
  const activeLevel: LevelNumber =
    mode === 'battle' && battle
      ? battle.levels[Math.min(battle.levelIdx, battle.levels.length - 1)]
      : levelQueue[currentLevelIdx] ?? 1;

  return (
    <div className="min-h-screen vector-grid-bg flex flex-col">
      <TopBar
        currentView={view}
        mode={view === 'game' ? mode : undefined}
        playerName={playerName}
        playerClass={playerClass}
        soundEnabled={settings.soundEnabled}
        showVietnamese={settings.showVietnamese}
        onEditStudentInfo={() => {
          setPendingStartRequest(null);
          setShowStudentModal(true);
        }}
        onGoHome={() => {
          setPendingLevelOutcome(null);
          setPendingBattleTurn(null);
          setView('home');
        }}
        onToggleSound={() =>
          handleUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
        }
        onToggleVietnamese={() =>
          handleUpdateSettings({ ...settings, showVietnamese: !settings.showVietnamese })
        }
        onOpenTeacherMode={() => {
          setPendingLevelOutcome(null);
          setPendingBattleTurn(null);
          syncHistoryFromDatabase();
          setView('teacher');
        }}
      />

      <main className="flex-1 pb-10">
        {view === 'home' && (
          <HomeScreen
            settings={settings}
            bank={bank}
            onStartGame={startSoloGame}
            onOpenBattleSetup={() => setShowBattleSetup(true)}
            onOpenTeacherMode={() => setView('teacher')}
          />
        )}

        {view === 'game' && currentPairs.length > 0 && (
          <MatchingBoard
            key={`${mode}-${activeLevel}-${roundNonce}`}
            pairs={currentPairs}
            level={activeLevel}
            mode={mode}
            settings={settings}
            isReviewMode={isReviewMode}
            currentLevelIndex={mode === 'battle' && battle ? battle.levelIdx : currentLevelIdx}
            totalLevelsCount={mode === 'battle' && battle ? battle.levels.length : levelQueue.length}
            cumulativeScore={mode === 'battle' ? 0 : cumulativeScore}
            activeTeam={mode === 'battle' && battle ? battle.teams[battle.teamIdx] : undefined}
            onRoundComplete={handleRoundComplete}
            onRestartRound={handleRestartCurrentRound}
          />
        )}

        {view === 'summary' && (
          <SummaryScreen
            mode={mode}
            outcomes={sessionOutcomes}
            showVietnamese={settings.showVietnamese}
            onPlayAllAgain={() => startSoloGame(mode)}
            onReviewMistakes={handleReviewMistakesOnly}
            onGoHome={() => setView('home')}
          />
        )}

        {view === 'teacher' && (
          <TeacherMode
            bank={bank}
            settings={settings}
            history={history}
            dbStatus={dbStatus}
            onRefreshHistory={syncHistoryFromDatabase}
            onUpdateBank={handleUpdateBank}
            onResetBank={handleResetBank}
            onUpdateSettings={handleUpdateSettings}
            onClearHistory={handleClearHistory}
            onExit={() => setView('home')}
          />
        )}
      </main>

      {/* Modals */}
      {showStudentModal && (
        <StudentInfoModal
          initialName={playerName}
          initialClass={playerClass}
          showVietnamese={settings.showVietnamese}
          isStartingGame={Boolean(pendingStartRequest)}
          onConfirm={handleConfirmStudentInfo}
          onClose={() => {
            setShowStudentModal(false);
            setPendingStartRequest(null);
          }}
        />
      )}

      {showBattleSetup && (
        <BattleSetupModal
          defaultLevels={settings.activeLevels}
          showVietnamese={settings.showVietnamese}
          onStartBattle={startBattleGame}
          onClose={() => setShowBattleSetup(false)}
        />
      )}

      {pendingLevelOutcome && view === 'game' && mode !== 'battle' && (
        <LevelCompleteModal
          outcome={pendingLevelOutcome}
          hasNextLevel={!isReviewMode && currentLevelIdx + 1 < levelQueue.length}
          showVietnamese={settings.showVietnamese}
          onNextLevel={handleNextSoloLevel}
          onRetryLevel={handleRestartCurrentRound}
        />
      )}

      {pendingBattleTurn && battle && view === 'game' && mode === 'battle' && (
        <BattleTurnModal
          teams={battle.teams}
          lastTeam={pendingBattleTurn.lastTeam}
          lastOutcome={pendingBattleTurn.lastOutcome}
          nextTeam={pendingBattleTurn.nextTeam}
          nextLevel={pendingBattleTurn.nextLevel}
          isBattleFinished={pendingBattleTurn.isFinished}
          showVietnamese={settings.showVietnamese}
          onContinueNextTurn={handleContinueBattleTurn}
          onPlayAgain={() => {
            setPendingBattleTurn(null);
            setShowBattleSetup(true);
          }}
          onGoHome={() => {
            setPendingBattleTurn(null);
            setView('home');
          }}
        />
      )}
    </div>
  );
};

export default App;
