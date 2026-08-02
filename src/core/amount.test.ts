import { describe, expect, it } from 'vitest';
import { MEAL_COST, calc, isCustomary, tableOf } from './amount';

const rel = (occasion: Parameters<typeof tableOf>[0], key: string) =>
  tableOf(occasion).find((r) => r.key === key)!;

describe('결혼식 축의금', () => {
  it('참석하면 식대 이상으로 하한이 올라간다', () => {
    // 같은 팀 동료 기본 구간은 5~10만. 혼자 참석하면 식대 8만 → 10만으로 올림
    const r = calc('wedding', rel('wedding', 'coworker'), true, 0);
    expect(r.min).toBeGreaterThanOrEqual(MEAL_COST);
    expect(r.min).toBe(10);
  });

  it('동행이 늘면 식대만큼 하한이 더 올라간다', () => {
    const alone = calc('wedding', rel('wedding', 'coworker'), true, 0);
    const withOne = calc('wedding', rel('wedding', 'coworker'), true, 1);
    const withTwo = calc('wedding', rel('wedding', 'coworker'), true, 2);
    expect(withOne.min).toBeGreaterThan(alone.min);
    expect(withTwo.min).toBeGreaterThan(withOne.min);
    // 동행 2명이면 본인 포함 3인분이라 식대 24만 → 25만으로 올림
    expect(withTwo.min).toBe(25);
  });

  it('하한은 항상 상한 이하다', () => {
    for (const t of ['wedding', 'funeral', 'holiday'] as const) {
      for (const r of tableOf(t)) {
        for (const attending of [true, false]) {
          for (const c of [0, 1, 2, 3]) {
            const out = calc(t, r, attending, c);
            expect(out.min).toBeLessThanOrEqual(out.max);
            expect(out.common).toBeGreaterThanOrEqual(out.min);
            expect(out.common).toBeLessThanOrEqual(Math.max(out.max, out.min));
          }
        }
      }
    }
  });

  it('참석하지 않으면 상한이 내려간다', () => {
    const go = calc('wedding', rel('wedding', 'close-friend'), true, 0);
    const skip = calc('wedding', rel('wedding', 'close-friend'), false, 0);
    expect(skip.max).toBeLessThanOrEqual(go.max);
  });

  it('식대에 못 미치는 관계면 안내 플래그가 켜진다', () => {
    expect(calc('wedding', rel('wedding', 'coworker'), true, 0).belowMeal).toBe(true);
    expect(calc('wedding', rel('wedding', 'best-friend'), true, 0).belowMeal).toBe(false);
  });

  it('음수 동행은 0으로 흡수한다', () => {
    const a = calc('wedding', rel('wedding', 'coworker'), true, -3);
    const b = calc('wedding', rel('wedding', 'coworker'), true, 0);
    expect(a.min).toBe(b.min);
  });
});

describe('명절 용돈', () => {
  it('참석 여부와 무관하다', () => {
    const a = calc('holiday', rel('holiday', 'parents'), true, 0);
    const b = calc('holiday', rel('holiday', 'parents'), false, 3);
    expect(a).toEqual(b);
  });

  it('식대 안내는 뜨지 않는다', () => {
    expect(calc('holiday', rel('holiday', 'parents'), true, 0).belowMeal).toBe(false);
  });
});

describe('봉투 관례', () => {
  it('10만원 미만은 홀수가 관례다', () => {
    expect(isCustomary(3)).toBe(true);
    expect(isCustomary(5)).toBe(true);
    expect(isCustomary(7)).toBe(true);
    expect(isCustomary(4)).toBe(false);
    expect(isCustomary(6)).toBe(false);
  });

  it('10만원 이상은 10만원 단위가 관례다', () => {
    expect(isCustomary(10)).toBe(true);
    expect(isCustomary(20)).toBe(true);
    expect(isCustomary(15)).toBe(false);
  });
});
