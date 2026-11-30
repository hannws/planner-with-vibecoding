export const thumb = "desktop";
export const uiOnAll = true;
export const expectedStatuses = ["404 /api/data"];
export const fixture = {
  habits: [
    { id: "one", name: "산책", note: "저녁 공원", days: ["2026-10-13"] },
  ],
};
export const blank = { habits: [] };
export async function reset({ call, owner }) {
  const r = await call("/api/data", { headers: owner });
  await call("/api/data", {
    method: "PUT",
    headers: owner,
    body: JSON.stringify({ data: blank, revision: r.body.revision }),
  });
}
export async function api({ call, assert, owner }) {
  let n = 0;
  const ok = (c, m) => {
    assert(c, m);
    n++;
  };
  let r = await call("/api/data");
  ok(r.status === 404, "private read requires owner");
  r = await call("/api/data", {
    method: "PUT",
    body: JSON.stringify({ data: fixture, revision: 0 }),
  });
  ok(r.status === 404, "private writes require owner");
  r = await call("/api/data", { headers: owner });
  ok(
    r.status === 200 && r.body.data === null && r.body.revision === 0,
    "new owner workspace empty",
  );
  ok(
    r.headers.get("x-robots-tag") === "noindex" &&
      r.headers.get("cache-control") === "no-store",
    "private response not indexed/cached",
  );
  r = await call("/api/data", {
    method: "PUT",
    headers: owner,
    body: JSON.stringify({ data: fixture, revision: 0 }),
  });
  ok(r.status === 200 && r.body.revision === 1, "create");
  r = await call("/api/data", { headers: owner });
  ok(
    JSON.stringify(r.body.data) === JSON.stringify(fixture),
    "all individual fixture fields round trip unchanged",
  );
  r = await call("/api/data", {
    method: "PUT",
    headers: owner,
    body: JSON.stringify({ data: blank, revision: 0 }),
  });
  ok(r.status === 409, "stale creation cannot overwrite");
  r = await call("/api/data", {
    method: "PUT",
    headers: owner,
    body: JSON.stringify({ data: { bad: true }, revision: 1 }),
  });
  ok(r.status === 400, "invalid shape rejected");
  const bad = structuredClone(fixture);
  bad.habits[0].days = ["not-a-date"];
  r = await call("/api/data", {
    method: "PUT",
    headers: owner,
    body: JSON.stringify({ data: bad, revision: 1 }),
  });
  ok(r.status === 400, "invalid domain value rejected");
  const badColor = structuredClone(fixture);
  badColor.habits[0].color = "url(x)";
  r = await call("/api/data", {
    method: "PUT",
    headers: owner,
    body: JSON.stringify({ data: badColor, revision: 1 }),
  });
  ok(r.status === 400, "unknown habit colour rejected");
  r = await call("/api/data", { method: "PUT", headers: owner, body: "{" });
  ok(r.status === 400, "malformed JSON rejected");
  r = await call("/api/data", { headers: owner });
  ok(
    r.body.revision === 1 &&
      JSON.stringify(r.body.data) === JSON.stringify(fixture),
    "invalid/stale writes leave existing data intact",
  );
  await reset({ call, owner });
  return n;
}
export async function ui({ page, shot, assert, call, owner, admin }) {
  await page
    .getByRole("button", { name: "책 20쪽 읽기 완료", exact: true })
    .click();
  assert(
    (await page
      .getByRole("button", { name: "책 20쪽 읽기 완료", exact: true })
      .getAttribute("aria-pressed")) === "true",
    "completion toggled",
  );
  assert(
    (
      await page
        .getByRole("button", { name: "책 20쪽 읽기 완료", exact: true })
        .locator("..")
        .textContent()
    ).includes("4일"),
    "streak calculated from recorded dates",
  );
  await page.reload({ waitUntil: "networkidle" });
  assert(
    (await page
      .getByRole("button", { name: "책 20쪽 읽기 완료", exact: true })
      .getAttribute("aria-pressed")) === "true",
    "completion survives reload",
  );
  await page.getByRole("button", { name: "습관 추가", exact: true }).click();
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "detached" });
  await page.getByRole("button", { name: "습관 추가", exact: true }).click();
  await page.getByLabel("습관 이름", { exact: true }).fill("매일 영어 읽기");
  await page.getByLabel("나에게 남기는 메모").fill("10분부터 시작");
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.getByRole("list", { name: "습관 목록" }).getByRole("heading", { name: "매일 영어 읽기", exact: true }).waitFor();
  assert(
    (await page.getByRole("dialog").count()) === 0,
    "sheet closes after saving",
  );
  await shot("habit-added");
  await page
    .getByRole("button", { name: "매일 영어 읽기 완료", exact: true })
    .click();
  await page
    .getByRole("button", { name: "매일 영어 읽기 수정", exact: true })
    .click();
  await page.getByLabel("습관 이름", { exact: true }).fill("매일 영어 15분");
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.getByRole("list", { name: "습관 목록" }).getByRole("heading", { name: "매일 영어 15분", exact: true }).waitFor();
  await page.getByRole("button", { name: "기록", exact: true }).click();

  const today = await page.evaluate(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  const cell = await page
    .getByRole("button", { name: `아침 스트레칭 ${today}`, exact: true })
    .boundingBox();
  const region = await page
    .getByRole("region", { name: "최근 7일 완료 기록", exact: true })
    .boundingBox();
  assert(
    cell &&
      region &&
      cell.x >= region.x &&
      cell.x + cell.width <= region.x + region.width,
    "today is initially visible without horizontal scroll",
  );
  assert(
    (await page
      .getByRole("heading", { name: "매일 영어 15분", exact: true, level: 3 })
      .count()) === 2,
    "renamed habit appears in the list and in its insight card",
  );
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
    "no sideways overflow after the flow",
  );
  await shot("history");
  await page.getByRole("button", { name: "오늘", exact: true }).click();
  await page.evaluate(() => {
    window.originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function () {
      throw Error("브라우저 저장 공간이 부족해요.");
    };
  });
  await page
    .getByRole("button", { name: "산책 30분 완료", exact: true })
    .click();
  await page.getByRole("alert").waitFor();
  await shot("storage-error");
  assert(
    (await page
      .getByRole("button", { name: "산책 30분 완료", exact: true })
      .getAttribute("aria-pressed")) === "false",
    "failed storage does not mark completion",
  );
  await page.evaluate(() => {
    Storage.prototype.setItem = window.originalSetItem;
    delete window.originalSetItem;
  });
  await reset({ call, owner });
  await page
    .getByRole("button", { name: "개인 저장소 연결", exact: true })
    .click();
  await page.getByLabel("소유자 키").fill(admin);
  await page.getByRole("button", { name: "연결하기", exact: true }).click();
  await page.getByRole("button", { name: "연결 해제", exact: true }).waitFor();
  await page.getByRole("button", { name: "오늘", exact: true }).click();
  await shot("owner-empty");
  await page.getByRole("button", { name: "습관 추가", exact: true }).click();
  await page.getByLabel("습관 이름", { exact: true }).fill("개인 습관");
  await page.getByLabel("자주", { exact: true }).check();
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.getByRole("list", { name: "습관 목록" }).getByRole("heading", { name: "개인 습관", exact: true }).waitFor();
  const stored = await call("/api/data", { headers: owner });
  assert(
    stored.body.data.habits.length === 1 &&
      stored.body.data.habits[0].name === "개인 습관" &&
      stored.body.data.habits[0].days.length === 0 &&
      stored.body.data.habits[0].color === "berry",
    "owner data persisted with exact fields",
  );
  await shot("owner-saved");
  await page
    .getByRole("button", { name: "개인 습관 수정", exact: true })
    .click();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "이 습관 삭제", exact: true }).click();
  await page
    .getByText("아직 등록한 습관이 없어요.", { exact: false })
    .waitFor();
  assert(
    (await call("/api/data", { headers: owner })).body.data.habits.length === 0,
    "owner deletion persisted",
  );
  await page.reload({ waitUntil: "networkidle" });
  await page
    .getByRole("button", { name: "개인 저장소 연결", exact: true })
    .waitFor();
  assert(
    await page.evaluate(
      () =>
        !Object.values(localStorage).some((x) =>
          x.includes("check-admin-token"),
        ),
    ),
    "owner key is not stored",
  );
}
