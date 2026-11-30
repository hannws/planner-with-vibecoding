import { useState } from "react";
import { type Data, empty, valid } from "../model";
import { sample } from "../content";
const key = "habit-tracker.demo.v1";
function read(): Data {
  try {
    const x = JSON.parse(localStorage.getItem(key) || "null");
    return valid(x) ? x : structuredClone(sample);
  } catch {
    return structuredClone(sample);
  }
}
export function useWorkspace() {
  const [data, setData] = useState<Data>(read);
  const [token, setToken] = useState("");
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function request(t: string, init: RequestInit = {}) {
    const r = await fetch("/api/data", {
      ...init,
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${encodeURIComponent(t)}`,
      },
    });
    const b = await r.json();
    if (!r.ok)
      throw Error(
        r.status === 404
          ? "소유자 키가 올바르지 않아요."
          : b.error || "연결에 실패했어요.",
      );
    return b;
  }
  async function connect(t: string) {
    if (busy) return false;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const b = await request(t);
      if (b.data !== null && !valid(b.data))
        throw Error("저장된 자료를 읽을 수 없어요.");
      setData(b.data ?? structuredClone(empty));
      setRevision(b.revision);
      setToken(t);
      setMessage("개인 저장소에 연결했어요.");
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "네트워크를 확인해 주세요.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function save(next: Data) {
    if (busy) return false;
    setError("");
    setMessage("");
    if (!valid(next)) {
      setError("입력한 내용을 확인해 주세요.");
      return false;
    }
    setBusy(true);
    try {
      if (token) {
        const b = await request(token, {
          method: "PUT",
          body: JSON.stringify({ data: next, revision }),
        });
        setRevision(b.revision);
      } else {
        localStorage.setItem(key, JSON.stringify(next));
      }
      setData(next);
      setMessage(
        token ? "개인 저장소에 저장했어요." : "이 브라우저에 저장했어요.",
      );
      return true;
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "저장하지 못했어요. 다시 시도해 주세요.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  }
  function disconnect() {
    if (busy) return;
    setToken("");
    setRevision(0);
    setData(read());
    setMessage("데모로 돌아왔어요.");
    setError("");
  }
  return {
    data,
    save,
    connect,
    disconnect,
    privateMode: !!token,
    busy,
    message,
    error,
  };
}
export type Workspace = ReturnType<typeof useWorkspace>;
