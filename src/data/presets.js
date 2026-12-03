export const DEFAULT_GOALS = {
  calories: 2900,
  carbs: 375,
  protein: 168,
  fat: 81,
};

export const DEFAULT_BODY_STATS = {
  weightKg: 80,
  muscleKg: 40,
  bodyFat: 14.5,
  bodyFatUnit: 'kg', // 'kg' | '%'
};

/**
 * 체성분(몸무게, 골격근량, 체지방) 기반 기초대사량·유지열량 및 4가지 목표 열량/영양소 추천
 */
export function calculateGoalRecommendations(bodyStats) {
  const weight = Math.max(35, Number(bodyStats?.weightKg) || 80);
  const muscle = Math.max(10, Math.min(weight * 0.65, Number(bodyStats?.muscleKg) || 40));
  const rawFat = Math.max(1, Number(bodyStats?.bodyFat) || 14.5);
  const unit = bodyStats?.bodyFatUnit === '%' ? '%' : 'kg';

  const bodyFatKg =
    unit === '%'
      ? Math.min(weight * 0.6, Math.max(2, weight * (rawFat / 100)))
      : Math.min(weight * 0.6, Math.max(2, rawFat));
  const bodyFatPct = Math.round((bodyFatKg / weight) * 1000) / 10;

  // 제지방량(LBM) 및 골격근량 기반 Katch-McArdle 보정 기초대사량
  const lbm = Math.max(25, weight - bodyFatKg);
  const muscleRatio = muscle / weight;
  // 골격근 비율이 평균(42%)보다 높으면 소폭 대사량 가산, 낮으면 소폭 보정
  const muscleBonus = Math.round((muscleRatio - 0.42) * 350);
  const bmr = Math.round(370 + 21.6 * lbm + muscleBonus);
  // 대학생 캠퍼스 활동 + 주 3~4회 운동 기준 활동대사량 (1.48배)
  const tdee = Math.round((bmr * 1.48) / 10) * 10;

  const makeMacros = (targetCal, proteinPerKg, fatRatio) => {
    const calories = Math.max(1200, Math.round(targetCal / 10) * 10);
    // 골격근량이 높을수록 단백질 요구량 소폭 보강
    const protein = Math.round(Math.max(weight * proteinPerKg, muscle * 3.8));
    const fat = Math.round((calories * fatRatio) / 9);
    const remainingKcal = Math.max(200, calories - protein * 4 - fat * 9);
    const carbs = Math.round(remainingKcal / 4);
    return { calories, carbs, protein, fat };
  };

  return {
    weightKg: Math.round(weight * 10) / 10,
    muscleKg: Math.round(muscle * 10) / 10,
    bodyFatKg: Math.round(bodyFatKg * 10) / 10,
    bodyFatPct,
    lbm: Math.round(lbm * 10) / 10,
    bmr,
    tdee,
    recommendations: [
      {
        id: 'cut',
        name: '체지방 커팅',
        desc: '유지열량 -450 kcal · 근손실 방어 고단백',
        ...makeMacros(tdee - 450, 2.2, 0.24),
      },
      {
        id: 'maintain',
        name: '균형 유지어트',
        desc: '유지열량 100% · 체성분·컨디션 유지',
        ...makeMacros(tdee, 1.8, 0.26),
      },
      {
        id: 'lean-mass',
        name: '린매스업 (추천)',
        desc: '유지열량 +220 kcal · 깔끔한 근성장',
        ...makeMacros(tdee + 220, 2.1, 0.25),
      },
      {
        id: 'bulk',
        name: '벌크업',
        desc: '유지열량 +450 kcal · 증량·고강도 훈련',
        ...makeMacros(tdee + 450, 2.2, 0.26),
      },
    ],
  };
}

export const GOAL_PRESETS = [
  {
    id: 'lean-mass',
    name: '린매스업 (추천)',
    desc: '근성장 + 체지방 유지',
    calories: 2500,
    carbs: 300,
    protein: 150,
    fat: 70,
  },
  {
    id: 'cut',
    name: '체지방 커팅',
    desc: '고단백 · 열량 적자',
    calories: 1950,
    carbs: 190,
    protein: 155,
    fat: 55,
  },
  {
    id: 'bulk',
    name: '벌크업',
    desc: '학식+프로틴 고열량',
    calories: 3000,
    carbs: 390,
    protein: 170,
    fat: 85,
  },
  {
    id: 'maintain',
    name: '균형 유지어트',
    desc: '시험기간 컨디션 관리',
    calories: 2200,
    carbs: 265,
    protein: 130,
    fat: 65,
  },
];

