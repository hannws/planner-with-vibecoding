# 하루의 결 — 에이전트 지침

코드보다 먼저 `DESIGN.md` 를 읽는다. 한 장짜리 앱이며 첫 화면이 곧 작업 화면이다(오늘 → 기록, 아래 도크로 이동).

## 먼저 물을 것

1. 기록할 습관 이름과 한 줄 메모(3–6개가 보기 좋다). 이미 쌓인 기록이 있으면 날짜 목록을 받는다.
2. 견본으로 체험할지, 소유자 키로 개인 저장소를 쓸지. 개인 저장소면 `ADMIN_TOKEN` 을 환경 변수 탭에서 정한다.
3. 앱 이름과 한 줄 설명을 바꿀지(기본: 하루의 결 / 매일 지키고 싶은 습관을 체크하고, 지난 1년의 기록으로 돌아보는 습관 기록장).

## 고칠 곳

- 문구·견본 데이터는 `src/content.ts` 뿐이다. 인사(`greeting`), 제목(`title`), 상태 한 줄(`ring`), 빈 화면(`empty`),
  이정표 문장(`milestones`), 푸터 안내(`sampleNote`/`ownerNote`)도 여기. 견본 습관마다 `color` 키를 준다.
  견본 기록을 비우려면 `sample.habits` 의 `days` 를 `[]` 로 — `history()` 는 지워도 된다.
- 이정표 숫자를 바꾸려면 `src/model.ts` 의 `MILESTONES` 와 `content.milestones` 의 키를 함께 바꾼다.
- 버튼·히트 칸 색은 `src/styles.css` 의 `--color-primary`(같은 값을 쓰는 `oklch(0.42 0.04 55 / …)` 들도 함께), 바닥은 `--color-background`.
- 습관 색 목록은 `src/model.ts` 의 `COLORS`. 키를 지우면 그 키로 저장된 기록이 `valid` 를 통과하지 못하니 지우지 말고 더하거나 값만 바꾼다.
- 서체는 `index.html` 의 Google Fonts `<link>` 와 `--font-body`. 라틴 서체 뒤에 Pretendard 를 남겨 한글을 받게 한다.

## 변형

- 학습 루틴: 습관을 과목으로, 메모에 분량. 이정표 문장을 「3일 연속 — 예습이 붙기 시작했어요」처럼.
- 운동 습관: 연속 일수 대신 주 n회가 목표면 `streak` 옆에 주간 횟수를 더한다(`model.ts` 에 함수, `App.tsx` 목록 행에 한 줄).
- 생활 기록: 습관이 8개를 넘으면 `TodayRing` 이 호 사이 간격을 2로 줄인다.

## 항목 하나 더하기 (예: 목표 횟수)

1. `src/model.ts` 의 `Habit` 에 선택 필드(`goal?: number`)를 더하고 `valid` 에 `h.goal === undefined || …` 검사를 더한다(워커도 같은 함수를 쓴다). 기존 기록에 없는 필드이니 반드시 선택으로.
2. `src/components/HabitSheet.tsx` 에 입력칸과 상태를 더하고 `onSave` 객체에 넣는다.
3. 카드(`App.tsx` 의 `.habit-row`)나 `HabitInsights.tsx` 에 표시한다.
4. `test/checks.mjs` 의 소유자 흐름에서 입력 → `/api/data` 에 저장됐는지 한 줄 확인.

## 지킬 것

- 검증 함수 `valid` 는 화면과 Worker 가 함께 쓴다. 필드를 더하면 양쪽이 같이 바뀐다.
- 기본 데모는 localStorage 에 저장하고 상단에 「이 브라우저에 저장」, 푸터에 견본 안내 한 줄로 표시한다. 소유자 연결 뒤에는 D1 만 쓰며
  네트워크 오류를 데모 저장 성공으로 바꾸지 않는다. 저장은 낙관적 표시가 아니라 서버 성공 뒤 반영하고
  `revision` 으로 덮어쓰기를 막는다.
- `index.html` 의 noindex 와 보호 API, `src/routes.tsx` 단일 라우트 표, `main.tsx` 의 `window.__baze` 줄.
- 클래스 이름 `ring` 을 쓰지 않는다(Tailwind 유틸리티와 충돌). 서체 스택 하나(Plus Jakarta Sans → Pretendard). 습관 색은 CSS 값이 아니라 `COLORS` 키로 저장한다.
- 편집은 시트(`role="dialog"`)다. 저장하면 닫히고, 삭제는 「{습관} 수정」으로 다시 연 시트 안에 있다. 가로로 넓은 것(연간 스트립, 7일 표)은 자기 상자 안에서만 스크롤한다.
- 테스트(`test/checks.mjs`)가 기대하는 접근성 이름을 유지한다: 「{습관} 완료」「{습관} 수정」「습관 추가」(도크)「저장」「오늘」「기록」(도크)「습관 이름」「나에게 남기는 메모」, 색 라디오 「초록」…「올리브」,「개인 저장소 연결」「연결하기」「연결 해제」「이 습관 삭제」, 7일 표 칸 「{습관} YYYY-MM-DD」, 영역 「최근 7일 완료 기록」.

## 확인

`templates/` 에서 `node _tools/check.mjs habit-tracker`. 375/402/1440 캡처를 직접 열어 고리·카드·스트립·표·습관별 카드·시트를 보고, 폰에서 `document.documentElement.scrollWidth` 가 뷰포트 폭과 같은지 확인한다.
