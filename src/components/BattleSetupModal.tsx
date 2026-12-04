import React, { useState } from 'react';
import { Play, Plus, Trash2, Users, X } from 'lucide-react';
import {
  BattleConfig,
  LEVEL_METADATA,
  LevelNumber,
  TEAM_COLOR_STYLES,
  TeamColorKey,
  TeamConfig,
} from '../types/game';

interface BattleSetupModalProps {
  defaultLevels: LevelNumber[];
  showVietnamese: boolean;
  onStartBattle: (config: BattleConfig) => void;
  onClose: () => void;
}

const COLOR_KEYS: TeamColorKey[] = ['blue', 'purple', 'amber', 'mint'];

export const BattleSetupModal: React.FC<BattleSetupModalProps> = ({
  defaultLevels,
  showVietnamese,
  onStartBattle,
  onClose,
}) => {
  const [teams, setTeams] = useState<TeamConfig[]>([
    { id: 'team-1', name: 'Team Alpha', color: 'blue' },
    { id: 'team-2', name: 'Team Beta', color: 'purple' },
  ]);
  const [selectedLevels, setSelectedLevels] = useState<LevelNumber[]>(
    defaultLevels.length > 0 ? defaultLevels : [1, 2, 3, 4]
  );

  const addTeam = () => {
    if (teams.length >= 4) return;
    const usedColors = new Set(teams.map((t) => t.color));
    const nextColor = COLOR_KEYS.find((c) => !usedColors.has(c)) || COLOR_KEYS[teams.length % 4];
    const labels = ['Team Alpha', 'Team Beta', 'Team Gamma', 'Team Delta'];
    setTeams([
      ...teams,
      {
        id: `team-${Date.now()}`,
        name: labels[teams.length] || `Team ${teams.length + 1}`,
        color: nextColor,
      },
    ]);
  };

  const removeTeam = (id: string) => {
    if (teams.length <= 2) return;
    setTeams(teams.filter((t) => t.id !== id));
  };

  const updateTeam = (id: string, patch: Partial<TeamConfig>) => {
    setTeams(teams.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const toggleLevel = (lvl: LevelNumber) => {
    if (selectedLevels.includes(lvl)) {
      if (selectedLevels.length === 1) return;
      setSelectedLevels(selectedLevels.filter((l) => l !== lvl));
    } else {
      setSelectedLevels([...selectedLevels, lvl].sort((a, b) => a - b));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTeams = teams.map((t, i) => ({
      ...t,
      name: t.name.trim() || `Team ${i + 1}`,
    }));
    onStartBattle({ teams: cleanedTeams, levels: selectedLevels });
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-popIn max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold">Classroom Battle Setup</h2>
              <p className="text-xs text-white/90">
                {showVietnamese
                  ? 'Chia lớp thành 2–4 đội, thi đấu lần lượt với độ khó tương đương'
                  : 'Divide the class into 2–4 teams and compete turn by turn'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Teams */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-extrabold text-slate-800">
                Teams ({teams.length}/4)
              </label>
              {teams.length < 4 && (
                <button
                  type="button"
                  onClick={addTeam}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Team
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {teams.map((team, idx) => {
                const style = TEAM_COLOR_STYLES[team.color];
                return (
                  <div
                    key={team.id}
                    className={`flex flex-wrap items-center gap-3 p-3 rounded-2xl border-2 ${style.softBg} ${style.border}`}
                  >
                    <span className="text-xs font-extrabold text-slate-500 w-6">#{idx + 1}</span>
                    <input
                      type="text"
                      value={team.name}
                      maxLength={24}
                      onChange={(e) => updateTeam(team.id, { name: e.target.value })}
                      className="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-white border border-slate-200 font-bold text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={`Team ${idx + 1}`}
                    />
                    <div className="flex items-center gap-1.5">
                      {COLOR_KEYS.map((colorKey) => (
                        <button
                          key={colorKey}
                          type="button"
                          onClick={() => updateTeam(team.id, { color: colorKey })}
                          className={`w-6 h-6 rounded-full ${TEAM_COLOR_STYLES[colorKey].dot} transition-transform ${
                            team.color === colorKey
                              ? 'scale-115 ring-2 ring-offset-2 ring-slate-700'
                              : 'opacity-50 hover:opacity-100'
                          }`}
                          title={TEAM_COLOR_STYLES[colorKey].label}
                        />
                      ))}
                    </div>
                    {teams.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeTeam(team.id)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 transition-colors"
                        title="Remove team"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Levels Selection */}
          <div className="space-y-2.5">
            <label className="text-sm font-extrabold text-slate-800">
              Select Levels to Compete ({selectedLevels.length} rounds per team)
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {([1, 2, 3, 4] as LevelNumber[]).map((lvl) => {
                const active = selectedLevels.includes(lvl);
                const meta = LEVEL_METADATA[lvl];
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => toggleLevel(lvl)}
                    className={`text-left p-3 rounded-2xl border-2 transition-all ${
                      active
                        ? 'bg-blue-50 border-blue-500 shadow-sm'
                        : 'bg-slate-50 border-slate-200 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-blue-700">Level {lvl}</div>
                    <div className="text-sm font-bold text-slate-800">{meta.shortTitle}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl font-bold text-slate-600 hover:bg-slate-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-extrabold text-white bg-gradient-to-r from-amber-500 to-purple-600 hover:from-amber-600 hover:to-purple-700 shadow-lg shadow-purple-500/20 transition-all active:scale-95"
          >
            <Play className="w-4 h-4" />
            Start Battle!
          </button>
        </div>
      </form>
    </div>
  );
};
