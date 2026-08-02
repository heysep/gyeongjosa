/**
 * 경조사비 권장 구간.
 *
 * 법이나 공식 기준이 있는 영역이 아니라 사회적 통념이다. 그래서 하나의 정답을
 * 제시하지 않고 **구간**과 **판단 근거**를 함께 준다.
 *
 * 결혼식 금액의 기준선은 식대다. 한국소비자원 조사 기준 예식장 1인 식대가
 * 평균 8만원대라, 참석하면서 5만원을 내면 식대에 못 미친다. 이 구조를
 * 화면에서 설명해 주는 게 이 앱의 핵심이다.
 */

export type Occasion = 'wedding' | 'funeral' | 'holiday';

export interface Relation {
  key: string;
  label: string;
  /** 권장 구간 (만원) */
  min: number;
  max: number;
  /** 왜 이 구간인지 */
  reason: string;
}

/** 예식장 1인 식대 참고값(만원). 참석 시 이 금액이 사실상 하한이 된다. */
export const MEAL_COST = 8;

export const WEDDING: Relation[] = [
  { key: 'coworker-far', label: '얼굴만 아는 직장 동료', min: 5, max: 5, reason: '보통 참석하지 않고 봉투만 전해요.' },
  { key: 'coworker', label: '같은 팀 직장 동료', min: 5, max: 10, reason: '참석하면 식대를 감안해 10만원이 무난해요.' },
  { key: 'boss', label: '직장 상사', min: 10, max: 20, reason: '직급 차이가 클수록 올려 잡는 편이에요.' },
  { key: 'friend', label: '가끔 보는 친구', min: 5, max: 10, reason: '참석 여부로 갈려요. 안 가면 5만원도 괜찮아요.' },
  { key: 'close-friend', label: '친한 친구', min: 10, max: 20, reason: '오래 볼 사이라 식대보다 넉넉하게 잡아요.' },
  { key: 'best-friend', label: '아주 친한 친구', min: 20, max: 30, reason: '내 결혼식에도 올 사이라면 이 정도가 흔해요.' },
  { key: 'relative', label: '사촌·친척', min: 10, max: 30, reason: '집안 관례를 따르는 게 가장 안전해요.' },
  { key: 'sibling', label: '형제·자매', min: 50, max: 100, reason: '가족은 통념보다 집안 사정에 맞춰요.' },
];

export const FUNERAL: Relation[] = [
  { key: 'coworker-far', label: '얼굴만 아는 직장 동료', min: 5, max: 5, reason: '조의는 결혼식보다 금액대가 낮게 형성돼요.' },
  { key: 'coworker', label: '같은 팀 직장 동료', min: 5, max: 10, reason: '조문을 가면 10만원이 무난해요.' },
  { key: 'boss', label: '직장 상사', min: 10, max: 20, reason: '부서 차원에서 모아 내는 경우도 많아요.' },
  { key: 'friend', label: '가끔 보는 친구', min: 5, max: 10, reason: '조문 여부와 관계없이 5만원부터 시작해요.' },
  { key: 'close-friend', label: '친한 친구', min: 10, max: 20, reason: '상주와 가까울수록 올려 잡아요.' },
  { key: 'relative', label: '사촌·친척', min: 10, max: 30, reason: '촌수와 집안 관례를 함께 봐요.' },
  { key: 'sibling', label: '형제·자매', min: 50, max: 100, reason: '가족은 장례 비용을 함께 분담하는 경우가 많아요.' },
];

export const HOLIDAY: Relation[] = [
  { key: 'parents', label: '부모님', min: 20, max: 50, reason: '소득과 형제 수에 따라 폭이 커요.' },
  { key: 'grandparents', label: '조부모님', min: 10, max: 20, reason: '부모님보다는 낮게 잡는 편이에요.' },
  { key: 'inlaw', label: '배우자의 부모님', min: 20, max: 50, reason: '양가를 같은 금액으로 맞추는 집이 많아요.' },
  { key: 'nephew-elem', label: '초등학생 조카', min: 3, max: 5, reason: '또래끼리 비교하니 형제간에 맞추는 게 좋아요.' },
  { key: 'nephew-mid', label: '중·고등학생 조카', min: 5, max: 10, reason: '고등학생은 10만원까지 올라가요.' },
  { key: 'nephew-uni', label: '대학생 조카', min: 10, max: 10, reason: '성인이라 학생 용돈보다 올려 잡아요.' },
];

export function tableOf(occasion: Occasion): Relation[] {
  if (occasion === 'wedding') return WEDDING;
  if (occasion === 'funeral') return FUNERAL;
  return HOLIDAY;
}

export const OCCASION_LABEL: Record<Occasion, string> = {
  wedding: '결혼식',
  funeral: '장례식',
  holiday: '명절 용돈',
};

export const OCCASION_UNIT: Record<Occasion, string> = {
  wedding: '축의금',
  funeral: '부의금',
  holiday: '용돈',
};

export interface Result {
  min: number;
  max: number;
  /** 가장 흔한 금액 — 구간 안에서 5만원 단위로 떨어지는 값 */
  common: number;
  reason: string;
  /** 참석하는데 식대에 못 미치는 금액인지 */
  belowMeal: boolean;
}

/**
 * 참석 여부와 동행 인원을 반영한다.
 * 결혼식에 배우자·자녀와 함께 가면 식대가 인원수만큼 늘어나므로
 * 하한을 그만큼 올린다.
 */
export function calc(
  occasion: Occasion,
  relation: Relation,
  attending: boolean,
  companions: number
): Result {
  let min = relation.min;
  let max = relation.max;

  if (occasion === 'wedding' && attending) {
    const heads = 1 + Math.max(0, companions);
    // 식대 총액을 넘도록 하한을 올린다. 5만원 단위로 올림.
    const mealFloor = Math.ceil((MEAL_COST * heads) / 5) * 5;
    min = Math.max(min, mealFloor);
    max = Math.max(max, min);
  }
  if (!attending && occasion !== 'holiday') {
    // 참석하지 않으면 식대 부담이 없어 하한대로 내는 경우가 많다
    max = Math.max(min, Math.round((min + max) / 2));
  }

  const common = Math.max(min, Math.round((min + max) / 2 / 5) * 5);
  return {
    min,
    max,
    common,
    reason: relation.reason,
    belowMeal: occasion === 'wedding' && attending && relation.min < MEAL_COST,
  };
}

/** 봉투에 넣기 좋은 금액인지 — 홀수 또는 10만원 단위가 관례다 */
export function isCustomary(man: number): boolean {
  if (man >= 10) return man % 10 === 0;
  return man % 2 === 1;
}