export const MEAL_CATEGORIES = ['전체', '내 메뉴', '학식', '편의점', '자취·보충', '카페'];

export const MEAL_TIMES = ['아침', '점심', '저녁', '간식'];

export const CAMPUS_MENU_PRESETS = [
  {
    id: 'menu-1',
    name: '학식 제육덮밥',
    category: '학식',
    mealTime: '점심',
    price: 5500,
    calories: 780,
    carbs: 95,
    protein: 32,
    fat: 26,
  },
  {
    id: 'menu-2',
    name: '학식 순두부찌개 백반',
    category: '학식',
    mealTime: '점심',
    price: 5000,
    calories: 560,
    carbs: 68,
    protein: 28,
    fat: 18,
  },
  {
    id: 'menu-3',
    name: '학식 등심 돈까스 정식',
    category: '학식',
    mealTime: '점심',
    price: 6000,
    calories: 890,
    carbs: 92,
    protein: 29,
    fat: 42,
  },
  {
    id: 'menu-4',
    name: '학식 닭가슴살 샐러드볼',
    category: '학식',
    mealTime: '저녁',
    price: 5800,
    calories: 410,
    carbs: 36,
    protein: 38,
    fat: 12,
  },
  {
    id: 'menu-5',
    name: '편의점 닭가슴살 100g 팩',
    category: '편의점',
    mealTime: '간식',
    price: 2200,
    calories: 115,
    carbs: 2,
    protein: 24,
    fat: 1.5,
  },
  {
    id: 'menu-6',
    name: '편의점 프로틴 드링크 (250ml)',
    category: '편의점',
    mealTime: '간식',
    price: 2900,
    calories: 150,
    carbs: 8,
    protein: 20,
    fat: 3.5,
  },
  {
    id: 'menu-7',
    name: '구운란 2구 + 바나나 1개',
    category: '편의점',
    mealTime: '아침',
    price: 3400,
    calories: 240,
    carbs: 27,
    protein: 14,
    fat: 8,
  },
  {
    id: 'menu-8',
    name: '참치마요 삼각김밥',
    category: '편의점',
    mealTime: '간식',
    price: 1400,
    calories: 210,
    carbs: 36,
    protein: 5,
    fat: 5,
  },
  {
    id: 'menu-9',
    name: '유청 단백질 쉐이크 1스쿱',
    category: '자취·보충',
    mealTime: '간식',
    price: 1200,
    calories: 120,
    carbs: 3,
    protein: 24,
    fat: 1.5,
  },
  {
    id: 'menu-10',
    name: '그릭요거트 150g + 그래놀라',
    category: '자취·보충',
    mealTime: '아침',
    price: 3500,
    calories: 230,
    carbs: 24,
    protein: 17,
    fat: 6,
  },
  {
    id: 'menu-11',
    name: '아이스 아메리카노 (학내 카페)',
    category: '카페',
    mealTime: '간식',
    price: 2000,
    calories: 10,
    carbs: 2,
    protein: 0,
    fat: 0,
  },
  {
    id: 'menu-12',
    name: '서브웨이 로스트치킨 15cm',
    category: '학식',
    mealTime: '저녁',
    price: 7300,
    calories: 340,
    carbs: 41,
    protein: 28,
    fat: 6,
  },
];

