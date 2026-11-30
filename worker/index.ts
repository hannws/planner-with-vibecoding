import { Hono } from "hono";
import { type Bindings, ownerOnly } from "./lib";
import { valid } from "../src/model";
const app = new Hono<{ Bindings: Bindings }>().basePath("/api");
app.use("*", async (c, next) => {
  await next();
  c.header("cache-control", "no-store");
  c.header("x-robots-tag", "noindex");
});
app.get("/health", (c) => c.json({ ok: true }));
app.get("/data", ownerOnly, async (c) => {
  const row = await c.env.DB.prepare(
    "SELECT payload,revision FROM workspace WHERE id=1",
  ).first<{ payload: string; revision: number }>();
  return c.json({
    data: row ? JSON.parse(row.payload) : null,
    revision: row?.revision ?? 0,
  });
});
app.put("/data", ownerOnly, async (c) => {
  const raw = await c.req.text();
  if (raw.length > 100000) return c.json({ error: "자료가 너무 큽니다" }, 400);
  let b;
  try {
    b = JSON.parse(raw);
  } catch {
    return c.json({ error: "자료 형식을 확인해 주세요" }, 400);
  }
  if (
    !b ||
    !valid(b.data) ||
    !Number.isSafeInteger(b.revision) ||
    b.revision < 0
  )
    return c.json({ error: "입력한 내용을 확인해 주세요" }, 400);
  const payload = JSON.stringify(b.data);
  const q =
    b.revision === 0
      ? c.env.DB.prepare(
          "INSERT INTO workspace(id,payload,revision) VALUES(1,?,1) ON CONFLICT(id) DO NOTHING",
        ).bind(payload)
      : c.env.DB.prepare(
          "UPDATE workspace SET payload=?,revision=revision+1 WHERE id=1 AND revision=?",
        ).bind(payload, b.revision);
  const result = await q.run();
  if (!result.meta.changes)
    return c.json(
      { error: "다른 창에서 수정했어요. 다시 연결해 최신 자료를 불러오세요." },
      409,
    );
  return c.json({ revision: b.revision + 1 });
});
app.notFound((c) => c.json({ error: "not found" }, 404));
app.onError((_, c) =>
  c.json({ error: "저장소에 연결하지 못했어요. 다시 시도해 주세요." }, 500),
);
export default app;
