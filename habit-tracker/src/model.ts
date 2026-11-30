// Habit colours are stored as a key, never as raw CSS. Older records without `color` show 숲.
export const COLORS = {
  forest: { label: "초록", value: "oklch(0.52 0.09 160)" },
  ocean: { label: "파랑", value: "oklch(0.55 0.11 225)" },
  amber: { label: "주황", value: "oklch(0.66 0.15 55)" },
  berry: { label: "자주", value: "oklch(0.52 0.14 345)" },
  lavender: { label: "보라", value: "oklch(0.55 0.11 285)" },
  olive: { label: "올리브", value: "oklch(0.55 0.08 110)" },
} as const;
export type ColorKey = keyof typeof COLORS;
export const colorOf = (h: { color?: string }) =>
  (COLORS[h.color as ColorKey] ?? COLORS.forest).value;
export type Habit = { id: string; name: string; note: string; days: string[]; color?: ColorKey };
export type Data = { habits: Habit[] };
export const empty: Data = { habits: [] };
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const DAY_MS = 86_400_000;
// Keys are calendar dates. Use UTC arithmetic on the keys, not elapsed local hours.
export const ago = (n: number, today = dayKey()) =>
  new Date(Date.parse(today) - n * DAY_MS).toISOString().slice(0, 10);
export const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
export const parseDay = (k: string) => new Date(k + "T12:00:00");
// 2026년 11월 21일 (토) — the Korean default for every aria-label and tooltip.
export const formatLong = (k: string) => {
  const d = parseDay(k);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAYS[d.getDay()]})`;
};
// 11월 21일 토요일 — the pen-script headline.
export const formatPen = (k: string) => {
  const d = parseDay(k);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEKDAYS[d.getDay()]}요일`;
};
export function streak(h: Habit, today = dayKey()) {
  const days = new Set(h.days);
  let n = 0;
  let offset = days.has(today) ? 0 : 1;
  while (days.has(ago(offset, today))) {
    n++;
    offset++;
  }
  return n;
}
// Longest run of consecutive days anywhere in the record.
export function longestStreak(h: Habit, today = dayKey(), from?: string) {
  const sorted = [...h.days].sort();
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const k of sorted) {
    if (k > today) break;
    if (from && k < from) continue;
    const d = Date.parse(k);
    if (d === prev) continue;
    run = prev !== null && d - prev === DAY_MS ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}
// Share of the last n days (today included) that were ticked, 0–100.
export function rate(h: Habit, n = 30, today = dayKey()) {
  const set = new Set(h.days);
  let hit = 0;
  for (let i = 0; i < n; i++) if (set.has(ago(i, today))) hit++;
  return Math.round((hit / n) * 100);
}
const MILESTONES = [3, 7, 14, 21, 30, 50, 100, 365];
// Which milestone a tick just reached: "first" for a habit's very first day, else the streak number.
export function milestoneKey(h: Habit): string | null {
  if (h.days.length === 1) return "first";
  const s = streak(h);
  return MILESTONES.includes(s) ? String(s) : null;
}
const date = (x: unknown) =>
  typeof x === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(x) &&
  !isNaN(Date.parse(x)) &&
  new Date(x).toISOString().slice(0, 10) === x;
export function valid(v: unknown): v is Data {
  if (!v || typeof v !== "object") return false;
  const a = (v as Data).habits;
  return (
    Array.isArray(a) &&
    a.length <= 100 &&
    new Set(a.map((x) => x?.id)).size === a.length &&
    a.every(
      (h) =>
        h &&
        typeof h.id === "string" &&
        h.id.length > 0 &&
        h.id.length <= 64 &&
        typeof h.name === "string" &&
        !!h.name.trim() &&
        h.name.length <= 80 &&
        typeof h.note === "string" &&
        h.note.length <= 500 &&
        Array.isArray(h.days) &&
        h.days.length <= 2000 &&
        new Set(h.days).size === h.days.length &&
        h.days.every(date) &&
        (h.color === undefined || Object.hasOwn(COLORS, h.color)),
    )
  );
}
