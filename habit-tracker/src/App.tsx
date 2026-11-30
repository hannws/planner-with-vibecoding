import { useEffect, useState, type CSSProperties } from "react";
import { Check, Leaf, Pencil, Plus, Sparkles, Undo2, CalendarDays, LayoutList, Infinity as Loop } from "lucide-react";
import Access, { StorageState } from "./components/Access";
import HabitSheet from "./components/HabitSheet";
import HabitInsights from "./components/HabitInsights";
import TodayRing from "./components/TodayRing";
import YearStrip from "./components/YearStrip";
import { useWorkspace } from "./lib/workspace";
import { useToday } from "./lib/useToday";
import { Reveals, scrollToId } from "./lib/reveal";
import {
  WEEKDAYS,
  ago,
  colorOf,
  formatLong,
  formatPen,
  longestStreak,
  milestoneKey,
  parseDay,
  rate,
  streak,
  type Habit,
} from "./model";
import { content, sampleIds } from "./content";

type Cheer = { id: string; text: string; n: number };
const INSIGHT_LIMIT = 6;

export default function App() {
  const store = useWorkspace();
  const [edit, setEdit] = useState<string | null>(null);
  const [allInsights, setAllInsights] = useState(false);
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [cheer, setCheer] = useState<Cheer | null>(null);
  const [bloom, setBloom] = useState<{ id: string; n: number } | null>(null);
  const [section, setSection] = useState<"today" | "record">("today");
  const today = useToday();
  const date = pickedDate && pickedDate <= today ? pickedDate : today;
  const habits = store.data.habits;
  const hasSamples = !store.privateMode && habits.some((h) => sampleIds.has(h.id));
  const selected = habits.find((h) => h.id === edit) ?? null;
  const done = habits.filter((h) => h.days.includes(date)).length;
  const allDone = habits.length > 0 && done === habits.length;
  const line =
    date !== today
      ? content.ring.past
      : done === 0
        ? content.ring.none
        : allDone
          ? content.ring.done
          : done / habits.length > 0.5
            ? content.ring.over
            : done / habits.length === 0.5
              ? content.ring.half
              : content.ring.some;
  const hour = new Date().getHours();
  const greeting =
    date !== today
      ? "지난 기록 보기"
      : hour < 12
        ? content.greeting.morning
        : hour < 18
          ? content.greeting.afternoon
          : content.greeting.evening;

  useEffect(() => {
    if (!cheer) return;
    const t = setTimeout(() => setCheer(null), 6000);
    return () => clearTimeout(t);
  }, [cheer]);

  useEffect(() => {
    const targets = ["today", "record"].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const inset = Math.round(window.innerHeight * 0.4);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setSection(hit.target.id as "today" | "record");
      },
      { rootMargin: `-${inset}px 0px`, threshold: [0, 0.2, 0.5] },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  async function toggle(h: Habit, d: string) {
    const adding = !h.days.includes(d);
    const next = { ...h, days: adding ? [...h.days, d] : h.days.filter((x) => x !== d) };
    const ok = await store.save({ habits: habits.map((x) => (x.id === h.id ? next : x)) });
    if (!ok) return;
    if (adding) {
      setBloom({ id: h.id, n: performance.now() });
      const key = d === today ? milestoneKey(next) : null;
      const text = key && content.milestones[key];
      setCheer(text ? { id: h.id, text, n: performance.now() } : null);
    } else if (cheer?.id === h.id) setCheer(null);
  }
  async function save(h: Habit) {
    const ok = await store.save({
      habits: habits.some((x) => x.id === h.id) ? habits.map((x) => (x.id === h.id ? h : x)) : [...habits, h],
    });
    if (ok) setEdit(null);
    return ok;
  }
  function pickDay(d: string) {
    setPickedDate(d === today ? null : d);
    document.getElementById("today-title")?.focus({ preventScroll: true });
    scrollToId("today");
  }
  async function removeSamples() {
    if (!confirm(content.demo.confirm)) return;
    if (await store.save({ habits: habits.filter((h) => !sampleIds.has(h.id)) })) {
      setCheer(null);
      document.getElementById("today-title")?.focus({ preventScroll: true });
    }
  }
  const dates = Array.from({ length: 7 }, (_, i) => ago(i, today));
  const avgRate = habits.length ? Math.round(habits.reduce((s, h) => s + rate(h, 30, today), 0) / habits.length) : 0;
  const best = habits.reduce((m, h) => Math.max(m, longestStreak(h, today)), 0);

  return (
    <div className="page">
      <Reveals />
      <header className="top">
        <div className="wrap top-row">
          <strong className="wordmark">
            <Loop size={22} strokeWidth={2.25} aria-hidden="true" />
            {content.name}
          </strong>
          <div className="top-storage">
            <StorageState store={store} />
            <Access store={store} />
          </div>
        </div>
      </header>

      <main className="wrap">
        <section id="today" className="today" aria-labelledby="today-title">
          <div className="today-head fade-up">
            <p className="greeting">{greeting}</p>
            <h1 id="today-title" tabIndex={-1}>
              {date !== today ? formatPen(date) : allDone ? content.title.done : content.title.today}
              {date === today && allDone && <Sparkles size={22} aria-hidden="true" />}
            </h1>
            <p className="sub">
              {date === today && <span>{formatPen(date)} · </span>}
              {habits.length > 0 ? `${habits.length}개 중 ${done}개 완료` : "등록한 습관 없음"}
            </p>
            {habits.length > 0 && <p className="line" aria-live="polite">{line}</p>}
            <div className="date-tools">
              <label className="date-label">
                <CalendarDays size={14} aria-hidden="true" />
                <span>다른 날 보기</span>
                <input
                  aria-label="기록 날짜"
                  type="date"
                  name="record-date"
                  max={today}
                  value={date}
                  onChange={(e) => {
                    if (e.target.value && e.target.value <= today) setPickedDate(e.target.value === today ? null : e.target.value);
                  }}
                />
              </label>
              {date !== today && (
                <button type="button" className="btn-chip" onClick={() => pickDay(today)}>
                  <Undo2 size={14} aria-hidden="true" />
                  오늘로 돌아가기
                </button>
              )}
            </div>
          </div>

          {habits.length > 0 && (
            <div className="today-ring-slot fade-up">
              <TodayRing habits={habits} date={date} today={today} />
            </div>
          )}

          <div className="habit-list" role="list" aria-label="습관 목록">
            {hasSamples && (
              <div className="sample-banner" role="listitem">
                <p>{content.demo.note}</p>
                <button type="button" className="btn-chip" disabled={store.busy} onClick={removeSamples}>
                  {content.demo.action}
                </button>
              </div>
            )}
            {habits.length === 0 && (
              <div className="empty fade-up">
                <Leaf size={28} aria-hidden="true" />
                <p className="empty-title">{content.empty.title}</p>
                <p>{content.empty.body}</p>
                <button type="button" className="btn-primary empty-action" onClick={() => setEdit("new")}>
                  <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
                  {content.empty.action}
                </button>
              </div>
            )}
            {habits.map((h, i) => {
              const on = h.days.includes(date);
              const cheering = cheer?.id === h.id;
              const s = streak(h, today);
              return (
                <article
                  key={h.id}
                  role="listitem"
                  className="habit card fade-up"
                  data-on={on ? "" : undefined}
                  style={{ "--c": colorOf(h), animationDelay: `${80 + Math.min(i, 8) * 60}ms` } as CSSProperties}
                >
                  {bloom?.id === h.id && <span className="bloom" key={bloom.n} aria-hidden="true" />}
                  <div className="habit-row">
                    <button
                      className="complete"
                      aria-label={`${h.name} 완료`}
                      aria-pressed={on}
                      disabled={store.busy}
                      onClick={() => toggle(h, date)}
                    >
                      {on && <Check size={20} strokeWidth={2.75} aria-hidden="true" />}
                    </button>
                    {cheering && (
                      <span className="burst" key={cheer!.n} aria-hidden="true">
                        {Array.from({ length: 10 }, (_, k) => (
                          <i key={k} style={{ "--a": `${k * 36}deg` } as CSSProperties} />
                        ))}
                      </span>
                    )}
                    <div className="habit-label">
                      <h3 title={h.name}>{h.name}</h3>
                      {h.note && <p>{h.note}</p>}
                      {cheering && (
                        <p className="milestone" role="status">
                          {cheer!.text}
                        </p>
                      )}
                    </div>
                    <div className="streak">
                      {s > 0 && (
                        <>
                          <b className="tnum">{s}일</b>
                          <small>연속</small>
                        </>
                      )}
                    </div>
                    <button className="icon-btn" onClick={() => setEdit(h.id)} aria-label={`${h.name} 수정`}>
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="record" className="record" aria-labelledby="record-title">
          <div className="section-head reveal">
            <p className="eyebrow">기록</p>
            <h2 id="record-title">지난 1년을 한눈에</h2>
          </div>

          {habits.length > 0 && (
            <div className="stats card reveal">
              <div>
                <b className="tnum">
                  {habits.filter((h) => h.days.includes(today)).length}/{habits.length}
                </b>
                <span>오늘 완료</span>
              </div>
              <div>
                <b className="tnum accent">{avgRate}%</b>
                <span>30일 평균 달성률</span>
              </div>
              <div>
                <b className="tnum">{best}일</b>
                <span>전체 최장 연속</span>
              </div>
            </div>
          )}

          <div className="card pad reveal">
            <div className="card-head">
              <h3>연간 기록</h3>
              <p>한 칸이 하루예요. 칸을 누르면 그날 기록으로 이동해요.</p>
            </div>
            <YearStrip habits={habits} date={date} today={today} onSelect={pickDay} />
          </div>

          <div className="card pad reveal">
            <div className="card-head">
              <h3>최근 7일</h3>
              <p>오늘부터 거꾸로예요. 칸을 누르면 그날 체크가 바뀌어요.</p>
            </div>
            <div className="scroll" tabIndex={0} role="region" aria-label="최근 7일 완료 기록">
              <table>
                <thead>
                  <tr>
                    <th scope="col">습관</th>
                    {dates.map((d) => (
                      <th key={d} scope="col" aria-label={formatLong(d)} data-today={d === today ? "" : undefined}>
                        <span>
                          {parseDay(d).getMonth() + 1}.{parseDay(d).getDate()}
                        </span>
                        <small>{d === today ? "오늘" : WEEKDAYS[parseDay(d).getDay()]}</small>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {habits.map((h) => (
                    <tr key={h.id} style={{ "--c": colorOf(h) } as CSSProperties}>
                      <th scope="row">
                        <i aria-hidden="true" />
                        {h.name}
                      </th>
                      {dates.map((d) => (
                        <td key={d}>
                          <button
                            className={h.days.includes(d) ? "marked" : ""}
                            aria-label={`${h.name} ${d}`}
                            aria-pressed={h.days.includes(d)}
                            disabled={store.busy}
                            onClick={() => toggle(h, d)}
                          >
                            {h.days.includes(d) && <Check size={13} strokeWidth={3} aria-hidden="true" />}
                          </button>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!habits.length && <p className="muted">습관을 추가하면 기록이 표시돼요.</p>}
          </div>

          {habits.length > 0 && (
            <>
              <div className="card-head insights-head">
                <h3>습관별 연속 기록</h3>
                <p>{content.streakNote}</p>
              </div>
              <div className="insights">
                {(allInsights ? habits : habits.slice(0, INSIGHT_LIMIT)).map((h) => (
                  <HabitInsights key={h.id} habit={h} today={today} />
                ))}
              </div>
            </>
          )}
          {habits.length > INSIGHT_LIMIT && (
            <button type="button" className="btn-chip more" aria-expanded={allInsights} onClick={() => setAllInsights((v) => !v)}>
              {allInsights ? "처음 6개만 보기" : `습관 ${habits.length}개 모두 보기`}
            </button>
          )}
        </section>
      </main>

      <footer className="wrap foot">
        <p>
          <strong>{content.name}</strong> · {content.tagline}
        </p>
        <p>{store.privateMode ? content.ownerNote : hasSamples ? content.sampleNote : content.localNote}</p>
      </footer>

      <div className="dock">
        <nav className="dock-bar" aria-label="화면 이동">
          <span className="dock-indicator" data-at={section} aria-hidden="true" />
          <button type="button" aria-current={section === "today" ? "true" : undefined} onClick={() => pickDay(today)}>
            <LayoutList size={18} aria-hidden="true" />
            오늘
          </button>
          <button type="button" aria-current={section === "record" ? "true" : undefined} onClick={() => scrollToId("record")}>
            <CalendarDays size={18} aria-hidden="true" />
            기록
          </button>
          <button type="button" className="dock-add" aria-label="습관 추가" onClick={() => setEdit("new")}>
            <Plus size={20} strokeWidth={2.5} aria-hidden="true" />
            <span aria-hidden="true">습관 추가</span>
          </button>
        </nav>
      </div>

      {edit !== null && (
        <HabitSheet
          key={`${edit}-${store.privateMode}`}
          habit={selected}
          busy={store.busy}
          onSave={save}
          onClose={() => setEdit(null)}
          onDelete={async () => {
            if (selected && confirm("이 습관과 완료 기록을 삭제할까요?")) {
              if (await store.save({ habits: habits.filter((h) => h.id !== selected.id) })) setEdit(null);
            }
          }}
        />
      )}
    </div>
  );
}
