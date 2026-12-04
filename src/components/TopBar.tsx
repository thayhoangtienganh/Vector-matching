import React, { useEffect, useState } from 'react';
import {
  Home,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Settings2,
  Compass,
  Languages,
  User,
} from 'lucide-react';
import { GameMode } from '../types/game';

interface TopBarProps {
  currentView: 'home' | 'game' | 'summary' | 'teacher';
  mode?: GameMode;
  playerName: string;
  playerClass: string;
  soundEnabled: boolean;
  showVietnamese: boolean;
  onEditStudentInfo: () => void;
  onGoHome: () => void;
  onToggleSound: () => void;
  onToggleVietnamese: () => void;
  onOpenTeacherMode: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentView,
  mode,
  playerName,
  playerClass,
  soundEnabled,
  showVietnamese,
  onEditStudentInfo,
  onGoHome,
  onToggleSound,
  onToggleVietnamese,
  onOpenTeacherMode,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if browser blocks fullscreen
    }
  };

  const modeBadge =
    mode === 'practice'
      ? { label: 'Practice Mode', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' }
      : mode === 'challenge'
        ? { label: 'Challenge Mode', cls: 'bg-purple-100 text-purple-800 border-purple-200' }
        : mode === 'battle'
          ? { label: 'Classroom Battle', cls: 'bg-amber-100 text-amber-800 border-amber-200' }
          : null;

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-white/85 border-b border-slate-200/80 shadow-sm">
      <div className="max-w-6xl mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
        {/* Brand */}
        <button
          onClick={onGoHome}
          className="flex items-center gap-2.5 group text-left focus:outline-none"
          title="Go to Home"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Compass className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <div className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900">
              Vector Matching
            </div>
            <div className="text-[11px] sm:text-xs font-semibold text-blue-600">
              Math in English • Grade 12
            </div>
          </div>
        </button>

        {/* Active Mode Badge */}
        {currentView === 'game' && modeBadge && (
          <div
            className={`hidden md:inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${modeBadge.cls}`}
          >
            {modeBadge.label}
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Student Name & Class Pill (visible on all screen sizes, click to enter/switch student) */}
          <button
            type="button"
            onClick={onEditStudentInfo}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-bold border transition-colors max-w-[155px] sm:max-w-[220px] ${
              playerName && playerClass
                ? 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
            }`}
            title="Click to enter or change student name and class"
          >
            <User className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {playerName && playerClass
                ? `${playerName} • ${playerClass}`
                : showVietnamese
                  ? 'Điền tên & lớp'
                  : 'Name & Class'}
            </span>
          </button>

          {currentView !== 'home' && (
            <button
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              title="Home"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </button>
          )}

          <button
            onClick={onToggleVietnamese}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
              showVietnamese
                ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'
            }`}
            title="Toggle EN / VI Support"
          >
            <Languages className="w-4 h-4" />
            <span className="hidden sm:inline">{showVietnamese ? 'EN + VI' : 'EN Only'}</span>
          </button>

          <button
            onClick={onToggleSound}
            className={`p-2 rounded-xl border transition-colors ${
              soundEnabled
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-100'
            }`}
            title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            aria-label="Toggle sound"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {currentView !== 'teacher' && (
            <button
              onClick={onOpenTeacherMode}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-purple-700 bg-purple-50 border border-purple-200 hover:bg-purple-100 transition-colors"
              title="Teacher Mode"
            >
              <Settings2 className="w-4 h-4" />
              <span className="hidden md:inline">Teacher</span>
            </button>
          )}

          <button
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors"
            title={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="hidden lg:inline">{isFullscreen ? 'Exit' : 'Full Screen'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
