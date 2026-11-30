import { useEffect, useMemo, useRef, type CSSProperties, type KeyboardEvent } from "react";
import { WEEKDAYS, ago, dayKey, formatLong, longestStreak, parseDay, type Habit } from "../model";

const DAYS = 365;

// 연간 heat strip: 53 week-columns × 7 rows, one cell per day of the last year, shaded by the
// share of habits ticked that day. Click or arrow-key to a day and the working screen shows it.
export default function YearStrip({
  habits,
  date,
  today,
  onSelect,
}: {
  habits: Habit[];
  date: string;
  today: string;
  onSelect: (d: string) => void;
}) {
  const first = ago(DAYS - 1, today);
  const total = habits.length;
  const { cells, months, recorded, full, longest } = useMemo(() => {
    const counts = new Map<string, number>();
    for (const h of habits) for (const d of h.days) counts.set(d, (counts.get(d) ?? 0) + 1);
    const start = ago(parseDay(first).getDay(), first);
    const cells: { key: string; count: number; level: number; inRange: boolean }[] = [];
    const cursor = parseDay(start);
    const end = parseDay(today);
    while (cursor <= end) {
      const key = dayKey(cursor);
      const count = counts.get(key) ?? 0;
      const ratio = total ? count / total : 0;
      const level = count === 0 ? 0 : ratio >= 1 ? 4 : ratio >= 0.66 ? 3 : ratio >= 0.34 ? 2 : 1;
      cells.push({ key, count, level, inRange: key >= first });
      cursor.setDate(cursor.getDate() + 1);
    }
    const months: { col: number; label: string }[] = [];
    for (let i = 0; i < cells.length; i += 7) {
      const week = cells.slice(i, i + 7);
      const firstOfMonth = week.find((c) => c.inRange && parseDay(c.key).getDate() === 1);
      if (firstOfMonth) months.push({ col: i / 7, label: `${parseDay(firstOfMonth.key).getMonth() + 1}월` });
    }
    let recorded = 0;
    let full = 0;
    for (const c of cells) {
      if (!c.inRange) continue;
      if (c.count > 0) recorded++;
      if (total && c.count === total) full++;
    }
    const longest = habits.reduce((m, h) => Math.max(m, longestStreak(h, today, first)), 0);
    return { cells, months, recorded, full, longest };
  }, [habits, today, first, total]);

  const weeks = Math.ceil(cells.length / 7);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  function focusKey(key: string) {
    const el = document.getElementById(`ys-${key}`);
    if (!el) return;
    el.focus();
    el.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (step === undefined) return;
    const current = (e.target as HTMLElement).dataset.day ?? today;
    e.preventDefault();
    const next = ago(-step, current);
    if (next > today || next < first) return;
    focusKey(next);
  }

  return (
    <div className="strip">
      <div className="strip-scroll" ref={scroller}>
        <div
          className="strip-grid"
          style={{ "--weeks": weeks } as CSSProperties}
          role="group"
          aria-label="연간 기록. 방향키로 날짜를 옮기고 엔터 키로 선택해요."
          tabIndex={0}
          onKeyDown={onKeyDown}
          onFocus={(e) => {
            if (e.target === e.currentTarget) focusKey(date >= first ? date : today);
          }}
        >
          <div className="strip-months" aria-hidden="true">
            {months.map((m) => (
              <span key={m.label + m.col} style={{ gridColumn: m.col + 1 }}>
                {m.label}
              </span>
            ))}
          </div>
          <div className="strip-days" aria-hidden="true">
            {[1, 3, 5].map((d) => (
              <span key={d} style={{ gridRow: d + 1 }}>
                {WEEKDAYS[d]}
              </span>
            ))}
          </div>
          <div className="strip-cells">
            {cells.map((c) =>
              c.inRange ? (
                <button
                  key={c.key}
                  id={`ys-${c.key}`}
                  type="button"
                  tabIndex={-1}
                  data-day={c.key}
                  data-level={c.level}
                  aria-pressed={c.key === date}
                  aria-label={`${formatLong(c.key)} · ${total ? `${total}개 중 ${c.count}개` : "기록 없음"}`}
                  title={`${formatLong(c.key)} · ${c.count}개`}
                  onClick={() => onSelect(c.key)}
                />
              ) : (
                <i key={c.key} aria-hidden="true" />
              ),
            )}
          </div>
        </div>
      </div>
      <div className="strip-foot">
        <p className="strip-sum">
          최근 365일 동안 <b className="tnum">{recorded}</b>일을 기록했고, 모두 채운 날은{" "}
          <b className="tnum">{full}</b>일, 이 기간의 최장 연속은 <b className="tnum">{longest}</b>일이에요.
        </p>
        <p className="strip-legend" aria-hidden="true">
          <span>적게</span>
          {[0, 1, 2, 3, 4].map((l) => (
            <i key={l} data-level={l} />
          ))}
          <span>많이</span>
        </p>
      </div>
    </div>
  );
}
