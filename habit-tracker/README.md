# 하루의 결

오늘의 습관을 체크하면 습관별 색 고리가 차오르고, 1년 기록과 습관별 30일 달력으로 돌아보는 습관 기록장.
`npm run dev`, `npm run build`, `npm run check`. 디자인 결정은 `DESIGN.md`, 시각 판정은 `design-qa.md`.

## 무엇을 어디서 고치나

| 파일 | 무엇 |
|---|---|
| `src/content.ts` | 앱 이름·한 줄 설명·인사·상태 문장·푸터 안내, 이정표 문장, 견본 습관과 지난 1년 견본 기록 |
| `src/model.ts` | `Habit`/`Data` 타입, 습관 색 `COLORS`·`colorOf`, 30일 달성률 `rate`, 날짜 도우미(`dayKey`·`ago`·`formatLong`·`formatPen`), 연속 일수(`streak`·`longestStreak`), 이정표(`milestoneKey`), 검증 `valid` — 화면과 Worker 가 함께 쓴다 |
| `src/App.tsx` | 한 장짜리 화면: 상단 한 줄, 오늘(고리 + 습관 카드), 기록(숫자 카드·연간 스트립·최근 7일·습관별 카드), 푸터, 하단 도크. 체크 → 저장 → 이정표 판정 |
| `src/components/TodayRing.tsx` | 오늘 고리(습관 하나당 그 색의 호 하나, 마지막 체크에 맥동) |
| `src/components/YearStrip.tsx` | 연간 히트 스트립(53주 × 7일, 클릭·방향키로 날짜 선택, 요약 문장) |
| `src/components/HabitSheet.tsx` | 습관 추가·수정·삭제 시트(이름·메모·색) |
| `src/components/HabitInsights.tsx` | 습관별 카드(7일 막대, 지금·최고 연속, 30일 달성률, 30일 달력) |
| `src/components/Access.tsx` | 저장소 상태 표시, 개인 저장소(소유자 키) 연결 카드, 저장 결과 알림 |
| `src/lib/workspace.ts` | 데모(localStorage) / 개인 저장소(D1, revision 충돌 감지) 저장 로직 |
| `src/lib/reveal.ts` | 섹션 등장(IO once) + 모션 설정을 보는 `scrollToId` |
| `src/styles.css` | Lovable Continuum 토큰·키프레임, 카드·고리·도크·시트·스트립·표·모션 감소 블록 |
| `src/routes.tsx` | 라우트 표(화면 하나, `*`). 페이지를 더하면 여기에 |
| `worker/index.ts` | `/api/health`, `/api/data` GET/PUT (Bearer `ADMIN_TOKEN`, 404/400/409) |
| `schema.sql` | `workspace(id=1, payload, revision)` — 더하기만 |
| `test/checks.mjs` | API 12건 + 375/402/1440 전체 흐름 |

## 저장 방식

기본 화면은 견본 데이터가 든 브라우저 데모입니다. 실제 개인 자료는 상단 **개인 저장소 연결**에서 소유자 키로 연결한 뒤 입력하세요. 키는 메모리에만 보관되며 새로고침하면 연결이 해제됩니다. 키를 아는 사람은 전체 개인 저장소를 읽고 수정할 수 있습니다. 배포할 때 `ADMIN_TOKEN` 을 비밀 값으로 설정하세요. 실제 D1 저장소는 처음 연결할 때 비어 있습니다. 데모 자료를 자동으로 복사하지 않습니다.

API 는 인증 실패 시 404, 잘못된 자료 400, 다른 창 수정 충돌 409 를 반환합니다. 충돌 시 다시 연결해서 최신 자료를 불러오세요. 개인 자료는 로그나 URL 에 포함하지 않습니다. 개인 저장소 한 묶음의 JSON 크기는 100,000자까지입니다. 한도를 넘거나 다른 창에서 같은 자료를 수정한 경우 오류를 표시하고 기존 서버 자료를 보존합니다.

## 라우트

| 경로 | 화면 |
|---|---|
| `/` (`*`) | 한 장짜리 기록장 — `#today`(오늘), `#record`(연간 기록) 앵커 |
| `/api/data` | 소유자 전용 읽기/쓰기 |

디자인 참고: https://loophabits.org/ 의 정보 위계, GitHub 기여 그래프의 주 × 요일 관례. 브랜드·자산 복제 없음.
