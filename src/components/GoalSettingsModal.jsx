import React, { useState, useEffect } from 'react';
import { calculateGoalRecommendations } from '../data/presets.js';
import { XIcon, SlidersIcon } from './Icons.jsx';

export default function GoalSettingsModal({ isOpen, onClose, goals, bodyStats, onSave }) {
  const [form, setForm] = useState(goals);

  useEffect(() => {
    if (isOpen) {
      setForm(goals);
    }
  }, [isOpen, goals]);

  if (!isOpen) return null;

  const { recommendations } = calculateGoalRecommendations(bodyStats);

  const macroEstimatedKcal =
    Math.round(Number(form.carbs || 0) * 4 + Number(form.protein || 0) * 4 + Number(form.fat || 0) * 9);

  const handlePreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      calories: preset.calories,
      carbs: preset.carbs,
      protein: preset.protein,
      fat: preset.fat,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      calories: Math.max(800, Number(form.calories) || 2500),
      carbs: Math.max(0, Number(form.carbs) || 0),
      protein: Math.max(0, Number(form.protein) || 0),
      fat: Math.max(0, Number(form.fat) || 0),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-100 text-indigo-600">
              <SlidersIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">하루 목표 열량 및 영양소 설정</h2>
              <p className="text-xs text-slate-500">나에게 맞는 캠퍼스 식단 목표치를 설정하세요</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
            aria-label="닫기"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
              체성분 기반 4가지 맞춤 프리셋
            </p>
            <div className="grid grid-cols-2 gap-2">
              {recommendations.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePreset(preset)}
                  className="text-left p-3 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800 group-hover:text-indigo-700">
                      {preset.name}
                    </span>
                    <span className="text-xs font-semibold text-indigo-600 tabular-nums">
                      {preset.calories.toLocaleString()} kcal
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{preset.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                목표 칼로리 (kcal)
              </label>
              <input
                type="number"
                min="800"
                max="6000"
                step="50"
                value={form.calories}
                onChange={(e) => setForm({ ...form, calories: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-sky-700 mb-1.5">
                목표 탄수화물 (g)
              </label>
              <input
                type="number"
                min="0"
                max="1000"
                value={form.carbs}
                onChange={(e) => setForm({ ...form, carbs: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-700 mb-1.5">
                목표 단백질 (g)
              </label>
              <input
                type="number"
                min="0"
                max="500"
                value={form.protein}
                onChange={(e) => setForm({ ...form, protein: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                required
              />
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-semibold text-amber-700 mb-1.5">
                목표 지방 (g)
              </label>
              <input
                type="number"
                min="0"
                max="300"
                value={form.fat}
                onChange={(e) => setForm({ ...form, fat: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                required
              />
            </div>

            <div className="col-span-2 sm:col-span-1 flex items-end">
              <div className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                <div className="font-medium">탄·단·지 환산 열량</div>
                <div className="font-bold text-slate-800 text-sm tabular-nums mt-0.5">
                  {macroEstimatedKcal.toLocaleString()} kcal
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition-colors"
            >
              목표 저장하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