export const SUPPLEMENTS_CONFIG = [
  {
    key: 'caffeine',
    name: '카페인',
    engName: 'Caffeine',
    unit: 'mg',
    target: 200,
    maxSafe: 400,
    isUpperLimitStrict: true,
    step: 10,
    effect: '중추신경을 각성시켜 집중력과 운동 수행 능력·근지구력을 높여줍니다. 늦은 오후 섭취 시 수면에 영향을 줄 수 있습니다.',
    guide: '일일 권장 상한 400mg (초과 시 심계항진·수면장애 주의)',
    presets: [
      { label: '아메리카노', amount: 120 },
      { label: '에너지드링크', amount: 150 },
      { label: '부스터 1스쿱', amount: 200 },
    ],
  },
  {
    key: 'creatine',
    name: '크레아틴',
    engName: 'Creatine',
    unit: 'g',
    target: 5,
    maxSafe: 8,
    isUpperLimitStrict: false,
    step: 0.5,
    effect: '근육 내 에너지(ATP) 재합성을 도와 고중량 근력·폭발적인 힘과 근육량 증가에 가장 검증된 기본 보충제입니다.',
    guide: '일일 목표 5g · 근력/수행능력 향상 (수분 섭취 필수)',
    presets: [
      { label: '반 스쿱 (+2.5g)', amount: 2.5 },
      { label: '1스쿱 (+5g)', amount: 5 },
    ],
  },
  {
    key: 'betaAlanine',
    name: '베타알라닌',
    engName: 'Beta-Alanine',
    unit: 'g',
    target: 3.2,
    maxSafe: 6.4,
    isUpperLimitStrict: false,
    step: 0.4,
    effect: '근육 내 피로 물질(젖산) 축적을 늦춰 1~2회 더 밀어내는 고반복 근지구력을 높여줍니다. (피부 따끔거림은 일시적 정상 반응)',
    guide: '일일 목표 3.2g · 근지구력 보조 (일시적 따끔거림 정상)',
    presets: [
      { label: '반 회분 (+1.6g)', amount: 1.6 },
      { label: '권장량 (+3.2g)', amount: 3.2 },
    ],
  },
  {
    key: 'eaa',
    name: 'EAA / 아미노산',
    engName: 'EAA',
    unit: 'g',
    target: 10,
    maxSafe: 20,
    isUpperLimitStrict: false,
    step: 1,
    effect: '체내에서 합성되지 않는 9가지 필수 아미노산으로, 운동 중 근손실을 막고 운동 후 근육 단백질 합성을 빠르게 돕습니다.',
    guide: '일일 목표 10g · 운동 중 근손실 방지 및 회복 보조',
    presets: [
      { label: '1스쿱 (+5g)', amount: 5 },
      { label: '2스쿱 (+10g)', amount: 10 },
    ],
  },
];

/**
 * 원클릭 추가용 보충제 성분 라이브러리 (성분별 1인 1일 권장 목표량 & 안전 상한선 자동 설정)
 */
