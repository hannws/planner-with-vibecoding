import { useEffect, useRef, useState } from "react";
import { colorOf, type Habit } from "../model";

const R = 50;
const C = 2 * Math.PI * R;

// One arc per habit, in that habit's colour, around a single ring. A tick fills its arc
// (stroke-dasharray transition); the last tick of the day pulses the whole ring once.
export default function TodayRing({ habits, date, today }: { habits: Habit[]; date: string; today: string }) {
  const total = habits.length;
  const done = habits.filter((h) => h.days.includes(date)).length;
  const gap = total > 1 ? (total > 7 ? 2 : 5) : 0;
  const seg = total ? (C - total * gap) / total : C;
  const [pulse, setPulse] = useState(false);
  const prev = useRef({ done, date, total });
  useEffect(() => {
    const previous = prev.current;
    prev.current = { done, date, total };
    const completed = total > 0 && date === today && date === previous.date && total === previous.total && done === total && previous.done < total;
    setPulse(completed);
    if (completed) {
      const timer = setTimeout(() => setPulse(false), 1200);
      return () => clearTimeout(timer);
    }
  }, [date, done, today, total]);
  return (
    <figure className="today-ring" data-done={total > 0 && done === total ? "" : undefined}>
      <div className="tr-stage" data-pulse={pulse ? "" : undefined}>
        <svg viewBox="0 0 120 120" role="img" aria-label={`${total}개 중 ${done}개 완료`}>
          {habits.map((h, i) => {
            const on = h.days.includes(date);
            return (
              <g key={h.id} transform={`rotate(${-90 + (360 / total) * i + (gap / C) * 180} 60 60)`}>
                <circle className="track" cx="60" cy="60" r={R} strokeDasharray={`${seg} ${C}`} />
                <circle
                  className="arc"
                  cx="60"
                  cy="60"
                  r={R}
                  style={{ stroke: colorOf(h) }}
                  strokeDasharray={`${on ? seg : 0} ${C}`}
                  data-on={on ? "" : undefined}
                />
              </g>
            );
          })}
        </svg>
        <div className="tr-count" aria-hidden="true">
          <strong>
            {done}
            <span>/{total}</span>
          </strong>
          <small>{total > 0 && done === total ? "완료" : date === today ? "오늘" : "지난 기록"}</small>
        </div>
      </div>
    </figure>
  );
}
