import { useState } from "react";
import { KeyRound, CircleAlert, CircleCheck } from "lucide-react";
import type { Workspace } from "../lib/workspace";

// Storage state lives in the top row; the key form and notices drop under it.
export function StorageState({ store }: { store: Workspace }) {
  return (
    <span className="storage">
      <span className="storage-dot" data-private={store.privateMode ? "" : undefined} aria-hidden="true" />
      {store.privateMode ? "개인 저장소" : "이 브라우저에 저장"}
    </span>
  );
}

export default function Access({ store }: { store: Workspace }) {
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState("");
  return (
    <>
      <button
        className="storage-action"
        disabled={store.busy}
        aria-expanded={store.privateMode ? undefined : open}
        onClick={() => (store.privateMode ? store.disconnect() : setOpen(!open))}
      >
        <KeyRound size={14} aria-hidden="true" />
        {store.privateMode ? "연결 해제" : "개인 저장소 연결"}
      </button>
      {open && !store.privateMode && (
        <form
          className="access-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await store.connect(key)) {
              setKey("");
              setOpen(false);
            }
          }}
        >
          <label>
            소유자 키
            <input
              type="password"
              autoComplete="off"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              required
            />
          </label>
          <p>앱을 만들 때 정한 소유자 키를 넣으면, 기록이 이 브라우저가 아니라 앱의 저장소에 남아 다른 기기에서도 이어집니다. 키는 이 탭을 닫으면 지워지고, 지금 보이는 견본은 옮겨지지 않아요.</p>
          <div className="access-actions">
            <button className="btn-primary" disabled={store.busy}>
              연결하기
            </button>
            <button type="button" className="btn-ghost" aria-label="연결 창 닫기" onClick={() => setOpen(false)}>
              닫기
            </button>
          </div>
        </form>
      )}
      {store.error && (
        <p className="notice error" role="alert">
          <CircleAlert size={16} aria-hidden="true" />
          {store.error}
        </p>
      )}
      {store.message && (
        <p className="notice" role="status">
          <CircleCheck size={16} aria-hidden="true" />
          {store.message}
        </p>
      )}
    </>
  );
}