export const SUPPLEMENT_LIBRARY = [
  {
    key: 'taurine',
    name: '타우린',
    engName: 'Taurine',
    unit: 'mg',
    target: 1500,
    maxSafe: 3000,
    isUpperLimitStrict: false,
    step: 250,
    effect: '피로 회복과 간 기능·심혈관 컨디션 유지에 도움을 주며, 에너지음료나 운동 전후 활력 보충에 자주 쓰입니다.',
    guide: '권장 1,000~2,000mg · 피로 회복 (일일 안전 상한 3,000mg)',
    presets: [
      { label: '자양강장 (+1000mg)', amount: 1000 },
      { label: '캡슐 (+500mg)', amount: 500 },
    ],
  },
  {
    key: 'lib-arginine',
    name: 'L-아르기닌',
    unit: 'mg',
    target: 3000,
    maxSafe: 6000,
    isUpperLimitStrict: false,
    step: 500,
    effect: '혈관을 넓혀 근육으로 가는 혈류량과 펌핑감을 높이고 운동 중 피로를 덜어줍니다. (운동 30분 전 추천)',
    guide: '일일 권장 3,000mg · 혈류·펌핑 개선 (상한 참고 6,000mg)',
    presets: [
      { label: '1스쿱/포 (+3000mg)', amount: 3000 },
      { label: '반 회분 (+1500mg)', amount: 1500 },
    ],
  },
  {
    key: 'lib-glutamine',
    name: 'L-글루타민',
    unit: 'g',
    target: 5,
    maxSafe: 15,
    isUpperLimitStrict: false,
    step: 1,
    effect: '고강도 운동 후 손상된 근육 회복을 돕고, 면역력 유지와 장 건강(소화)을 지켜줍니다. (운동 후/취침 전)',
    guide: '일일 권장 5g · 고강도 운동 후 회복·면역·장 건강 (상한 15g)',
    presets: [
      { label: '1스쿱 (+5g)', amount: 5 },
      { label: '반 스쿱 (+2.5g)', amount: 2.5 },
    ],
  },
  {
    key: 'lib-theanine',
    name: 'L-티아닌 (테아닌)',
    unit: 'mg',
    target: 200,
    maxSafe: 400,
    isUpperLimitStrict: false,
    step: 50,
    effect: '긴장을 완화해 집중력을 높여주며, 커피·카페인 섭취 시 오는 심장 두근거림이나 불안을 부드럽게 눌러줍니다.',
    guide: '일일 권장 200mg · 시험기간 집중력·카페인 각성 완화 (상한 400mg)',
    presets: [
      { label: '1캡슐 (+200mg)', amount: 200 },
      { label: '반 회분 (+100mg)', amount: 100 },
    ],
  },
  {
    key: 'lib-citrulline',
    name: '시트룰린 말레이트',
    unit: 'g',
    target: 6,
    maxSafe: 10,
    isUpperLimitStrict: false,
    step: 1,
    effect: '아르기닌보다 체내 흡수율이 좋아 근육 펌핑감과 고반복 세트 지구력을 끌어올리는 데 효과적입니다.',
    guide: '일일 권장 6g · 운동 전 혈류·근지구력 향상 (상한 10g)',
    presets: [
      { label: '1회분 (+6g)', amount: 6 },
      { label: '반 스쿱 (+3g)', amount: 3 },
    ],
  },
  {
    key: 'lib-omega3',
    name: '오메가-3 (EPA+DHA)',
    unit: 'mg',
    target: 1000,
    maxSafe: 3000,
    isUpperLimitStrict: false,
    step: 500,
    effect: '혈액 순환을 돕고 운동으로 쌓인 관절·근육 염증과 뻐근함을 완화해 주는 기본 건강 필수 영양제입니다.',
    guide: '일일 권장 1,000mg · 혈행·염증 회복 케어 (식약처 상한 3,000mg)',
    presets: [
      { label: '1정 (+1000mg)', amount: 1000 },
      { label: '소형 1정 (+500mg)', amount: 500 },
    ],
  },
  {
    key: 'lib-magnesium',
    name: '마그네슘',
    unit: 'mg',
    target: 350,
    maxSafe: 500,
    isUpperLimitStrict: false,
    step: 50,
    effect: '근육 경련(쥐 남)과 눈 떨림을 예방하고 신경을 안정시켜 깊은 수면을 돕습니다. (저녁 식후·취침 전 추천)',
    guide: '일일 권장 350mg · 근육 이완·경련 예방·숙면 (보충제 상한 500mg)',
    presets: [
      { label: '1정 (+200mg)', amount: 200 },
      { label: '고함량 (+350mg)', amount: 350 },
    ],
  },
  {
    key: 'lib-zinc',
    name: '아연 (Zinc)',
    unit: 'mg',
    target: 10,
    maxSafe: 35,
    isUpperLimitStrict: false,
    step: 5,
    effect: '면역세포 기능 유지, 단백질 합성 및 남성/성장 호르몬 대사에 꼭 필요한 미네랄입니다. (식후 섭취 권장)',
    guide: '일일 권장 10mg · 정상 면역·단백질 합성 (성인 상한 35mg)',
    presets: [
      { label: '1정 (+10mg)', amount: 10 },
      { label: '고함량 (+20mg)', amount: 20 },
    ],
  },
  {
    key: 'lib-vitamind',
    name: '비타민 D3',
    unit: 'IU',
    target: 2000,
    maxSafe: 4000,
    isUpperLimitStrict: false,
    step: 500,
    effect: '햇빛을 적게 보는 실내 생활자에게 부족하기 쉬우며, 뼈 건강·근력·면역력·활력 유지에 도움을 줍니다.',
    guide: '일일 권장 2,000IU · 뼈 건강·실내 생활 대학생 필수 (상한 4,000IU)',
    presets: [
      { label: '1정 (+2000IU)', amount: 2000 },
      { label: '1000IU (+1000IU)', amount: 1000 },
    ],
  },
  {
    key: 'lib-bcaa',
    name: 'BCAA',
    unit: 'g',
    target: 5,
    maxSafe: 15,
    isUpperLimitStrict: false,
    step: 1,
    effect: '근육 에너지로 바로 쓰이는 3가지 필수 아미노산으로, 공복 유산소나 긴 운동 중 근손실과 피로를 줄여줍니다.',
    guide: '일일 권장 5g · 공복·운동 중 근피로 완화 (상한 15g)',
    presets: [
      { label: '1스쿱 (+5g)', amount: 5 },
      { label: '2스쿱 (+10g)', amount: 10 },
    ],
  },
  {
    key: 'lib-vitaminc',
    name: '비타민 C',
    unit: 'mg',
    target: 1000,
    maxSafe: 2000,
    isUpperLimitStrict: false,
    step: 500,
    effect: '운동과 스트레스로 생기는 활성산소를 제거하는 항산화 작용과 피로 회복, 철분 흡수에 도움을 줍니다.',
    guide: '일일 권장 1,000mg · 항산화·피로 회복 (성인 상한 2,000mg)',
    presets: [
      { label: '1정 (+1000mg)', amount: 1000 },
      { label: '반 정 (+500mg)', amount: 500 },
    ],
  },
];

