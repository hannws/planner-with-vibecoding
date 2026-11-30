import { useEffect, useRef, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import { COLORS, type ColorKey, type Habit } from "../model";

const MAX_NAME = 40;

// Add / edit a habit. A bottom sheet on phones, a centred dialog from 640px. Closes on save,
// on Esc and on the backdrop; Tab stays inside while it is open.
export default function HabitSheet({
  habit,
  busy,
  onSave,
  onDelete,
  onClose,
}: {
  habit: Habit | null;
  busy: boolean;
  onSave: (h: Habit) => Promise<boolean>;
  onDelete: () => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(habit?.name ?? "");
  const [note, setNote] = useState(habit?.note ?? "");
  const [color, setColor] = useState<ColorKey>(habit?.color ?? "forest");
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLInputElement>("input")?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close.current();
      if (e.key !== "Tab" || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>("button:not([disabled]), input, textarea")];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <div className="sheet-layer">
      <div className="sheet-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="sheet" ref={panel} role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <div className="sheet-grip" aria-hidden="true" />
        <div className="sheet-head">
          <h2 id="sheet-title">{habit ? "습관 수정" : "새 습관"}</h2>
          <button type="button" className="icon-btn soft" onClick={onClose} aria-label="편집 닫기">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await onSave({
              id: habit?.id ?? crypto.randomUUID(),
              name: name.trim(),
              note: note.trim(),
              days: habit?.days ?? [],
              color,
            });
          }}
        >
          <div className="field">
            <div className="field-top">
              <label htmlFor="habit-name">습관 이름</label>
              <span id="habit-name-count" className="count" data-full={name.length >= MAX_NAME ? "" : undefined}>
                {name.length}/{MAX_NAME}
              </span>
            </div>
            <input
              id="habit-name"
              required
              maxLength={MAX_NAME}
              value={name}
              aria-describedby="habit-name-count"
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 아침에 물 한 잔"
            />
          </div>
          <div className="field">
            <div className="field-top">
              <label htmlFor="habit-note">나에게 남기는 메모</label>
              <span className="optional">선택</span>
            </div>
            <textarea
              id="habit-note"
              aria-label="나에게 남기는 메모"
              maxLength={500}
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="언제, 어디서 할지 적어 두면 잊지 않아요"
            />
          </div>
          <fieldset className="field">
            <legend>색</legend>
            <div className="swatches">
              {(Object.keys(COLORS) as ColorKey[]).map((k) => (
                <label key={k} className="swatch" style={{ "--c": COLORS[k].value } as CSSProperties}>
                  <input type="radio" name="color" value={k} checked={color === k} onChange={() => setColor(k)} />
                  <span aria-hidden="true" />
                  <b className="sr-only">{COLORS[k].label}</b>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="sheet-actions">
            <button className="btn-primary" disabled={busy || !name.trim()}>
              저장
            </button>
            {habit && (
              <button type="button" className="btn-danger" onClick={onDelete} disabled={busy}>
                이 습관 삭제
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
