import type { CSSProperties } from "react";
import { Flame, Trophy, TrendingUp } from "lucide-react";
import { ago, colorOf, formatLong, longestStreak, parseDay, rate, streak, type Habit } from "../model";

const HEAD = ["월", "화", "수", "목", "금", "토", "일"];

// Per-habit card: last 7 days as bars, three numbers, and the last 30 days on a Monday-first grid.
export default function HabitInsights({ habit, today }: { habit: Habit; today: string }) {
  const set = new Set(habit.days);
  const color = colorOf(habit);
  const week = Array.from({ length: 7 }, (_, i) => ago(6 - i, today));
  const month = Array.from({ length: 30 }, (_, i) => ago(29 - i, today));
  const pad = (parseDay(month[0]).getDay() + 6) % 7;
  const total = habit.days.length;
  return (
    <article className="insight card" style={{ "--c": color } as CSSProperties}>
      <div className="insight-head">
        <h3>
          <i aria-hidden="true" />
          <span title={habit.name}>{habit.name}</span>
        </h3>
        <div className="spark" aria-label={`최근 7일 중 ${week.filter((d) => set.has(d)).length}일 완료`} role="img">
          {week.map((d) => (
            <span key={d} data-on={set.has(d) ? "" : undefined} />
          ))}
        </div>
      </div>
      <dl className="insight-stats">
        <div>
          <Flame size={14} aria-hidden="true" />
          <dt>지금 연속</dt>
          <dd className="tnum">{streak(habit, today)}일</dd>
        </div>
        <div>
          <Trophy size={14} aria-hidden="true" />
          <dt>최고 연속</dt>
          <dd className="tnum">{longestStreak(habit, today)}일</dd>
        </div>
        <div>
          <TrendingUp size={14} aria-hidden="true" />
          <dt>30일 달성률</dt>
          <dd className="tnum">{rate(habit, 30, today)}%</dd>
        </div>
      </dl>
      <p className="eyebrow">최근 30일</p>
      <div className="month" aria-hidden="true">
        {HEAD.map((h) => (
          <b key={h}>{h}</b>
        ))}
        {Array.from({ length: pad }, (_, i) => (
          <span key={`p${i}`} className="pad" />
        ))}
        {month.map((d) => (
          <span key={d} title={formatLong(d)} data-on={set.has(d) ? "" : undefined} data-today={d === today ? "" : undefined} />
        ))}
      </div>
      <p className="insight-foot">지금까지 {total}일 체크했어요.</p>
    </article>
  );
}