/**
 * 1,000원당 단백질(g) 계산 및 가성비 등급(S, A, B, C) 산출
 */
export function calculateProteinValue(proteinGrams, priceWon) {
  const protein = Number(proteinGrams) || 0;
  const price = Number(priceWon) || 0;

  if (price <= 0) {
    return {
      per1000Won: 0,
      grade: '-',
      label: '가격 미입력',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
      ringClass: 'text-slate-500',
      description: '가격을 입력하면 1,000원당 단백질 가성비 등급이 계산됩니다.',
    };
  }

  const per1000Won = (protein / price) * 1000;

  if (per1000Won >= 8.0) {
    return {
      per1000Won,
      grade: 'S',
      label: '초고효율 가성비',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      ringClass: 'text-emerald-600',
      description: '1,000원당 단백질 8.0g 이상 · 최고의 단백질 가성비!',
    };
  }
  if (per1000Won >= 5.5) {
    return {
      per1000Won,
      grade: 'A',
      label: '우수한 가성비',
      badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
      ringClass: 'text-sky-600',
      description: '1,000원당 단백질 5.5~7.9g · 합리적인 식단 선택',
    };
  }
  if (per1000Won >= 3.0) {
    return {
      per1000Won,
      grade: 'B',
      label: '무난한 밸런스',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
      ringClass: 'text-amber-600',
      description: '1,000원당 단백질 3.0~5.4g · 일반 식사 평균 수준',
    };
  }
  return {
    per1000Won,
    grade: 'C',
    label: '단백질 효율 낮음',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
    ringClass: 'text-rose-600',
    description: '1,000원당 단백질 3.0g 미만 · 탄수/지방 비중이 높음',
  };
}

export const INITIAL_MEALS = [
  {
    id: 'init-meal-1',
    name: '구운란 2구 + 바나나 1개',
    mealTime: '아침',
    price: 3400,
    calories: 240,
    carbs: 27,
    protein: 14,
    fat: 8,
    addedAt: '08:40',
  },
  {
    id: 'init-meal-2',
    name: '학식 제육덮밥',
    mealTime: '점심',
    price: 5500,
    calories: 780,
    carbs: 95,
    protein: 32,
    fat: 26,
    addedAt: '12:25',
  },
  {
    id: 'init-meal-3',
    name: '유청 단백질 쉐이크 1스쿱',
    mealTime: '간식',
    price: 1200,
    calories: 120,
    carbs: 3,
    protein: 24,
    fat: 1.5,
    addedAt: '16:10',
  },
];

export const INITIAL_SUPPLEMENT_LOGS = [
  {
    id: 'init-supp-1',
    key: 'caffeine',
    name: '카페인',
    label: '아이스 아메리카노',
    amount: 120,
    unit: 'mg',
    addedAt: '09:15',
  },
  {
    id: 'init-supp-2',
    key: 'creatine',
    name: '크레아틴',
    label: '1스쿱',
    amount: 5,
    unit: 'g',
    addedAt: '16:15',
  },
];
