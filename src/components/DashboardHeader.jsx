import React from 'react';
import { calculateProteinValue, calculateGoalRecommendations } from '../data/presets.js';
import { FlameIcon, SlidersIcon, RotateCcwIcon, TrophyIcon } from './Icons.jsx';

function MacroRing({ label, current, target, colorHex, trackClass, badgeClass, unit = 'g' }) {
  const safeTarget = Math.max(1, target);
  const rawPct = (current / safeTarget) * 100;
  const clampedPct = Math.min(100, Math.max(0, rawPct));
  const isOver = current > target;

  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

  const ringStroke = isOver ? '#e11d48' : colorHex;
  const diff = Math.round((target - current) * 10) / 10;

  return (
    <div className="flex flex-col justify-between p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 hover:border-slate-300 transition-colors">
      <div className="flex items-center justify-between gap-3">
        <div className="relative w-[72px] h-[72px] shrink-0 flex items-center justify-center">
          <svg className="w-[72px] h-[72px] -rotate-90" viewBox="0 0 76 76">
            <circle
              cx="38"
              cy="38"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="7"
              className="text-slate-200"
            />
            <circle
              cx="38"
              cy="38"
              r={radius}
              fill="none"
              stroke={ringStroke}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-xs font-extrabold tabular-nums ${isOver ? 'text-rose-600' : 'text-slate-800'}`}>
              {Math.round(rawPct)}%
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${badgeClass}`}>
              {label}
            </span>
            {isOver && (
              <span className="text-[11px] font-bold text-rose-600">초과</span>
            )}
          </div>
          <div className="text-lg font-extrabold text-slate-900 tabular-nums leading-tight">
            {Math.round(current * 10) / 10}
            <span className="text-xs font-medium text-slate-500 ml-0.5">
              / {target}{unit}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
            {diff >= 0 ? `남은 목표 ${diff}${unit}` : `${Math.abs(diff)}${unit} 초과`}
          </div>
        </div>
      </div>

      {/* Horizontal mini bar */}
      <div className="mt-3 w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${isOver ? 'bg-rose-500' : trackClass}`}
          style={{ width: `${Math.min(100, rawPct)}%` }}
        />
      </div>
    </div>
  );
}

