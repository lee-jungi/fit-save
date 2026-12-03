import React, { useState, useEffect, useMemo } from 'react';
import {
  DEFAULT_GOALS,
  DEFAULT_BODY_STATS,
  SUPPLEMENTS_CONFIG,
  INITIAL_MEALS,
  INITIAL_SUPPLEMENT_LOGS,
  calculateProteinValue,
} from './data/presets.js';
import DashboardHeader from './components/DashboardHeader.jsx';
import GoalSettingsModal from './components/GoalSettingsModal.jsx';
import MealManager from './components/MealManager.jsx';
import SupplementDashboard, { CaffeineWarningModal } from './components/SupplementDashboard.jsx';

const STORAGE_KEY = 'fit_and_save_v5';

function getCurrentTimeLabel() {
  return new Date().toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function loadSavedState() {
  try {
    const rawV5 = localStorage.getItem(STORAGE_KEY);
    if (rawV5) return JSON.parse(rawV5);

    const rawV4 = localStorage.getItem('campus_fit_save_v4');
    if (rawV4) {
      const oldData = JSON.parse(rawV4);
      return {
        goals: oldData.goals,
        bodyStats: oldData.bodyStats,
        activeGoalType: oldData.activeGoalType,
        meals: oldData.meals,
        customFavorites: oldData.customFavorites,
        supplements: [...SUPPLEMENTS_CONFIG, ...(oldData.customSupplements || [])],
        supplementLogs: oldData.supplementLogs,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [goals, setGoals] = useState(() => saved?.goals || DEFAULT_GOALS);
  const [bodyStats, setBodyStats] = useState(() => saved?.bodyStats || DEFAULT_BODY_STATS);
  const [activeGoalType, setActiveGoalType] = useState(() => saved?.activeGoalType || 'lean-mass');
  const [meals, setMeals] = useState(() => saved?.meals || INITIAL_MEALS);
  const [customFavorites, setCustomFavorites] = useState(() => saved?.customFavorites || []);
  const [supplements, setSupplements] = useState(
    () => saved?.supplements || SUPPLEMENTS_CONFIG
  );
  const [supplementLogs, setSupplementLogs] = useState(
    () => saved?.supplementLogs || INITIAL_SUPPLEMENT_LOGS
  );

  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [caffeineWarning, setCaffeineWarning] = useState({ open: false, lastLogId: null });

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          goals,
          bodyStats,
          activeGoalType,
          meals,
          customFavorites,
          supplements,
          supplementLogs,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [goals, bodyStats, activeGoalType, meals, customFavorites, supplements, supplementLogs]);

  // Meal totals
  const mealTotals = useMemo(() => {
    return meals.reduce(
      (acc, m) => ({
        calories: acc.calories + (Number(m.calories) || 0),
        carbs: acc.carbs + (Number(m.carbs) || 0),
        protein: acc.protein + (Number(m.protein) || 0),
        fat: acc.fat + (Number(m.fat) || 0),
        price: acc.price + (Number(m.price) || 0),
        count: acc.count + 1,
      }),
      { calories: 0, carbs: 0, protein: 0, fat: 0, price: 0, count: 0 }
    );
  }, [meals]);

  // Supplement totals
  const supplementTotals = useMemo(() => {
    return supplementLogs.reduce((acc, log) => {
      acc[log.key] = (acc[log.key] || 0) + (Number(log.amount) || 0);
      return acc;
    }, {});
  }, [supplementLogs]);

  // Best protein value meal highlight
  const bestValueMeal = useMemo(() => {
    const priced = meals.filter((m) => Number(m.price) > 0);
    if (priced.length === 0) return null;
    return priced.reduce((best, cur) => {
      const bestPv = calculateProteinValue(best.protein, best.price).per1000Won;
      const curPv = calculateProteinValue(cur.protein, cur.price).per1000Won;
      return curPv > bestPv ? cur : best;
    });
  }, [meals]);

  const handleApplyRecommendation = (rec) => {
    setActiveGoalType(rec.id);
    setGoals({
      calories: rec.calories,
      carbs: rec.carbs,
      protein: rec.protein,
      fat: rec.fat,
    });
  };

  const handleAddMeal = (mealData) => {
    const newMeal = {
      id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...mealData,
      addedAt: getCurrentTimeLabel(),
    };
    setMeals((prev) => [newMeal, ...prev]);
  };

  const handleDeleteMeal = (id) => {
    setMeals((prev) => prev.filter((m) => m.id !== id));
  };

  const handleAddFavorite = (favItem) => {
    setCustomFavorites((prev) => [favItem, ...prev]);
  };

  const handleDeleteFavorite = (id) => {
    setCustomFavorites((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddSupplement = (config, amount, label) => {
    const numAmount = Number(amount) || 0;
    if (numAmount <= 0) return;

    const newLog = {
      id: `supp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      key: config.key,
      name: config.name,
      label,
      amount: numAmount,
      unit: config.unit,
      addedAt: getCurrentTimeLabel(),
    };

    const prevCaffeine = supplementTotals.caffeine || 0;
    const nextCaffeine = config.key === 'caffeine' ? prevCaffeine + numAmount : prevCaffeine;

    setSupplementLogs((prev) => [newLog, ...prev]);

    if (config.key === 'caffeine' && nextCaffeine > 400) {
      setCaffeineWarning({ open: true, lastLogId: newLog.id });
    }
  };

  const handleDeleteSupplementLog = (id) => {
    setSupplementLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddSupplementItem = (newConfig) => {
    setSupplements((prev) => {
      if (prev.some((item) => item.key === newConfig.key)) return prev;
      return [...prev, newConfig];
    });
  };

  const handleDeleteSupplementItem = (key) => {
    setSupplements((prev) => prev.filter((item) => item.key !== key));
    setSupplementLogs((prev) => prev.filter((log) => log.key !== key));
  };

  const handleUndoCaffeine = () => {
    if (caffeineWarning.lastLogId) {
      handleDeleteSupplementLog(caffeineWarning.lastLogId);
    }
    setCaffeineWarning({ open: false, lastLogId: null });
  };

  const handleResetSample = () => {
    setGoals(DEFAULT_GOALS);
    setBodyStats(DEFAULT_BODY_STATS);
    setActiveGoalType('lean-mass');
    setMeals(INITIAL_MEALS);
    setCustomFavorites([]);
    setSupplements(SUPPLEMENTS_CONFIG);
    setSupplementLogs(INITIAL_SUPPLEMENT_LOGS);
  };

  const handleClearAll = () => {
    setMeals([]);
    setSupplementLogs([]);
  };

  return (
    <div className="min-h-screen bg-slate-100/80 text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <DashboardHeader
          goals={goals}
          bodyStats={bodyStats}
          activeGoalType={activeGoalType}
          totals={mealTotals}
          onChangeBodyStats={setBodyStats}
          onApplyRecommendation={handleApplyRecommendation}
          onOpenGoalModal={() => setIsGoalModalOpen(true)}
          onResetSample={handleResetSample}
          onClearAll={handleClearAll}
        />

        {/* Best Protein Value Banner */}
        {bestValueMeal && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-full bg-white/20 font-extrabold">
                오늘의 가성비 MVP
              </span>
              <span className="font-extrabold text-sm">{bestValueMeal.name}</span>
              <span className="text-emerald-100 tabular-nums">
                (1,000원당 단백질{' '}
                {calculateProteinValue(bestValueMeal.protein, bestValueMeal.price).per1000Won.toFixed(1)}
                g ·{' '}
                {calculateProteinValue(bestValueMeal.protein, bestValueMeal.price).grade}등급)
              </span>
            </div>
            <span className="text-emerald-100 font-medium">
              오늘 식비 ₩{mealTotals.price.toLocaleString()}으로 단백질 {Math.round(mealTotals.protein * 10) / 10}g 확보!
            </span>
          </div>
        )}

        {/* Main 2-Column Workspace */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <MealManager
              meals={meals}
              customFavorites={customFavorites}
              onAddMeal={handleAddMeal}
              onDeleteMeal={handleDeleteMeal}
              onAddFavorite={handleAddFavorite}
              onDeleteFavorite={handleDeleteFavorite}
            />
          </div>

          <div className="lg:col-span-5">
            <SupplementDashboard
              supplements={supplements}
              supplementTotals={supplementTotals}
              supplementLogs={supplementLogs}
              onAddSupplement={handleAddSupplement}
              onDeleteSupplementLog={handleDeleteSupplementLog}
              onAddSupplementItem={handleAddSupplementItem}
              onDeleteSupplementItem={handleDeleteSupplementItem}
            />
          </div>
        </main>

        <footer className="text-center text-xs text-slate-400 py-4">
          Fit &amp; Save · 맞춤형 식단 · 가성비 단백질 · 보충제 대시보드
        </footer>
      </div>

      {/* Modals */}
      <GoalSettingsModal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        goals={goals}
        bodyStats={bodyStats}
        onSave={(nextGoals) => {
          setActiveGoalType('custom');
          setGoals(nextGoals);
        }}
      />

      <CaffeineWarningModal
        isOpen={caffeineWarning.open}
        currentMg={Math.round((supplementTotals.caffeine || 0) * 10) / 10}
        onClose={() => setCaffeineWarning({ open: false, lastLogId: null })}
        onUndoLast={handleUndoCaffeine}
      />
    </div>
  );
}
