import type { Occasion } from './amount';

/**
 * 낸 금액 기록.
 *
 * 이 앱의 진짜 재방문 이유다. "저번에 저 사람한테 얼마 했더라"는 다음 경조사
 * 때마다 반복되는 질문인데, 어디에도 적어두지 않아서 매번 새로 고민한다.
 * 계산만 해주고 끝내면 한 번 쓰고 끝나는 앱이 된다.
 */

const KEY = 'gyeongjosa.records.v1';
const MAX = 200;

export interface Record {
  id: string;
  name: string;
  occasion: Occasion;
  /** 만원 단위 */
  amount: number;
  /** YYYY-MM-DD (로컬 기준) */
  date: string;
  /** 받은 것인지 낸 것인지 */
  received: boolean;
}

export function load(): Record[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const v = JSON.parse(raw);
    return Array.isArray(v) ? (v as Record[]) : [];
  } catch {
    return [];
  }
}

function persist(list: Record[]): Record[] {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
  } catch {
    /* 저장 실패해도 화면은 그대로 동작한다 */
  }
  return list.slice(0, MAX);
}

export function add(rec: Omit<Record, 'id'>): Record[] {
  // Math.random()에 의존하지 않도록 시각 + 기존 개수로 id를 만든다
  const list = load();
  const id = `${Date.now().toString(36)}-${list.length}`;
  return persist([{ ...rec, id }, ...list]);
}

export function remove(id: string): Record[] {
  return persist(load().filter((r) => r.id !== id));
}

/** 같은 사람에게 예전에 얼마 했는지 — 이름이 정확히 같을 때만 */
export function historyOf(name: string): Record[] {
  const key = name.trim();
  if (!key) return [];
  return load().filter((r) => r.name.trim() === key);
}

/** 오늘 날짜 YYYY-MM-DD. toISOString()은 UTC로 밀려 하루 어긋난다. */
export function todayISO(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function fmtDate(iso: string): string {
  const [, m, d] = iso.split('-');
  return `${Number(m)}월 ${Number(d)}일`;
}

/** 주고받은 총액 — 받은 건 +, 낸 건 − 로 봐서 균형을 보여준다 */
export function balance(list: Record[]): { given: number; received: number } {
  let given = 0;
  let received = 0;
  for (const r of list) {
    if (r.received) received += r.amount;
    else given += r.amount;
  }
  return { given, received };
}