export default function DashboardHeader({
  goals,
  bodyStats,
  activeGoalType,
  totals,
  onChangeBodyStats,
  onApplyRecommendation,
  onOpenGoalModal,
  onResetSample,
  onClearAll,
}) {
  const bodyCalc = calculateGoalRecommendations(bodyStats);

  const handleBodyStatInput = (field, raw) => {
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    const valid = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : cleaned;
    onChangeBodyStats({ ...bodyStats, [field]: valid });
  };
  const totalCalories = totals.calories;
  const goalPct = goals.calories > 0 ? (totalCalories / goals.calories) * 100 : 0;
  const remainingCalories = goals.calories - totalCalories;

  const isExceeded = remainingCalories < 0 || goalPct > 100;
  const isNearLimit = !isExceeded && goalPct >= 85;

  const barColorClass = isExceeded
    ? 'bg-gradient-to-r from-rose-500 to-red-600'
    : isNearLimit
    ? 'bg-gradient-to-r from-amber-400 to-orange-500'
    : 'bg-gradient-to-r from-emerald-500 to-teal-500';

  const statusBadge = isExceeded
    ? { text: '목표 초과 주의', cls: 'bg-rose-100 text-rose-700 border-rose-200' }
    : isNearLimit
    ? { text: '목표 임박', cls: 'bg-amber-100 text-amber-800 border-amber-200' }
    : { text: '안정적 진행 중', cls: 'bg-emerald-100 text-emerald-700 border-emerald-200' };

  const avgProteinValue = calculateProteinValue(totals.protein, totals.price);

  const todayLabel = new Date().toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });

  return (
    <header className="space-y-4">
      {/* Top Navbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white rounded-2xl px-5 py-4 border border-slate-200/80 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-indigo-100 shrink-0">
            <FlameIcon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                Fit &amp; Save
              </h1>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                식단·영양 통합 대시보드
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {todayLabel} · 학식 가성비·영양소·보충제 관리까지 한 번에
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onOpenGoalModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm transition-colors"
          >
            <SlidersIcon className="w-3.5 h-3.5" />
            목표 설정 ({goals.calories.toLocaleString()} kcal)
          </button>
          <button
            type="button"
            onClick={onResetSample}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
            title="기본 예시 데이터로 되돌리기"
          >
            <RotateCcwIcon className="w-3.5 h-3.5" />
            예시 데이터
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          >
            오늘 비우기
          </button>
        </div>
      </div>

      {/* Main Dashboard Hero Card */}
      <section className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Left: Calorie Progress */}
          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-700">오늘 목표 열량 달성도</span>
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${statusBadge.cls}`}>
                  {statusBadge.text}
                </span>
              </div>
              <div className="text-xs font-semibold text-slate-500 tabular-nums">
                달성률 <span className={`text-sm font-extrabold ${isExceeded ? 'text-rose-600' : 'text-slate-900'}`}>{Math.round(goalPct)}%</span>
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-3 flex-wrap">
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums ${isExceeded ? 'text-rose-600' : 'text-slate-900'}`}>
                  {totalCalories.toLocaleString()}
                </span>
                <span className="text-base font-semibold text-slate-400 tabular-nums">
                  / {goals.calories.toLocaleString()} kcal
                </span>
              </div>
              <div className="text-sm font-bold tabular-nums">
                {remainingCalories >= 0 ? (
                  <span className="text-emerald-600">
                    남은 칼로리 {remainingCalories.toLocaleString()} kcal
                  </span>
                ) : (
                  <span className="text-rose-600">
                    목표 대비 {Math.abs(remainingCalories).toLocaleString()} kcal 초과!
                  </span>
                )}
              </div>
            </div>

            {/* Main Calorie Progress Bar */}
            <div className="relative w-full h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${barColorClass}`}
                style={{ width: `${Math.min(100, Math.max(0, goalPct))}%` }}
              />
            </div>
          </div>

          {/* Right: Fit & Save Quick KPIs */}
          <div className="grid grid-cols-2 lg:w-72 gap-3 shrink-0">
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white">
              <div className="text-[11px] font-medium text-slate-300">오늘 총 식비</div>
              <div className="text-xl font-extrabold tabular-nums mt-1">
                ₩{totals.price.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
                등록 메뉴 {totals.count}건
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-800">평균 단백질 가성비</span>
                <TrophyIcon className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-xl font-extrabold text-slate-900 tabular-nums">
                  {totals.price > 0 ? `${avgProteinValue.per1000Won.toFixed(1)}g` : '-'}
                </span>
                {totals.price > 0 && (
                  <span className={`text-[11px] font-extrabold px-1.5 py-0.5 rounded border ${avgProteinValue.badgeClass}`}>
                    {avgProteinValue.grade}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-emerald-700 mt-1">1,000원당 단백질</div>
            </div>
          </div>
        </div>

        {/* 3 Major Nutrients Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-2 border-t border-slate-100">
          <MacroRing
            label="탄수화물"
            current={totals.carbs}
            target={goals.carbs}
            colorHex="#0ea5e9"
            trackClass="bg-sky-500"
            badgeClass="bg-sky-100 text-sky-800"
          />
          <MacroRing
            label="단백질"
            current={totals.protein}
            target={goals.protein}
            colorHex="#10b981"
            trackClass="bg-emerald-500"
            badgeClass="bg-emerald-100 text-emerald-800"
          />
          <MacroRing
            label="지방"
            current={totals.fat}
            target={goals.fat}
            colorHex="#f59e0b"
            trackClass="bg-amber-500"
            badgeClass="bg-amber-100 text-amber-800"
          />
        </div>

        {/* Body Composition & 4 Goal Recommendations */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-extrabold text-slate-900">
                  내 체성분 기반 목표 열량 계산
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 tabular-nums">
                  기초대사량 {bodyCalc.bmr.toLocaleString()} kcal · 유지열량 {bodyCalc.tdee.toLocaleString()} kcal
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                몸무게·골격근량·체지방을 입력하면 제지방량({bodyCalc.lbm}kg) 기준으로 4가지 유형별 목표를 자동 추천합니다
              </p>
            </div>

            {/* Body Stat Inputs (Direct Keyboard Numeric Entry) */}
            <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center">
              <label className="flex flex-col bg-slate-50 border border-slate-200 focus-within:border-indigo-400 focus-within:bg-white rounded-xl px-3 py-1.5 transition-colors">
                <span className="text-[10px] font-bold text-slate-500">몸무게 (kg)</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={bodyStats.weightKg}
                  onChange={(e) => handleBodyStatInput('weightKg', e.target.value)}
                  placeholder="80"
                  className="w-full sm:w-20 bg-transparent text-sm font-extrabold text-slate-900 tabular-nums focus:outline-none"
                />
              </label>

              <label className="flex flex-col bg-slate-50 border border-slate-200 focus-within:border-indigo-400 focus-within:bg-white rounded-xl px-3 py-1.5 transition-colors">
                <span className="text-[10px] font-bold text-slate-500">골격근량 (kg)</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={bodyStats.muscleKg}
                  onChange={(e) => handleBodyStatInput('muscleKg', e.target.value)}
                  placeholder="40"
                  className="w-full sm:w-20 bg-transparent text-sm font-extrabold text-slate-900 tabular-nums focus:outline-none"
                />
              </label>

              <div className="flex flex-col bg-slate-50 border border-slate-200 focus-within:border-indigo-400 focus-within:bg-white rounded-xl px-3 py-1.5 transition-colors">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold text-slate-500">체지방</span>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeBodyStats({
                        ...bodyStats,
                        bodyFatUnit: bodyStats.bodyFatUnit === '%' ? 'kg' : '%',
                        bodyFat:
                          bodyStats.bodyFatUnit === '%'
                            ? bodyCalc.bodyFatKg
                            : bodyCalc.bodyFatPct,
                      })
                    }
                    className="text-[10px] font-extrabold px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-700 hover:bg-indigo-200"
                    title="단위 전환 (kg / %)"
                  >
                    {bodyStats.bodyFatUnit === '%' ? '%' : 'kg'} ⇄
                  </button>
                </div>
                <input
                  type="text"
                  inputMode="decimal"
                  value={bodyStats.bodyFat}
                  onChange={(e) => handleBodyStatInput('bodyFat', e.target.value)}
                  placeholder="14.5"
                  className="w-full sm:w-20 bg-transparent text-sm font-extrabold text-slate-900 tabular-nums focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 4 Goal Type Recommendation Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {bodyCalc.recommendations.map((rec) => {
              const isSelected =
                activeGoalType === rec.id &&
                goals.calories === rec.calories &&
                goals.protein === rec.protein;

              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => onApplyRecommendation(rec)}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50/80 hover:bg-indigo-50/60 border-slate-200 hover:border-indigo-300 text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-extrabold">{rec.name}</span>
                    <span
                      className={`text-xs font-extrabold tabular-nums ${
                        isSelected ? 'text-indigo-100' : 'text-indigo-600'
                      }`}
                    >
                      {rec.calories.toLocaleString()} kcal
                    </span>
                  </div>
                  <p
                    className={`text-[11px] mt-0.5 truncate ${
                      isSelected ? 'text-indigo-100' : 'text-slate-500'
                    }`}
                  >
                    {rec.desc}
                  </p>
                  <div
                    className={`text-[11px] font-bold mt-1.5 tabular-nums ${
                      isSelected ? 'text-white' : 'text-slate-700'
                    }`}
                  >
                    탄{rec.carbs} · 단{rec.protein} · 지{rec.fat}g
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </header>
  );
}
