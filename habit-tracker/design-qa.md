# design-qa — habit-tracker (Wave 7, 2026-11-09)

Grammar `continuous-world`, ground `light`. Type: Plus Jakarta Sans → Pretendard (one stack). UI ported from Lovable `continuum-daily-habit-tracker`.

| Rule | Evidence |
|---|---|
| Opens on the working screen with seeded data | `desktop-first.jpg` (= thumb): 오늘의 루틴, 2/4 ring in habit colours, four habit cards with streaks 12·3·3·1일 |
| Lovable look kept | warm off-white ground, white cards with colour bar + 48px round check, floating dock, spring sheet, insights cards — compare `notes/lovable-ref/_screens/v2/continuum-daily-habit-tracker-template-*.jpg` |
| Phones: no sideways scroll | `.record`/`.habit-list` use `minmax(0,1fr)`; probe at 375/402/1440 gave `scrollWidth` = viewport; `test/checks.mjs` asserts it after the flow |
| Milestone celebration, reduced motion static | `App.tsx:toggle` → `.burst` + `.milestone`; reduced-motion block hides burst/bloom |
| Copy | Korean 해요체, no aphorisms, one 견본 line in the footer (`content.sampleNote`) |
