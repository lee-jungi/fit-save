import React, { useState } from 'react';
import { SUPPLEMENTS_CONFIG, SUPPLEMENT_LIBRARY } from '../data/presets.js';
import { PillIcon, AlertTriangleIcon, XIcon, TrashIcon, PlusIcon, HelpCircleIcon } from './Icons.jsx';

export function CaffeineWarningModal({ isOpen, currentMg, onClose, onUndoLast }) {
  if (!isOpen) return null;

  const overMg = Math.round((currentMg - 400) * 10) / 10;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl border-2 border-rose-400 w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 bg-rose-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/20">
              <AlertTriangleIcon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold">카페인 일일 상한 초과 경고!</h3>
              <p className="text-xs text-rose-100">식약처 성인 일일 권장 상한(400mg) 초과</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-rose-100 hover:text-white hover:bg-white/15"
            aria-label="닫기"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-center">
            <div className="text-xs font-bold text-rose-700">현재 누적 카페인 섭취량</div>
            <div className="text-3xl font-extrabold text-rose-600 tabular-nums mt-1">
              {currentMg} mg
              <span className="text-sm font-semibold text-rose-400 ml-1">/ 400 mg</span>
            </div>
            <div className="text-xs font-bold text-rose-700 mt-1 tabular-nums">
              안전 상한보다 +{overMg} mg 초과했습니다
            </div>
          </div>

          <div className="text-xs text-slate-700 space-y-1.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200 leading-relaxed">
            <p className="font-bold text-slate-900">주의 및 권장 조치</p>
            <p>• 과도한 카페인은 <strong>심계항진, 손 떨림, 위장 장애, 수면 질 저하</strong>를 유발할 수 있습니다.</p>
            <p>• 오늘 남은 시간 동안 커피·에너지음료·프리워크아웃 추가 섭취를 중단하세요.</p>
            <p>• 물 500ml 이상을 충분히 섭취해 배출을 도와주세요.</p>
          </div>

          <div className="flex items-center gap-2.5">
            {onUndoLast && (
              <button
                type="button"
                onClick={onUndoLast}
                className="flex-1 py-2.5 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-colors"
              >
                방금 입력 취소하기
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors"
            >
              확인했습니다
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SupplementDashboard({
  supplements = [],
  supplementTotals,
  supplementLogs,
  onAddSupplement,
  onDeleteSupplementLog,
  onAddSupplementItem,
  onDeleteSupplementItem,
}) {
  const [customAmounts, setCustomAmounts] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [showLibraryHelp, setShowLibraryHelp] = useState(false);
  const [openInfoKeys, setOpenInfoKeys] = useState({});
  const [libSearch, setLibSearch] = useState('');
  const [newSupp, setNewSupp] = useState({
    name: '',
    unit: 'mg',
    target: '',
    serving: '',
    maxSafe: '',
    guide: '',
  });

  const addedKeys = new Set(supplements.map((s) => s.key));
  const libraryCatalog = [...SUPPLEMENT_LIBRARY, ...SUPPLEMENTS_CONFIG];

  const filteredLibrary = libraryCatalog.filter((item) => {
    const q = libSearch.trim().toLowerCase();
    return (
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.guide.toLowerCase().includes(q) ||
      (item.effect && item.effect.toLowerCase().includes(q))
    );
  });

  const toggleItemInfo = (key) => {
    setOpenInfoKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleQuickAddFromLibrary = (libItem) => {
    if (addedKeys.has(libItem.key)) return;
    onAddSupplementItem({
      ...libItem,
      fromLibrary: true,
    });
  };

  const handleCustomAdd = (e, config) => {
    e.preventDefault();
    const val = Number(customAmounts[config.key]);
    if (!val || val <= 0) return;
    onAddSupplement(config, val, '직접 입력');
    setCustomAmounts((prev) => ({ ...prev, [config.key]: '' }));
  };

  const handleCreateSupplement = (e) => {
    e.preventDefault();
    const name = newSupp.name.trim();
    const target = Number(newSupp.target);
    if (!name || !target || target <= 0) return;

    const serving = Number(newSupp.serving) > 0 ? Number(newSupp.serving) : target;
    const maxSafe =
      Number(newSupp.maxSafe) >= target ? Number(newSupp.maxSafe) : Math.round(target * 2 * 10) / 10;

    onAddSupplementItem({
      key: `custom-supp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name,
      unit: newSupp.unit,
      target,
      maxSafe,
      isUpperLimitStrict: false,
      isCustom: true,
      step: newSupp.unit === 'g' ? 0.5 : 1,
      effect:
        newSupp.guide.trim() ||
        `직접 등록한 보충제입니다. 하루 목표 ${target}${newSupp.unit}, 안전 참고 상한 ${maxSafe}${newSupp.unit} 기준으로 관리됩니다.`,
      guide:
        newSupp.guide.trim() ||
        `일일 목표 ${target}${newSupp.unit} · 안전 참고 범위 최대 ${maxSafe}${newSupp.unit}`,
      presets: [{ label: `1회분 (+${serving}${newSupp.unit})`, amount: serving }],
    });

    setNewSupp({
      name: '',
      unit: 'mg',
      target: '',
      serving: '',
      maxSafe: '',
      guide: '',
    });
    setShowAddForm(false);
  };

  return (
    <section className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-violet-100 text-violet-700">
            <PillIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">보충제 대시보드</h2>
            <p className="text-xs text-slate-500">
              안전 범위 게이지 · 카페인 400mg 초과 시 즉시 경고
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setShowLibrary((v) => !v);
              setShowAddForm(false);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            {showLibrary ? '성분 목록 닫기' : '성분 바로 추가'}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowAddForm((v) => !v);
              setShowLibrary(false);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100 transition-colors"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            {showAddForm ? '입력 닫기' : '보충제 직접 추가'}
          </button>
        </div>
      </div>

      {/* One-Click Supplement Library Picker */}
      {showLibrary && (
        <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <div className="text-xs font-extrabold text-indigo-950">
                보충제 성분 라이브러리 (원클릭 추가)
              </div>
              <p className="text-[11px] text-indigo-700">
                선택 시 1인 일일 권장 섭취량 및 안전 상한선이 자동으로 설정됩니다
              </p>
            </div>
            <div className="flex items-center gap-1.5 w-full sm:w-auto">
              <input
                type="text"
                value={libSearch}
                onChange={(e) => setLibSearch(e.target.value)}
                placeholder="성분 검색 (예: 글루타민, 티아닌, 아르기닌)"
                className="flex-1 sm:w-52 px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowLibraryHelp((v) => !v)}
                aria-label="성분별 효과 안내 보기"
                title="초보자용 성분 효과 가이드"
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  showLibraryHelp
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white text-indigo-600 border border-indigo-300 hover:bg-indigo-100'
                }`}
              >
                <HelpCircleIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {showLibraryHelp && (
            <div className="p-3.5 rounded-xl bg-white border border-indigo-200 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-indigo-950">
                  초보자를 위한 성분별 효과 한눈에 보기
                </div>
                <button
                  type="button"
                  onClick={() => setShowLibraryHelp(false)}
                  className="text-[11px] font-bold text-slate-400 hover:text-slate-700"
                >
                  닫기
                </button>
              </div>
              <p className="text-[11px] text-indigo-700 bg-indigo-50/70 px-2.5 py-1.5 rounded-lg">
                처음이라면 기본 <strong>오메가-3 · 비타민 D3 · 크레아틴</strong>부터 시작하고, 펌핑/회복/집중력 등 내 목표에 맞는 성분을 추가해 보세요.
              </p>
              <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                {filteredLibrary.map((item) => (
                  <div
                    key={`help-${item.key}`}
                    className="p-2 rounded-lg bg-slate-50 border border-slate-200/70 text-[11px] leading-relaxed"
                  >
                    <span className="font-extrabold text-slate-900 mr-1.5">{item.name}</span>
                    <span className="text-slate-600">{item.effect}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto custom-scrollbar pr-1">
            {filteredLibrary.map((item) => {
              const isAdded = addedKeys.has(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  disabled={isAdded}
                  onClick={() => handleQuickAddFromLibrary(item)}
                  className={`text-left p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                    isAdded
                      ? 'bg-emerald-50/80 border-emerald-200 opacity-80 cursor-default'
                      : 'bg-white border-indigo-200/80 hover:border-indigo-400 hover:bg-indigo-50/40'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-extrabold text-slate-900 truncate">
                        {item.name}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 tabular-nums shrink-0">
                        권장 {item.target}{item.unit}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                      상한 {item.maxSafe}{item.unit} · {item.guide.split('·')[1]?.trim() || item.guide}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-extrabold px-2 py-1 rounded-lg shrink-0 ${
                      isAdded
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-indigo-600 text-white'
                    }`}
                  >
                    {isAdded ? '추가됨' : '+ 추가'}
                  </span>
                </button>
              );
            })}
            {filteredLibrary.length === 0 && (
              <div className="col-span-full py-4 text-center text-xs text-slate-500">
                검색 결과가 없습니다. &quot;보충제 직접 추가&quot;로 등록해 보세요!
              </div>
            )}
          </div>
        </div>
      )}

      {/* Custom Supplement Creation Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateSupplement}
          className="p-4 rounded-xl bg-violet-50/70 border border-violet-200 space-y-3"
        >
          <div className="text-xs font-extrabold text-violet-900">
            나만의 보충제 / 영양제 추가하기
          </div>
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-7 sm:col-span-5">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                보충제 이름 *
              </label>
              <input
                type="text"
                value={newSupp.name}
                onChange={(e) => setNewSupp({ ...newSupp, name: e.target.value })}
                placeholder="예: 마그네슘, 오메가3"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-violet-500"
                required
              />
            </div>

            <div className="col-span-5 sm:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">단위</label>
              <select
                value={newSupp.unit}
                onChange={(e) => setNewSupp({ ...newSupp, unit: e.target.value })}
                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <option value="mg">mg</option>
                <option value="g">g</option>
                <option value="IU">IU</option>
                <option value="정">정</option>
                <option value="캡슐">캡슐</option>
                <option value="ml">ml</option>
              </select>
            </div>

            <div className="col-span-6 sm:col-span-4">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                일일 목표량 *
              </label>
              <input
                type="number"
                min="0.1"
                step="any"
                value={newSupp.target}
                onChange={(e) => setNewSupp({ ...newSupp, target: e.target.value })}
                placeholder="예: 400"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-violet-500"
                required
              />
            </div>

            <div className="col-span-6 sm:col-span-4">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                1회 섭취량 (선택)
              </label>
              <input
                type="number"
                min="0.1"
                step="any"
                value={newSupp.serving}
                onChange={(e) => setNewSupp({ ...newSupp, serving: e.target.value })}
                placeholder="미입력 시 목표량"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div className="col-span-6 sm:col-span-4">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                안전 상한선 (선택)
              </label>
              <input
                type="number"
                min="0.1"
                step="any"
                value={newSupp.maxSafe}
                onChange={(e) => setNewSupp({ ...newSupp, maxSafe: e.target.value })}
                placeholder="미입력 시 목표×2"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div className="col-span-6 sm:col-span-4">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                메모 (선택)
              </label>
              <input
                type="text"
                value={newSupp.guide}
                onChange={(e) => setNewSupp({ ...newSupp, guide: e.target.value })}
                placeholder="예: 취침 전 복용"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-violet-100"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white"
            >
              대시보드에 추가
            </button>
          </div>
        </form>
      )}

      {/* Supplement Gauges */}
      <div className="space-y-3">
        {supplements.length === 0 && (
          <div className="py-8 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60">
            <p className="text-xs font-bold text-slate-500">등록된 보충제 성분이 없습니다.</p>
            <p className="text-[11px] text-slate-400 mt-1">
              상단의 &quot;성분 바로 추가&quot; 또는 &quot;보충제 직접 추가&quot;로 원하는 성분을 추가해 보세요.
            </p>
          </div>
        )}
        {supplements.map((cfg) => {
          const current = Math.round((supplementTotals[cfg.key] || 0) * 10) / 10;
          const pctOfMax = Math.min(100, (current / cfg.maxSafe) * 100);
          const isCaffeineOver = cfg.key === 'caffeine' && current > 400;
          const isCaffeineCaution = cfg.key === 'caffeine' && current >= 300 && current <= 400;
          const isTargetReached = !cfg.isUpperLimitStrict && current >= cfg.target;
          const isOverSafe = current > cfg.maxSafe;

          let barColor = 'bg-indigo-500';
          let badge = { text: '진행 중', cls: 'bg-slate-100 text-slate-600' };

          if (isCaffeineOver || isOverSafe) {
            barColor = 'bg-rose-500';
            badge = { text: '상한 초과!', cls: 'bg-rose-100 text-rose-700 font-extrabold' };
          } else if (isCaffeineCaution) {
            barColor = 'bg-amber-500';
            badge = { text: '주의 구간', cls: 'bg-amber-100 text-amber-800 font-bold' };
          } else if (isTargetReached) {
            barColor = 'bg-emerald-500';
            badge = { text: '목표 달성', cls: 'bg-emerald-100 text-emerald-700 font-bold' };
          } else if (cfg.key === 'caffeine') {
            barColor = 'bg-sky-500';
            badge = { text: '안전 범위', cls: 'bg-sky-100 text-sky-700 font-bold' };
          }

          const targetMarkerPct = Math.min(100, (cfg.target / cfg.maxSafe) * 100);

          return (
            <div
              key={cfg.key}
              className={`p-3.5 rounded-xl border transition-colors ${
                isCaffeineOver
                  ? 'bg-rose-50/70 border-rose-300'
                  : 'bg-slate-50/70 border-slate-200/90'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-sm font-extrabold text-slate-900">{cfg.name}</span>
                  <button
                    type="button"
                    onClick={() => toggleItemInfo(cfg.key)}
                    aria-label={`${cfg.name} 역할 및 효과 안내`}
                    title={`${cfg.name} 무슨 역할인지 보기`}
                    className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                      openInfoKeys[cfg.key]
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-slate-500 border border-slate-300 hover:text-indigo-600 hover:border-indigo-300'
                    }`}
                  >
                    <HelpCircleIcon className="w-3.5 h-3.5" />
                  </button>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${badge.cls}`}>
                    {badge.text}
                  </span>
                  {cfg.isCustom && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-violet-100 text-violet-700">
                      직접 추가
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-xs font-extrabold tabular-nums text-slate-900">
                    {current.toLocaleString()}
                    <span className="text-slate-400 font-semibold">
                      {' '}
                      / {cfg.isUpperLimitStrict ? `상한 ${cfg.maxSafe}` : `목표 ${cfg.target}`}
                      {cfg.unit}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteSupplementItem(cfg.key)}
                    className="text-slate-400 hover:text-rose-600 transition-colors"
                    title={`${cfg.name} 항목 삭제`}
                    aria-label={`${cfg.name} 항목 삭제`}
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {openInfoKeys[cfg.key] && (
                <div className="mt-2 p-2.5 rounded-lg bg-white border border-indigo-200 text-[11px] text-slate-700 leading-relaxed">
                  <span className="font-extrabold text-indigo-700 mr-1">역할/효과:</span>
                  {cfg.effect || cfg.guide}
                </div>
              )}

              {/* Safety Range Gauge Bar */}
              <div className="relative w-full h-2.5 bg-slate-200 rounded-full overflow-hidden mt-2">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${pctOfMax}%` }}
                />
                {!cfg.isUpperLimitStrict && (
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-slate-700/70"
                    style={{ left: `${targetMarkerPct}%` }}
                    title={`목표량: ${cfg.target}${cfg.unit}`}
                  />
                )}
              </div>

              <div className="text-[11px] text-slate-500 mt-1.5">{cfg.guide}</div>

              {/* Quick Presets + Custom Input */}
              <div className="flex items-center justify-between gap-2 mt-2.5 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {cfg.presets.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => onAddSupplement(cfg, p.amount, p.label)}
                      className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 text-[11px] font-bold text-slate-700 transition-colors tabular-nums"
                    >
                      + {p.label} ({p.amount}{cfg.unit})
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => handleCustomAdd(e, cfg)}
                  className="flex items-center gap-1"
                >
                  <input
                    type="number"
                    min="0"
                    step={cfg.step}
                    value={customAmounts[cfg.key] || ''}
                    onChange={(e) =>
                      setCustomAmounts((prev) => ({ ...prev, [cfg.key]: e.target.value }))
                    }
                    placeholder={`직접(${cfg.unit})`}
                    className="w-20 px-2 py-1 rounded-lg border border-slate-200 bg-white text-[11px] tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white"
                    aria-label={`${cfg.name} 직접 추가`}
                  >
                    <PlusIcon className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Supplement Logs */}
      {supplementLogs.length > 0 && (
        <div className="pt-2 border-t border-slate-100">
          <div className="text-xs font-bold text-slate-600 mb-2">
            오늘 보충제 섭취 기록 ({supplementLogs.length}건)
          </div>
          <div className="space-y-1.5 max-h-36 overflow-y-auto custom-scrollbar pr-1">
            {supplementLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200/70 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-bold text-slate-800">{log.name}</span>
                  <span className="text-slate-500 truncate">{log.label}</span>
                  <span className="font-extrabold text-indigo-700 tabular-nums">
                    +{log.amount}{log.unit}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-slate-400 tabular-nums">{log.addedAt}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteSupplementLog(log.id)}
                    className="text-slate-400 hover:text-rose-600 transition-colors"
                    aria-label="보충제 기록 삭제"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
