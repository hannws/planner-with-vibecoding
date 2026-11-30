import { type Data, ago } from "./model";

// Every visible word and every sample row lives here. Change this file to reflect the user.
export const content = {
  name: "하루의 결",
  tagline: "매일 지키고 싶은 습관을 체크하고, 지난 1년의 기록으로 돌아보는 습관 기록장",
  sampleNote: "견본과 함께 체험할 수 있어요. 변경한 내용은 이 브라우저에 저장돼요.",
  localNote: "내 습관과 기록은 이 브라우저에 저장돼요.",
  demo: {
    note: "견본 습관의 기록이 포함돼 있어요.",
    action: "견본 지우기",
    confirm: "견본 습관과 그 습관에 남긴 기록을 지울까요? 직접 추가한 습관은 그대로 남아요.",
  },
  streakNote: "오늘 아직 체크하지 않았다면 어제까지 이어진 기록을 표시해요.",
  ownerNote: "개인 저장소에 저장하고 있어요. 소유자 키는 이 탭을 닫으면 지워집니다.",
  greeting: { morning: "좋은 아침이에요", afternoon: "좋은 오후예요", evening: "오늘도 수고했어요" },
  title: { today: "오늘의 루틴", done: "오늘 루틴 완료" },
  // One line under the title, by how much of the day is filled.
  ring: {
    none: "체크할 때마다 고리가 한 칸씩 차올라요.",
    some: "남은 습관도 하나씩 체크해 보세요.",
    half: "절반을 채웠어요.",
    over: "절반을 넘겼어요. 거의 다 왔어요.",
    done: "오늘 습관을 모두 마쳤어요.",
    past: "지난 날의 기록이에요. 체크를 고치면 바로 반영돼요.",
  },
  empty: {
    title: "아직 등록한 습관이 없어요.",
    body: "매일 지키고 싶은 일 하나부터 시작해 보세요. 체크할 때마다 오늘 고리가 채워져요.",
    action: "첫 습관 추가하기",
  },
  // Streak milestones: shown once, the moment a tick reaches the number.
  milestones: {
    first: "첫 기록을 남겼어요.",
    3: "3일 연속 — 리듬이 붙기 시작했어요.",
    7: "7일 연속 — 일주일을 채웠어요.",
    14: "14일 연속 — 두 주를 이어 왔어요.",
    21: "21일 연속 — 3주를 채웠어요.",
    30: "30일 연속 — 한 달을 채웠어요.",
    50: "50일 연속 — 백 일의 절반이에요.",
    100: "100일 연속 — 백 일을 채웠어요.",
    365: "365일 연속 — 한 해를 다 채웠어요.",
  } as Record<string, string>,
};

// Deterministic sample history so the 연간 strip opens lived-in. Recent days are written by hand
// (the tests count on them: 책 20쪽 읽기 streak 3 → 4 after today's tick); older days come from a
// fixed hash so they never touch the streak that ends today.
const hash = (s: string) => {
  let h = 2166136261;
  for (const c of s) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
const history = (id: string, recent: number[], from: number, density: number) => {
  const set = new Set(recent.map((i) => ago(i)));
  for (let i = from; i <= 364; i++) if (hash(`${id}:${i}`) < density) set.add(ago(i));
  return [...set];
};

export const sample: Data = {
  habits: [
    {
      id: "stretch",
      color: "forest",
      name: "아침 스트레칭",
      note: "일어나서 바로, 목과 어깨 5분",
      days: history("stretch", Array.from({ length: 12 }, (_, i) => i), 13, 0.55),
    },
    {
      id: "read",
      color: "ocean",
      name: "책 20쪽 읽기",
      note: "자기 전 침대 옆 스탠드 켜고",
      days: history("read", [1, 2, 3], 5, 0.4),
    },
    {
      id: "water",
      color: "amber",
      name: "물 1.5리터 마시기",
      note: "출근하면 책상에 텀블러부터",
      days: history("water", [0, 1, 2, 4], 6, 0.5),
    },
    {
      id: "walk",
      color: "lavender",
      name: "산책 30분",
      note: "저녁 먹고 동네 한 바퀴",
      days: history("walk", [1], 3, 0.25),
    },
  ],
};

export const sampleIds = new Set(sample.habits.map((h) => h.id));
