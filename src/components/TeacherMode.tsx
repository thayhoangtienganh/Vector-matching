import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Database,
  Download,
  Edit3,
  History,
  ImagePlus,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sliders,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CustomVectorArrow,
  DiagramPresetId,
  GameHistoryRecord,
  GameSettings,
  LEVEL_METADATA,
  LevelNumber,
  MatchingPair,
} from '../types/game';
import { createExportJson, parseImportJson } from '../utils/storage';
import { formatTimeMMSS } from '../utils/gameLogic';
import { MathRichText } from './MathRichText';
import { DIAGRAM_PRESET_OPTIONS, VectorDiagram } from './VectorDiagram';

import { DatabaseStatus } from '../utils/api';

interface TeacherModeProps {
  bank: MatchingPair[];
  settings: GameSettings;
  history: GameHistoryRecord[];
  dbStatus: DatabaseStatus;
  onRefreshHistory: () => void;
  onUpdateBank: (next: MatchingPair[]) => void;
  onResetBank: () => void;
  onUpdateSettings: (next: GameSettings) => void;
  onClearHistory: () => void;
  onExit: () => void;
}

type TeacherTab = 'bank' | 'settings' | 'json' | 'history';

interface PairFormState {
  id: string;
  level: LevelNumber;
  leftText: string;
  leftSpeech: string;
  leftDiagram: '' | DiagramPresetId;
  rightText: string;
  rightSpeech: string;
  rightDiagram: '' | DiagramPresetId;
  hintEn: string;
  hintVi: string;
  explanationEn: string;
  explanationVi: string;
  answerKey: string;
  isAdvancedCoordinate: boolean;
  customVectors: CustomVectorArrow[];
  customCaption: string;
  uploadedImageDataUrl: string;
  customDiagramSide: 'left' | 'right';
}

const EMPTY_FORM: PairFormState = {
  id: '',
  level: 1,
  leftText: '',
  leftSpeech: '',
  leftDiagram: '',
  rightText: '',
  rightSpeech: '',
  rightDiagram: '',
  hintEn: '',
  hintVi: '',
  explanationEn: '',
  explanationVi: '',
  answerKey: '',
  isAdvancedCoordinate: false,
  customVectors: [
    { id: 'v1', x1: 35, y1: 95, x2: 145, y2: 45, color: '#2563EB', label: 'a', dashed: false },
  ],
  customCaption: '',
  uploadedImageDataUrl: '',
  customDiagramSide: 'right',
};

