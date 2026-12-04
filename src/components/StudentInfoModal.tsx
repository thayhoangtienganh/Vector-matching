import React, { useEffect, useState } from 'react';
import { GraduationCap, Play, Save, User, Users, X } from 'lucide-react';

interface StudentInfoModalProps {
  initialName: string;
  initialClass: string;
  showVietnamese: boolean;
  isStartingGame: boolean;
  onConfirm: (name: string, className: string) => void;
  onClose: () => void;
}

export const StudentInfoModal: React.FC<StudentInfoModalProps> = ({
  initialName,
  initialClass,
  showVietnamese,
  isStartingGame,
  onConfirm,
  onClose,
}) => {
  const [name, setName] = useState(initialName);
  const [className, setClassName] = useState(initialClass);
  const [error, setError] = useState('');

  useEffect(() => {
    setName(initialName);
    setClassName(initialClass);
    setError('');
  }, [initialName, initialClass]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedClass = className.trim();

    if (!trimmedName) {
      setError(
        showVietnamese
          ? 'Vui lòng nhập họ và tên học sinh.'
          : 'Please enter your full name.'
      );
      return;
    }
    if (!trimmedClass) {
      setError(
        showVietnamese
          ? 'Vui lòng nhập tên lớp (ví dụ: 12A1, 12GDTX).'
          : 'Please enter your class (e.g., 12A1).'
      );
      return;
    }

    onConfirm(trimmedName, trimmedClass);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-popIn"
      >
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold">Student Information</h2>
              <p className="text-xs text-blue-100">
                {showVietnamese
                  ? 'Điền họ tên và lớp để lưu kết quả cho giáo viên'
                  : 'Enter your name and class to save your score'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Inputs */}
        <div className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-sm font-extrabold text-slate-800">
              <User className="w-4 h-4 text-blue-600" />
              <span>
                Full Name {showVietnamese ? '• Họ và tên' : ''}
                <span className="text-rose-500 ml-0.5">*</span>
              </span>
            </label>
            <input
              type="text"
              autoFocus
              maxLength={50}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Nguyễn Minh Anh"
              className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none font-semibold text-slate-900 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-sm font-extrabold text-slate-800">
              <Users className="w-4 h-4 text-purple-600" />
              <span>
                Class {showVietnamese ? '• Lớp' : ''}
                <span className="text-rose-500 ml-0.5">*</span>
              </span>
            </label>
            <input
              type="text"
              maxLength={30}
              value={className}
              onChange={(e) => {
                setClassName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. 12A1, 12GDTX"
              className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-purple-500 focus:outline-none font-semibold text-slate-900 transition-colors"
            />
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
              {error}
            </div>
          )}

          <div className="pt-1 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl font-bold text-sm text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-extrabold text-sm text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/20 transition-all active:scale-95"
            >
              {isStartingGame ? (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>{showVietnamese ? 'Bắt đầu chơi' : 'Start Playing'}</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{showVietnamese ? 'Lưu thông tin' : 'Save Info'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
