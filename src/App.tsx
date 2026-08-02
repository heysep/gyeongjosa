import { useMemo, useState } from 'react';
import { BannerAd } from './ads/BannerAd';
import { AD_GROUP_ID } from './ads/config';
import { canShowRewarded, showRewarded } from './ads/rewarded';
import {
  MEAL_COST,
  OCCASION_LABEL,
  OCCASION_UNIT,
  calc,
  isCustomary,
  tableOf,
  type Occasion,
} from './core/amount';
import {
  add,
  balance,
  fmtDate,
  historyOf,
  load,
  remove,
  todayISO,
  type Record,
} from './core/history';

const OCCASIONS: Occasion[] = ['wedding', 'funeral', 'holiday'];

export function App() {
  const [occasion, setOccasion] = useState<Occasion>('wedding');
  const [relKey, setRelKey] = useState('coworker');
  const [attending, setAttending] = useState(true);
  const [companions, setCompanions] = useState(0);
  const [name, setName] = useState('');
  const [records, setRecords] = useState<Record[]>(load);
  const [toast, setToast] = useState('');
  const [bonus, setBonus] = useState(false);
  const [loading, setLoading] = useState(false);

  const table = useMemo(() => tableOf(occasion), [occasion]);
  // 종류를 바꾸면 없는 관계가 될 수 있으니 첫 항목으로 되돌린다
  const relation = table.find((r) => r.key === relKey) ?? table[0];
  const result = useMemo(
    () => calc(occasion, relation, attending, companions),
    [occasion, relation, attending, companions]
  );

  const past = useMemo(() => historyOf(name), [name, records]);
  const bal = useMemo(() => balance(records), [records]);

  const save = (received: boolean) => {
    const who = name.trim() || '이름 없음';
    setRecords(
      add({ name: who, occasion, amount: result.common, date: todayISO(), received })
    );
    setToast(`${who} ${result.common}만원 기록했어요`);
    setTimeout(() => setToast(''), 1800);
  };

  const unlock = () => {
    if (bonus || loading) return;
    setLoading(true);
    showRewarded({ onReward: () => setBonus(true), onClose: () => setLoading(false) });
  };

  const visible = bonus ? records : records.slice(0, 5);

  return (
    <div className="app">
      <header>
        <h1 className="hdr-title">경조사비 계산기</h1>
        <p className="hdr-sub">
          관계와 참석 여부를 고르면 요즘 통용되는 금액대를 알려드려요.
        </p>
      </header>

      <section className="panel">
        <div className="chips">
          {OCCASIONS.map((o) => (
            <button
              key={o}
              className={`chip${occasion === o ? ' on' : ''}`}
              onClick={() => {
                setOccasion(o);
                setRelKey(tableOf(o)[0].key);
              }}
              aria-pressed={occasion === o}
            >
              {OCCASION_LABEL[o]}
            </button>
          ))}
        </div>

        <div className="field">
          <span className="field-label">어떤 사이인가요</span>
          <div className="chips">
            {table.map((r) => (
              <button
                key={r.key}
                className={`chip${relation.key === r.key ? ' on' : ''}`}
                onClick={() => setRelKey(r.key)}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {occasion !== 'holiday' && (
          <div className="grid2">
            <div className="field">
              <span className="field-label">
                {occasion === 'wedding' ? '식장에 가나요' : '조문 가나요'}
              </span>
              <div className="chips">
                <button className={`chip${attending ? ' on' : ''}`} onClick={() => setAttending(true)}>
                  네
                </button>
                <button className={`chip${attending ? '' : ' on'}`} onClick={() => setAttending(false)}>
                  아니요
                </button>
              </div>
            </div>
            {occasion === 'wedding' && attending && (
              <div className="field">
                <span className="field-label">같이 가는 사람</span>
                <div className="chips">
                  {[0, 1, 2, 3].map((c) => (
                    <button
                      key={c}
                      className={`chip${companions === c ? ' on' : ''}`}
                      onClick={() => setCompanions(c)}
                    >
                      {c}명
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <section className="panel">
        <div className="result">
          <span className="result-title">
            {relation.label} · {OCCASION_UNIT[occasion]}
          </span>
          <span className="result-big">
            {result.min === result.max
              ? `${result.min}만원`
              : `${result.min}~${result.max}만원`}
          </span>
          <div className="result-rows">
            <div className="result-row">
              <span>가장 흔한 금액</span>
              <span>{result.common}만원</span>
            </div>
            {occasion === 'wedding' && attending && (
              <div className="result-row">
                <span>식대 {1 + companions}명분</span>
                <span>약 {MEAL_COST * (1 + companions)}만원</span>
              </div>
            )}
          </div>
        </div>

        <p className="note">{result.reason}</p>

        {occasion === 'wedding' && attending && (
          <p className="note">
            결혼식 금액의 기준선은 식대예요. 예식장 1인 식대가 평균 {MEAL_COST}만원대라,
            참석하면서 그보다 적게 내면 신랑신부가 손해를 보는 구조가 됩니다.
          </p>
        )}
        {!isCustomary(result.common) && (
          <p className="note">
            봉투에는 3·5·7만원처럼 홀수, 또는 10만원 단위로 넣는 게 관례예요.
          </p>
        )}
      </section>

      {/* 이 앱의 진짜 재방문 이유 — 저번에 얼마 했는지 아무도 기억 못 한다 */}
      <section className="panel">
        <h2 className="panel-title">기록해 두기</h2>
        <label className="field">
          <span className="field-label">누구에게</span>
          <input
            className="field-input"
            value={name}
            placeholder="이름을 적어두면 다음에 찾아볼 수 있어요"
            onChange={(e) => setName(e.target.value)}
            aria-label="이름"
          />
        </label>

        {past.length > 0 && (
          <div className="prev">
            <span className="prev-cap">{name.trim()} 기록</span>
            {past.map((r) => (
              <span key={r.id} className="prev-row">
                {fmtDate(r.date)} · {OCCASION_LABEL[r.occasion]} ·{' '}
                <b>
                  {r.amount}만원 {r.received ? '받음' : '냄'}
                </b>
              </span>
            ))}
          </div>
        )}

        <div className="grid2">
          <button className="btn-primary" onClick={() => save(false)}>
            {result.common}만원 냈어요
          </button>
          <button className="btn-ghost" onClick={() => save(true)}>
            받았어요
          </button>
        </div>
      </section>

      <section className="panel">
        <div className="card-h">
          <h2 className="panel-title">주고받은 기록</h2>
          {records.length > 0 && (
            <span className="row-meta">
              낸 돈 {bal.given}만원 · 받은 돈 {bal.received}만원
            </span>
          )}
        </div>
        {records.length === 0 ? (
          <p className="empty">
            기록해 두면 다음 경조사 때
            <br />
            저번에 얼마 했는지 바로 찾을 수 있어요.
          </p>
        ) : (
          <ul className="list">
            {visible.map((r) => (
              <li key={r.id} className="row">
                <span style={{ minWidth: 0 }}>
                  <span className="row-name" style={{ display: 'block' }}>
                    {r.name}
                  </span>
                  <span className="row-meta">
                    {fmtDate(r.date)} · {OCCASION_LABEL[r.occasion]}
                  </span>
                </span>
                <span className={`badge${r.received ? ' got' : ''}`}>
                  {r.amount}만원 {r.received ? '받음' : '냄'}
                </span>
                <button
                  className="del"
                  onClick={() => setRecords(remove(r.id))}
                  aria-label="기록 삭제"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {canShowRewarded() && !bonus && records.length > 5 && (
        <button className="bonus-cta" onClick={unlock} disabled={loading}>
          {loading ? '광고 확인 중' : `광고 보고 기록 ${records.length}건 전부 보기`}
        </button>
      )}

      <p className="disclaimer">
        법이나 공식 기준이 있는 영역이 아니라 사회적 통념을 정리한 참고용이에요. 지역, 집안
        관례, 관계의 깊이에 따라 달라지니 편하게 참고만 해주세요. 기록은 이 기기에만 저장되며
        외부로 전송하지 않습니다.
      </p>

      {/* 배너는 sticky라 마지막에 와야 화면 하단에 붙는다 */}
      <BannerAd adGroupId={AD_GROUP_ID} />
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