export const TeacherMode: React.FC<TeacherModeProps> = ({
  bank,
  settings,
  history,
  dbStatus,
  onRefreshHistory,
  onUpdateBank,
  onResetBank,
  onUpdateSettings,
  onClearHistory,
  onExit,
}) => {
  const [tab, setTab] = useState<TeacherTab>('bank');
  const [filterLevel, setFilterLevel] = useState<LevelNumber | 'all'>('all');
  const [historySearch, setHistorySearch] = useState('');
  const [historyClassFilter, setHistoryClassFilter] = useState<string>('all');
  const [editingForm, setEditingForm] = useState<PairFormState | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 3500);
  };

  const filteredBank =
    filterLevel === 'all' ? bank : bank.filter((item) => item.level === filterLevel);

  const openAddModal = () => {
    setEditingForm({
      ...EMPTY_FORM,
      level: filterLevel === 'all' ? 1 : filterLevel,
    });
  };

  const openEditModal = (pair: MatchingPair) => {
    const customSide: 'left' | 'right' = pair.leftDiagram === 'custom' ? 'left' : 'right';
    const customData =
      customSide === 'left' ? pair.leftCustomDiagram : pair.rightCustomDiagram;
    setEditingForm({
      id: pair.id,
      level: pair.level,
      leftText: pair.leftText || '',
      leftSpeech: pair.leftSpeech || '',
      leftDiagram: pair.leftDiagram || '',
      rightText: pair.rightText || '',
      rightSpeech: pair.rightSpeech || '',
      rightDiagram: pair.rightDiagram || '',
      hintEn: pair.hintEn || '',
      hintVi: pair.hintVi || '',
      explanationEn: pair.explanationEn || '',
      explanationVi: pair.explanationVi || '',
      answerKey: pair.answerKey || '',
      isAdvancedCoordinate: Boolean(pair.isAdvancedCoordinate),
      customVectors:
        customData?.vectors && customData.vectors.length > 0
          ? customData.vectors
          : EMPTY_FORM.customVectors,
      customCaption: customData?.caption || '',
      uploadedImageDataUrl: customData?.uploadedImageDataUrl || '',
      customDiagramSide: customSide,
    });
  };

  const handleSavePair = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingForm) return;

    if (!editingForm.leftText.trim() && !editingForm.leftDiagram) {
      showToast('err', 'Please enter Left Column text or select a Left Diagram.');
      return;
    }
    if (!editingForm.rightText.trim() && !editingForm.rightDiagram) {
      showToast('err', 'Please enter Right Column text or select a Right Diagram.');
      return;
    }

    const customPayload = {
      vectors: editingForm.customVectors,
      caption: editingForm.customCaption.trim() || undefined,
      uploadedImageDataUrl: editingForm.uploadedImageDataUrl || undefined,
    };

    const nextPair: MatchingPair = {
      id: editingForm.id || `custom-${Date.now()}`,
      level: editingForm.level,
      leftText: editingForm.leftText.trim(),
      leftSpeech: editingForm.leftSpeech.trim() || undefined,
      leftDiagram: editingForm.leftDiagram || undefined,
      leftCustomDiagram: editingForm.leftDiagram === 'custom' ? customPayload : undefined,
      rightText: editingForm.rightText.trim() || undefined,
      rightSpeech: editingForm.rightSpeech.trim() || undefined,
      rightDiagram: editingForm.rightDiagram || undefined,
      rightCustomDiagram: editingForm.rightDiagram === 'custom' ? customPayload : undefined,
      hintEn: editingForm.hintEn.trim() || 'Look closely at the vector rule.',
      hintVi: editingForm.hintVi.trim() || 'Hãy quan sát kỹ quy tắc vectơ.',
      explanationEn: editingForm.explanationEn.trim() || 'Matched pair.',
      explanationVi: editingForm.explanationVi.trim() || 'Cặp ghép chính xác.',
      answerKey:
        editingForm.answerKey.trim() ||
        `l${editingForm.level}:${editingForm.rightText.trim() || editingForm.rightDiagram || Date.now()}`,
      isAdvancedCoordinate: editingForm.isAdvancedCoordinate,
      isCustom: true,
    };

    if (editingForm.id) {
      onUpdateBank(bank.map((item) => (item.id === editingForm.id ? nextPair : item)));
      showToast('ok', 'Question pair updated!');
    } else {
      onUpdateBank([nextPair, ...bank]);
      showToast('ok', 'New question pair added!');
    }
    setEditingForm(null);
  };

  const handleDeletePair = (id: string) => {
    const target = bank.find((p) => p.id === id);
    if (!target) return;
    const sameLevelCount = bank.filter((p) => p.level === target.level).length;
    if (sameLevelCount <= 1) {
      showToast('err', `Level ${target.level} must keep at least 1 pair.`);
      return;
    }
    onUpdateBank(bank.filter((p) => p.id !== id));
    showToast('ok', 'Pair deleted.');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingForm) return;
    if (file.size > 1_200_000) {
      showToast('err', 'Image must be smaller than 1.2 MB for local storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setEditingForm((prev) =>
        prev ? { ...prev, uploadedImageDataUrl: result } : null
      );
    };
    reader.readAsDataURL(file);
  };

  const handleExportJson = () => {
    const json = createExportJson(bank, settings);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vector-matching-bank-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('ok', 'Exported question bank & settings JSON!');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = parseImportJson(content);
      if (!result.ok) {
        showToast('err', result.error);
        return;
      }
      onUpdateBank(result.questionBank);
      if (result.settings) {
        onUpdateSettings({ ...settings, ...result.settings });
      }
      showToast('ok', `Imported ${result.questionBank.length} pairs successfully!`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const toggleActiveLevel = (lvl: LevelNumber) => {
    if (settings.activeLevels.includes(lvl)) {
      if (settings.activeLevels.length === 1) {
        showToast('err', 'At least 1 level must remain active.');
        return;
      }
      onUpdateSettings({
        ...settings,
        activeLevels: settings.activeLevels.filter((l) => l !== lvl),
      });
    } else {
      onUpdateSettings({
        ...settings,
        activeLevels: [...settings.activeLevels, lvl].sort((a, b) => a - b),
      });
    }
  };

  const distinctClasses = Array.from(
    new Set(history.map((h) => (h.playerClass || '').trim()).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const filteredHistory = history.filter((rec) => {
    const recClass = (rec.playerClass || '').trim();
    if (historyClassFilter !== 'all' && recClass !== historyClassFilter) return false;
    const q = historySearch.trim().toLowerCase();
    if (!q) return true;
    const name = (rec.playerName || rec.winnerTeamName || 'Guest').toLowerCase();
    return name.includes(q) || recClass.toLowerCase().includes(q);
  });

  const handleExportHistoryCsv = () => {
    const header = [
      'Date',
      'Student Name',
      'Class',
      'Mode',
      'Levels',
      'Score',
      'Correct Pairs',
      'Mistakes',
      'Accuracy (%)',
      'Time (s)',
      'Stars',
    ];
    const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = filteredHistory.map((rec) => [
      new Date(rec.dateIso).toLocaleString(),
      rec.playerName || rec.winnerTeamName || 'Guest',
      rec.playerClass || '',
      rec.mode,
      `L${rec.levelsPlayed.join(', L')}`,
      rec.totalScore,
      rec.correctPairs,
      rec.mistakes,
      rec.accuracyPercent,
      rec.timeSeconds,
      rec.stars,
    ]);
    const csv = '\uFEFF' + [header, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vector-matching-results-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('ok', `Exported ${filteredHistory.length} student records to CSV (Excel)!`);
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-5 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
        <div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800 border border-purple-200">
            Teacher Dashboard • Chế độ giáo viên
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900">
            Manage Questions, Settings &amp; Class Results
          </h1>
        </div>
        <button
          onClick={onExit}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Game
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`px-4 py-3 rounded-2xl border text-sm font-bold animate-popIn ${
            toast.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-rose-50 border-rose-300 text-rose-800'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'bank', label: `Question Bank (${bank.length})`, icon: Database },
            { id: 'settings', label: 'Curriculum & Settings', icon: Sliders },
            { id: 'json', label: 'Import / Export JSON', icon: Download },
            { id: 'history', label: `Score History (${history.length})`, icon: History },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold border-2 transition-all ${
                active
                  ? 'bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-500/20'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-purple-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: QUESTION BANK CRUD */}
      {tab === 'bank' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 1, 2, 3, 4] as const).map((lvl) => (
                <button
                  key={String(lvl)}
                  onClick={() => setFilterLevel(lvl)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition-colors ${
                    filterLevel === lvl
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {lvl === 'all' ? `All (${bank.length})` : `Level ${lvl}`}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onResetBank();
                  showToast('ok', 'Restored default Grade 12 vector bank!');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Default
              </button>
              <button
                onClick={openAddModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Pair
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredBank.map((pair) => (
              <div
                key={pair.id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                        LEVEL_METADATA[pair.level].badgeColor
                      }`}
                    >
                      Level {pair.level}
                    </span>
                    {pair.isAdvancedCoordinate && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-700">
                        Coordinate (Adv)
                      </span>
                    )}
                    {pair.isCustom && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                        Custom
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(pair)}
                      className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-100 transition-colors"
                      title="Edit pair"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeletePair(pair.id)}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 transition-colors"
                      title="Delete pair"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 items-center">
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <div className="text-[10px] font-bold uppercase text-blue-600 mb-1">Left</div>
                    {pair.leftDiagram && (
                      <VectorDiagram
                        preset={pair.leftDiagram}
                        customData={pair.leftCustomDiagram}
                        compact
                      />
                    )}
                    {pair.leftText && (
                      <div className="text-sm font-bold text-slate-800 mt-1">
                        <MathRichText text={pair.leftText} />
                      </div>
                    )}
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <div className="text-[10px] font-bold uppercase text-purple-600 mb-1">Right</div>
                    {pair.rightDiagram && (
                      <VectorDiagram
                        preset={pair.rightDiagram}
                        customData={pair.rightCustomDiagram}
                        compact
                      />
                    )}
                    {pair.rightText && (
                      <div className="text-sm font-bold text-slate-800 mt-1">
                        <MathRichText text={pair.rightText} />
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">Hint (VI):</span>{' '}
                  <MathRichText text={pair.hintVi} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: SETTINGS & CURRICULUM */}
      {tab === 'settings' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pairs per round */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between items-center">
                <label className="font-extrabold text-sm text-slate-800">
                  Pairs per Round (Max 6)
                </label>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-xs font-extrabold">
                  {settings.pairsPerRound} pairs
                </span>
              </div>
              <input
                type="range"
                min={3}
                max={6}
                step={1}
                value={settings.pairsPerRound}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, pairsPerRound: Number(e.target.value) })
                }
                className="w-full accent-blue-600"
              />
              <p className="text-xs text-slate-500">
                Kept at 3–6 pairs per level to avoid cognitive overload for GDTX students.
              </p>
            </div>

            {/* Timer duration */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between items-center">
                <label className="font-extrabold text-sm text-slate-800">
                  Countdown Timer (Challenge / Battle)
                </label>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-600 text-white text-xs font-extrabold">
                  {settings.timeLimitSeconds}s
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={240}
                step={15}
                value={settings.timeLimitSeconds}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, timeLimitSeconds: Number(e.target.value) })
                }
                className="w-full accent-purple-600"
              />
              <p className="text-xs text-slate-500">Default is 120 seconds (2 minutes) per level.</p>
            </div>
          </div>

          {/* Toggle switches */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(
              [
                {
                  key: 'timerEnabled',
                  label: 'Enable Countdown Timer',
                  sub: 'Bật đồng hồ đếm ngược (Challenge & Battle)',
                },
                {
                  key: 'soundEnabled',
                  label: 'Sound Effects',
                  sub: 'Bật âm thanh đúng / sai / hoàn thành',
                },
                {
                  key: 'hintsEnabled',
                  label: 'Allow Hints Button',
                  sub: 'Cho phép học viên bấm nút Hint gợi ý',
                },
                {
                  key: 'showVietnamese',
                  label: 'Vietnamese Support',
                  sub: 'Hiển thị gợi ý và giải thích tiếng Việt',
                },
                {
                  key: 'includeCoordinateAddition',
                  label: 'Level 3 Coordinate Addition',
                  sub: 'Bổ sung cộng vectơ theo tọa độ (nâng cao)',
                },
              ] as const
            ).map((item) => {
              const checked = settings[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, [item.key]: !checked })}
                  className={`text-left p-4 rounded-2xl border-2 transition-all flex items-start justify-between gap-3 ${
                    checked
                      ? 'bg-blue-50/70 border-blue-400'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="font-extrabold text-sm text-slate-900">{item.label}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{item.sub}</div>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                      checked ? 'bg-blue-600 text-white' : 'bg-slate-200 text-transparent'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Levels Selection */}
          <div className="space-y-2.5">
            <h3 className="font-extrabold text-sm text-slate-800">
              Active Review Content (Chọn các cấp độ ôn tập)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {([1, 2, 3, 4] as LevelNumber[]).map((lvl) => {
                const active = settings.activeLevels.includes(lvl);
                const meta = LEVEL_METADATA[lvl];
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => toggleActiveLevel(lvl)}
                    className={`text-left p-4 rounded-2xl border-2 transition-all ${
                      active
                        ? 'bg-emerald-50 border-emerald-500'
                        : 'bg-slate-50 border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-emerald-700">Level {lvl}</span>
                      <span className="text-xs font-bold">
                        {active ? 'Included' : 'Skipped'}
                      </span>
                    </div>
                    <div className="font-bold text-slate-900 text-sm mt-1">{meta.shortTitle}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{meta.titleVi}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: IMPORT / EXPORT JSON */}
      {tab === 'json' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5 shadow-sm">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Backup &amp; Share Question Bank (JSON)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Export your customized questions and settings to a JSON file, or import a bank created
              by another teacher. All changes are automatically saved in localStorage.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200 space-y-3">
              <h3 className="font-extrabold text-blue-900">Export JSON</h3>
              <p className="text-xs text-blue-800/80">
                Download all {bank.length} pairs and current settings as a portable <code>.json</code>{' '}
                file.
              </p>
              <button
                onClick={handleExportJson}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download JSON File
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-purple-50 border border-purple-200 space-y-3">
              <h3 className="font-extrabold text-purple-900">Import JSON</h3>
              <p className="text-xs text-purple-800/80">
                Load a previously exported <code>.json</code> question bank file. Schema is
                validated before applying.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportJson}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white bg-purple-600 hover:bg-purple-700 transition-colors"
              >
                <Upload className="w-4 h-4" />
                Choose JSON File
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SCORE HISTORY */}
      {tab === 'history' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Student &amp; Class Results</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    dbStatus.connected
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      dbStatus.connected ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  />
                  {dbStatus.connected
                    ? `Database Connected (${dbStatus.driver === 'postgres' ? 'PostgreSQL' : 'SQLite'})`
                    : 'Local Storage (Offline)'}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={onRefreshHistory}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
              {filteredHistory.length > 0 && (
                <button
                  onClick={handleExportHistoryCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Excel (CSV)
                </button>
              )}
              {history.length > 0 && (
                <button
                  onClick={() => {
                    onClearHistory();
                    showToast('ok', 'Score history cleared.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear History
                </button>
              )}
            </div>
          </div>

          {/* Search & Class Filter Bar + Quick Summary */}
          {history.length > 0 && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="p-3 rounded-2xl bg-blue-50 border border-blue-100">
                  <div className="text-xl font-extrabold text-blue-700">{filteredHistory.length}</div>
                  <div className="text-[11px] font-bold text-slate-500">Total Plays</div>
                </div>
                <div className="p-3 rounded-2xl bg-purple-50 border border-purple-100">
                  <div className="text-xl font-extrabold text-purple-700">
                    {
                      new Set(
                        filteredHistory.map(
                          (r) =>
                            `${(r.playerName || 'Guest').toLowerCase()}|${(r.playerClass || '').toLowerCase()}`
                        )
                      ).size
                    }
                  </div>
                  <div className="text-[11px] font-bold text-slate-500">Students</div>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100">
                  <div className="text-xl font-extrabold text-emerald-700">
                    {filteredHistory.length > 0
                      ? `${Math.round(
                          filteredHistory.reduce((s, r) => s + r.accuracyPercent, 0) /
                            filteredHistory.length
                        )}%`
                      : '0%'}
                  </div>
                  <div className="text-[11px] font-bold text-slate-500">Avg Accuracy</div>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100">
                  <div className="text-xl font-extrabold text-amber-700">
                    {filteredHistory.reduce((m, r) => Math.max(m, r.totalScore), 0)}
                  </div>
                  <div className="text-[11px] font-bold text-slate-500">Top Score</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder="Tìm tên học sinh hoặc lớp..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <select
                  value={historyClassFilter}
                  onChange={(e) => setHistoryClassFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 bg-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="all">Tất cả các lớp ({history.length})</option>
                  {distinctClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      Lớp {cls}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {history.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center text-slate-500 text-sm font-semibold">
              No completed games recorded yet. Play a game to see scores here!
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center text-slate-500 text-sm font-semibold">
              Không tìm thấy kết quả phù hợp với bộ lọc.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2.5 pr-3">Date</th>
                    <th className="py-2.5 px-3">Student</th>
                    <th className="py-2.5 px-3">Class</th>
                    <th className="py-2.5 px-3">Mode</th>
                    <th className="py-2.5 px-3">Levels</th>
                    <th className="py-2.5 px-3">Score</th>
                    <th className="py-2.5 px-3">Accuracy</th>
                    <th className="py-2.5 px-3">Time</th>
                    <th className="py-2.5 pl-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredHistory.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-3 text-xs text-slate-500 whitespace-nowrap">
                        {new Date(rec.dateIso).toLocaleString()}
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-800 whitespace-nowrap">
                        {rec.playerName || rec.winnerTeamName || 'Guest'}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {rec.playerClass ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {rec.playerClass}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-bold capitalize">{rec.mode}</td>
                      <td className="py-3 px-3 text-xs font-semibold text-slate-600">
                        L{rec.levelsPlayed.join(', L')}
                      </td>
                      <td className="py-3 px-3 font-extrabold text-blue-700">{rec.totalScore}</td>
                      <td className="py-3 px-3 font-bold text-emerald-700">
                        {rec.accuracyPercent}%
                      </td>
                      <td className="py-3 px-3 text-xs font-semibold tabular-nums">
                        {formatTimeMMSS(rec.timeSeconds)}
                      </td>
                      <td className="py-3 pl-3 text-xs text-slate-600">
                        {rec.winnerTeamName
                          ? `Winner: ${rec.winnerTeamName}`
                          : `${rec.correctPairs} correct • ${rec.mistakes} mistakes • ${rec.stars}★`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ADD / EDIT PAIR MODAL */}
      {editingForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSavePair}
            className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col animate-popIn"
          >
            <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white flex items-center justify-between">
              <h3 className="text-lg font-extrabold">
                {editingForm.id ? 'Edit Question Pair' : 'Add New Question Pair'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingForm(null)}
                className="text-xs font-bold px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30"
              >
                Close
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Level</label>
                  <select
                    value={editingForm.level}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        level: Number(e.target.value) as LevelNumber,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold"
                  >
                    <option value={1}>Level 1 – Vocabulary</option>
                    <option value={2}>Level 2 – Concepts</option>
                    <option value={3}>Level 3 – Addition</option>
                    <option value={4}>Level 4 – Subtraction</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Unique Answer Key (prevents duplicates)
                  </label>
                  <input
                    type="text"
                    value={editingForm.answerKey}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, answerKey: e.target.value })
                    }
                    placeholder="e.g. l3:vec(AC)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-blue-50 text-xs text-blue-800">
                <strong>Math tip:</strong> Wrap vector names in <code>vec(...)</code> to render
                arrows above them! Example: <code>vec(AB) + vec(BC)</code> →{' '}
                <MathRichText text="vec(AB) + vec(BC)" />
              </div>

              {/* Left Side */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="font-extrabold text-blue-700 text-xs uppercase">
                  Column A (Left Card)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Left Text</label>
                    <input
                      type="text"
                      value={editingForm.leftText}
                      onChange={(e) =>
                        setEditingForm({ ...editingForm, leftText: e.target.value })
                      }
                      placeholder="e.g. Equal vectors or vec(AB) + vec(BC)"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      English Speech (optional)
                    </label>
                    <input
                      type="text"
                      value={editingForm.leftSpeech}
                      onChange={(e) =>
                        setEditingForm({ ...editingForm, leftSpeech: e.target.value })
                      }
                      placeholder="Text to read aloud"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Left Vector Diagram (optional)
                  </label>
                  <select
                    value={editingForm.leftDiagram}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        leftDiagram: e.target.value as '' | DiagramPresetId,
                        customDiagramSide: e.target.value === 'custom' ? 'left' : editingForm.customDiagramSide,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="">None (Text only)</option>
                    {DIAGRAM_PRESET_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Right Side */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="font-extrabold text-purple-700 text-xs uppercase">
                  Column B (Right Card / Match)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Right Text</label>
                    <input
                      type="text"
                      value={editingForm.rightText}
                      onChange={(e) =>
                        setEditingForm({ ...editingForm, rightText: e.target.value })
                      }
                      placeholder="e.g. Hai vectơ bằng nhau or vec(AC)"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      English Speech (optional)
                    </label>
                    <input
                      type="text"
                      value={editingForm.rightSpeech}
                      onChange={(e) =>
                        setEditingForm({ ...editingForm, rightSpeech: e.target.value })
                      }
                      placeholder="Text to read aloud"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Right Vector Diagram (optional)
                  </label>
                  <select
                    value={editingForm.rightDiagram}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        rightDiagram: e.target.value as '' | DiagramPresetId,
                        customDiagramSide: e.target.value === 'custom' ? 'right' : editingForm.customDiagramSide,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="">None (Text only)</option>
                    {DIAGRAM_PRESET_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Interactive Custom Vector SVG Builder or Image Upload */}
              {(editingForm.leftDiagram === 'custom' || editingForm.rightDiagram === 'custom') && (
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="font-extrabold text-amber-900 text-xs uppercase">
                      Custom Vector Illustration Builder
                    </div>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-amber-300 text-xs font-bold text-amber-900 cursor-pointer hover:bg-amber-100">
                      <ImagePlus className="w-3.5 h-3.5" />
                      Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <VectorDiagram
                    preset="custom"
                    customData={{
                      vectors: editingForm.customVectors,
                      caption: editingForm.customCaption,
                      uploadedImageDataUrl: editingForm.uploadedImageDataUrl || undefined,
                    }}
                  />

                  {editingForm.uploadedImageDataUrl ? (
                    <button
                      type="button"
                      onClick={() =>
                        setEditingForm({ ...editingForm, uploadedImageDataUrl: '' })
                      }
                      className="text-xs font-bold text-rose-600 underline"
                    >
                      Remove uploaded image &amp; use SVG vectors instead
                    </button>
                  ) : (
                    <div className="space-y-2">
                      {editingForm.customVectors.map((vec, idx) => (
                        <div
                          key={vec.id}
                          className="grid grid-cols-6 gap-1.5 items-center bg-white p-2 rounded-xl border border-amber-200 text-xs"
                        >
                          <input
                            type="text"
                            value={vec.label}
                            maxLength={4}
                            onChange={(e) => {
                              const next = [...editingForm.customVectors];
                              next[idx] = { ...vec, label: e.target.value };
                              setEditingForm({ ...editingForm, customVectors: next });
                            }}
                            placeholder="Label"
                            className="px-2 py-1 border rounded-lg font-bold"
                            title="Vector label"
                          />
                          <input
                            type="number"
                            value={vec.x1}
                            min={10}
                            max={210}
                            onChange={(e) => {
                              const next = [...editingForm.customVectors];
                              next[idx] = { ...vec, x1: Number(e.target.value) };
                              setEditingForm({ ...editingForm, customVectors: next });
                            }}
                            className="px-1.5 py-1 border rounded-lg"
                            title="Start X (10-210)"
                          />
                          <input
                            type="number"
                            value={vec.y1}
                            min={10}
                            max={120}
                            onChange={(e) => {
                              const next = [...editingForm.customVectors];
                              next[idx] = { ...vec, y1: Number(e.target.value) };
                              setEditingForm({ ...editingForm, customVectors: next });
                            }}
                            className="px-1.5 py-1 border rounded-lg"
                            title="Start Y (10-120)"
                          />
                          <input
                            type="number"
                            value={vec.x2}
                            min={10}
                            max={210}
                            onChange={(e) => {
                              const next = [...editingForm.customVectors];
                              next[idx] = { ...vec, x2: Number(e.target.value) };
                              setEditingForm({ ...editingForm, customVectors: next });
                            }}
                            className="px-1.5 py-1 border rounded-lg"
                            title="End X (10-210)"
                          />
                          <input
                            type="number"
                            value={vec.y2}
                            min={10}
                            max={120}
                            onChange={(e) => {
                              const next = [...editingForm.customVectors];
                              next[idx] = { ...vec, y2: Number(e.target.value) };
                              setEditingForm({ ...editingForm, customVectors: next });
                            }}
                            className="px-1.5 py-1 border rounded-lg"
                            title="End Y (10-120)"
                          />
                          <div className="flex items-center gap-1">
                            <input
                              type="color"
                              value={vec.color}
                              onChange={(e) => {
                                const next = [...editingForm.customVectors];
                                next[idx] = { ...vec, color: e.target.value };
                                setEditingForm({ ...editingForm, customVectors: next });
                              }}
                              className="w-7 h-7 rounded cursor-pointer"
                            />
                            {editingForm.customVectors.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingForm({
                                    ...editingForm,
                                    customVectors: editingForm.customVectors.filter(
                                      (v) => v.id !== vec.id
                                    ),
                                  })
                                }
                                className="text-rose-600 p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          setEditingForm({
                            ...editingForm,
                            customVectors: [
                              ...editingForm.customVectors,
                              {
                                id: `v-${Date.now()}`,
                                x1: 60,
                                y1: 100,
                                x2: 180,
                                y2: 70,
                                color: '#7C3AED',
                                label: 'b',
                              },
                            ],
                          })
                        }
                        className="text-xs font-bold text-blue-700 hover:underline"
                      >
                        + Add another vector arrow
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Hints & Explanations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Hint (English)
                  </label>
                  <input
                    type="text"
                    value={editingForm.hintEn}
                    onChange={(e) => setEditingForm({ ...editingForm, hintEn: e.target.value })}
                    placeholder="Simple A1-A2 hint"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Hint (Vietnamese)
                  </label>
                  <input
                    type="text"
                    value={editingForm.hintVi}
                    onChange={(e) => setEditingForm({ ...editingForm, hintVi: e.target.value })}
                    placeholder="Gợi ý tiếng Việt"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Explanation (English)
                  </label>
                  <input
                    type="text"
                    value={editingForm.explanationEn}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, explanationEn: e.target.value })
                    }
                    placeholder="Short math explanation"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Explanation (Vietnamese)
                  </label>
                  <input
                    type="text"
                    value={editingForm.explanationVi}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, explanationVi: e.target.value })
                    }
                    placeholder="Giải thích ngắn gọn"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingForm(null)}
                className="px-4 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl font-extrabold text-white bg-blue-600 hover:bg-blue-700 shadow-sm"
              >
                Save Pair
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
