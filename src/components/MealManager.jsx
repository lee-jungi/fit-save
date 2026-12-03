import React, { useState, useMemo } from 'react';
import {
  CAMPUS_MENU_PRESETS,
  MEAL_CATEGORIES,
  MEAL_TIMES,
  calculateProteinValue,
} from '../data/presets.js';
import {
  SearchIcon,
  PlusIcon,
  TrashIcon,
  UtensilsIcon,
  InfoIcon,
} from './Icons.jsx';

export default function MealManager({
  meals,
  customFavorites = [],
  onAddMeal,
  onDeleteMeal,
  onAddFavorite,
  onDeleteFavorite,
}) {
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [showGradeGuide, setShowGradeGuide] = useState(false);
  const [showAddFavForm, setShowAddFavForm] = useState(false);
  const [saveToFavChecked, setSaveToFavChecked] = useState(false);

  const [form, setForm] = useState({
    name: '',
    mealTime: '점심',
    price: '',
    calories: '',
    carbs: '',
    protein: '',
    fat: '',
  });
  const [isCaloriesManual, setIsCaloriesManual] = useState(false);

  const [favForm, setFavForm] = useState({
    name: '',
    category: '내 메뉴',
    mealTime: '점심',
    price: '',
    calories: '',
    carbs: '',
    protein: '',
    fat: '',
  });
  const [isFavCalManual, setIsFavCalManual] = useState(false);

  const allFavorites = useMemo(
    () => [...customFavorites, ...CAMPUS_MENU_PRESETS],
    [customFavorites]
  );

  const filteredPresets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allFavorites.filter((item) => {
      const catOk = selectedCategory === '전체' || item.category === selectedCategory;
      const searchOk = !q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [allFavorites, selectedCategory, searchQuery]);

  const filteredMeals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return meals;
    return meals.filter((m) => m.name.toLowerCase().includes(q) || m.mealTime.toLowerCase().includes(q));
  }, [meals, searchQuery]);

  const previewProteinValue = calculateProteinValue(form.protein, form.price);

  const computeAutoKcal = (carbsVal, proteinVal, fatVal) => {
    if (carbsVal === '' && proteinVal === '' && fatVal === '') return '';
    const c = Math.max(0, Number(carbsVal) || 0);
    const p = Math.max(0, Number(proteinVal) || 0);
    const f = Math.max(0, Number(fatVal) || 0);
    return String(Math.round(c * 4 + p * 4 + f * 9));
  };

  const handleMacroChange = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (!isCaloriesManual) {
        next.calories = computeAutoKcal(next.carbs, next.protein, next.fat);
      }
      return next;
    });
  };

  const handleFavMacroChange = (field, value) => {
    setFavForm((prev) => {
      const next = { ...prev, [field]: value };
      if (!isFavCalManual) {
        next.calories = computeAutoKcal(next.carbs, next.protein, next.fat);
      }
      return next;
    });
  };

  const handleQuickAdd = (preset) => {
    onAddMeal({
      name: preset.name,
      mealTime: preset.mealTime,
      price: preset.price,
      calories: preset.calories,
      carbs: preset.carbs,
      protein: preset.protein,
      fat: preset.fat,
    });
  };

  const handleCreateFavorite = (e) => {
    e.preventDefault();
    if (!favForm.name.trim()) return;
    const carbs = Math.max(0, Number(favForm.carbs) || 0);
    const protein = Math.max(0, Number(favForm.protein) || 0);
    const fat = Math.max(0, Number(favForm.fat) || 0);
    const calories =
      Number(favForm.calories) > 0
        ? Math.round(Number(favForm.calories))
        : Math.round(carbs * 4 + protein * 4 + fat * 9);

    onAddFavorite({
      id: `fav-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: favForm.name.trim(),
      category: favForm.category || '내 메뉴',
      mealTime: favForm.mealTime,
      price: Math.max(0, Number(favForm.price) || 0),
      calories,
      carbs,
      protein,
      fat,
      isCustom: true,
    });

    setFavForm({
      name: '',
      category: '내 메뉴',
      mealTime: '점심',
      price: '',
      calories: '',
      carbs: '',
      protein: '',
      fat: '',
    });
    setIsFavCalManual(false);
    setShowAddFavForm(false);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const carbs = Math.max(0, Number(form.carbs) || 0);
    const protein = Math.max(0, Number(form.protein) || 0);
    const fat = Math.max(0, Number(form.fat) || 0);
    const inputCal = Number(form.calories);
    const calories = inputCal > 0 ? Math.round(inputCal) : Math.round(carbs * 4 + protein * 4 + fat * 9);
    const price = Math.max(0, Number(form.price) || 0);

    onAddMeal({
      name: form.name.trim(),
      mealTime: form.mealTime,
      price,
      calories,
      carbs,
      protein,
      fat,
    });

    if (saveToFavChecked) {
      onAddFavorite({
        id: `fav-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: form.name.trim(),
        category: '내 메뉴',
        mealTime: form.mealTime,
        price,
        calories,
        carbs,
        protein,
        fat,
        isCustom: true,
      });
    }

    setForm({
      name: '',
      mealTime: form.mealTime,
      price: '',
      calories: '',
      carbs: '',
      protein: '',
      fat: '',
    });
    setIsCaloriesManual(false);
    setSaveToFavChecked(false);
  };

  return (
    <div className="space-y-5">
      {/* Favorites Quick Add & Search Card */}
      <section className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
              <UtensilsIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">즐겨찾기</h2>
              <p className="text-xs text-slate-500">
                클릭 한 번으로 식단 기록 · 자주 먹는 메뉴를 직접 등록할 수 있습니다
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            <button
              type="button"
              onClick={() => setShowAddFavForm((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg transition-colors"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              {showAddFavForm ? '등록 닫기' : '메뉴 직접 등록'}
            </button>
            <button
              type="button"
              onClick={() => setShowGradeGuide((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2.5 py-1.5 rounded-lg"
            >
              <InfoIcon className="w-3.5 h-3.5" />
              가성비 등급 기준
            </button>
          </div>
        </div>

        {showAddFavForm && (
          <form
            onSubmit={handleCreateFavorite}
            className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-3"
          >
            <div className="text-xs font-extrabold text-emerald-900">
              나만의 즐겨찾기 메뉴 등록
            </div>
            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-12 sm:col-span-5">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">메뉴명 *</label>
                <input
                  type="text"
                  value={favForm.name}
                  onChange={(e) => setFavForm({ ...favForm, name: e.target.value })}
                  placeholder="예: 정문 국밥, 헬스장 프로틴바"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
              <div className="col-span-6 sm:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">분류</label>
                <select
                  value={favForm.category}
                  onChange={(e) => setFavForm({ ...favForm, category: e.target.value })}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {MEAL_CATEGORIES.filter((c) => c !== '전체').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-6 sm:col-span-4">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">가격 (원)</label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  value={favForm.price}
                  onChange={(e) => setFavForm({ ...favForm, price: e.target.value })}
                  placeholder="예: 6000"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="col-span-6 sm:col-span-3">
                <label className="block text-[11px] font-semibold text-sky-700 mb-1">탄수화물 (g)</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={favForm.carbs}
                  onChange={(e) => handleFavMacroChange('carbs', e.target.value)}
                  placeholder="0"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div className="col-span-6 sm:col-span-3">
                <label className="block text-[11px] font-semibold text-emerald-700 mb-1">단백질 (g)</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={favForm.protein}
                  onChange={(e) => handleFavMacroChange('protein', e.target.value)}
                  placeholder="0"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="col-span-6 sm:col-span-3">
                <label className="block text-[11px] font-semibold text-amber-700 mb-1">지방 (g)</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={favForm.fat}
                  onChange={(e) => handleFavMacroChange('fat', e.target.value)}
                  placeholder="0"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div className="col-span-6 sm:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  칼로리 (kcal)
                </label>
                <input
                  type="number"
                  min="0"
                  value={favForm.calories}
                  onChange={(e) => {
                    setIsFavCalManual(e.target.value !== '');
                    setFavForm({ ...favForm, calories: e.target.value });
                  }}
                  placeholder="자동계산"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddFavForm(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-emerald-100"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                즐겨찾기에 저장
              </button>
            </div>
          </form>
        )}

        {showGradeGuide && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-2">
            <div className="font-bold text-slate-900">
              가성비 단백질 지수 = (단백질 g ÷ 가격 원) × 1,000원
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 font-bold">
                S등급: 8.0g 이상
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-sky-100 text-sky-800 font-bold">
                A등급: 5.5~7.9g
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-800 font-bold">
                B등급: 3.0~5.4g
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-rose-100 text-rose-800 font-bold">
                C등급: 3.0g 미만
              </div>
            </div>
          </div>
        )}

        {/* Search + Category Filter */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="메뉴명 검색 (예: 제육, 닭가슴살, 프로틴, 돈까스...)"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {MEAL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Favorites Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto custom-scrollbar pr-1">
          {filteredPresets.map((item) => {
            const pv = calculateProteinValue(item.protein, item.price);
            return (
              <div
                key={item.id}
                onClick={() => handleQuickAdd(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleQuickAdd(item);
                  }
                }}
                className="group cursor-pointer text-left p-3 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {item.isCustom && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 shrink-0">
                        내 메뉴
                      </span>
                    )}
                    <span className="text-sm font-bold text-slate-800 truncate group-hover:text-emerald-800">
                      {item.name}
                    </span>
                    <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded border shrink-0 ${pv.badgeClass}`}>
                      {pv.grade} {item.price > 0 ? `(${pv.per1000Won.toFixed(1)}g)` : ''}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
                    ₩{Number(item.price || 0).toLocaleString()} · {item.calories}kcal · 탄{item.carbs}/단{item.protein}/지{item.fat}g
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {item.isCustom && onDeleteFavorite && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteFavorite(item.id);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="즐겨찾기에서 삭제"
                      aria-label={`${item.name} 즐겨찾기 삭제`}
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <span className="p-1.5 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <PlusIcon className="w-4 h-4" />
                  </span>
                </div>
              </div>
            );
          })}
          {filteredPresets.length === 0 && (
            <div className="col-span-full py-6 text-center text-xs text-slate-400">
              검색어와 일치하는 즐겨찾기 메뉴가 없습니다. &quot;메뉴 직접 등록&quot;으로 추가해 보세요!
            </div>
          )}
        </div>
      </section>

      {/* Manual Food Input Form */}
      <section className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="text-base font-extrabold text-slate-900">직접 음식 입력하기</h2>
          {/* Live Protein Value Preview */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">예상 가성비 단백질 지수:</span>
            <span className={`font-extrabold px-2 py-0.5 rounded-lg border tabular-nums ${previewProteinValue.badgeClass}`}>
              {Number(form.price) > 0
                ? `${previewProteinValue.grade}등급 · 1,000원당 ${previewProteinValue.per1000Won.toFixed(1)}g`
                : '가격·단백질 입력 시 자동 계산'}
            </span>
          </div>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-3">
          <div className="grid grid-cols-12 gap-2.5">
            <div className="col-span-12 sm:col-span-5">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">음식명 *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="예: 정문 앞 김치찌개"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div className="col-span-6 sm:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">식사 구분</label>
              <select
                value={form.mealTime}
                onChange={(e) => setForm({ ...form, mealTime: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {MEAL_TIMES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-6 sm:col-span-4">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">가격 (원)</label>
              <input
                type="number"
                min="0"
                step="100"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="예: 6500"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="col-span-6 sm:col-span-3">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-semibold text-slate-600">
                  칼로리 (kcal)
                </label>
                {isCaloriesManual ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsCaloriesManual(false);
                      setForm((prev) => ({
                        ...prev,
                        calories: computeAutoKcal(prev.carbs, prev.protein, prev.fat),
                      }));
                    }}
                    className="text-[10px] font-bold text-indigo-600 hover:underline"
                  >
                    자동계산
                  </button>
                ) : (
                  <span className="text-[10px] font-semibold text-emerald-600">자동반영</span>
                )}
              </div>
              <input
                type="number"
                min="0"
                value={form.calories}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '') {
                    setIsCaloriesManual(false);
                    setForm((prev) => ({
                      ...prev,
                      calories: computeAutoKcal(prev.carbs, prev.protein, prev.fat),
                    }));
                  } else {
                    setIsCaloriesManual(true);
                    setForm((prev) => ({ ...prev, calories: val }));
                  }
                }}
                placeholder="탄·단·지 입력 시 자동 계산"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="col-span-6 sm:col-span-3">
              <label className="block text-[11px] font-semibold text-sky-700 mb-1">탄수화물 (g)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={form.carbs}
                onChange={(e) => handleMacroChange('carbs', e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="col-span-6 sm:col-span-3">
              <label className="block text-[11px] font-semibold text-emerald-700 mb-1">단백질 (g)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={form.protein}
                onChange={(e) => handleMacroChange('protein', e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="col-span-6 sm:col-span-3">
              <label className="block text-[11px] font-semibold text-amber-700 mb-1">지방 (g)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={form.fat}
                onChange={(e) => handleMacroChange('fat', e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={saveToFavChecked}
              onChange={(e) => setSaveToFavChecked(e.target.checked)}
              className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span>이 음식을 <strong>즐겨찾기</strong>에도 함께 저장하기</span>
          </label>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            오늘 식단에 추가하기
          </button>
        </form>
      </section>

      {/* Logged Food Cards */}
      <section className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900">
            오늘 등록된 식단 ({filteredMeals.length}건)
          </h2>
          <span className="text-xs text-slate-500">최신 등록순</span>
        </div>

        {filteredMeals.length === 0 ? (
          <div className="py-10 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50">
            <p className="text-sm font-semibold text-slate-500">등록된 식단이 없습니다.</p>
            <p className="text-xs text-slate-400 mt-1">
              위 학식·편의점 퀵 메뉴를 누르거나 직접 음식을 입력해 보세요.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredMeals.map((meal) => {
              const pv = calculateProteinValue(meal.protein, meal.price);
              return (
                <article
                  key={meal.id}
                  className="p-4 rounded-xl border border-slate-200/90 hover:border-slate-300 bg-slate-50/50 hover:bg-white transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-200/80 text-slate-700">
                        {meal.mealTime}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-900 truncate">
                        {meal.name}
                      </h3>
                      <span className="text-xs font-semibold text-slate-500 tabular-nums">
                        ₩{Number(meal.price || 0).toLocaleString()}
                      </span>
                      <div className="relative group/tip inline-flex items-center">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full border cursor-help tabular-nums ${pv.badgeClass}`}
                        >
                          가성비 {pv.grade}등급 ·{' '}
                          {meal.price > 0 ? `${pv.per1000Won.toFixed(1)}g/천원` : '가격 미입력'}
                        </span>
                        <div className="pointer-events-none opacity-0 group-hover/tip:opacity-100 transition-opacity absolute left-0 bottom-full mb-1.5 w-60 p-2.5 rounded-xl bg-slate-900 text-white text-[11px] shadow-xl z-20">
                          <div className="font-bold">{pv.label}</div>
                          <div className="text-slate-300 mt-0.5">{pv.description}</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap text-xs tabular-nums">
                      <span className="font-extrabold text-slate-900">
                        {Number(meal.calories).toLocaleString()} kcal
                      </span>
                      <span className="text-slate-300">|</span>
                      <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-800 font-semibold">
                        탄수화물 {meal.carbs}g
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold">
                        단백질 {meal.protein}g
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-semibold">
                        지방 {meal.fat}g
                      </span>
                      {meal.addedAt && (
                        <span className="text-[11px] text-slate-400 ml-1">{meal.addedAt}</span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteMeal(meal.id)}
                    className="self-end sm:self-center inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                    aria-label={`${meal.name} 삭제`}
                  >
                    <TrashIcon className="w-4 h-4" />
                    삭제
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
