import { getState } from "../domain/ctx";
import { todayStr, addDays } from "../domain/clock";
import { fmtDate, hm12, estText } from "../domain/format";
import { todoGoal } from "../domain/todos";
import { toggleTodo } from "../domain/actions";
import { openSheet, setUi, getUi } from "./uiStore";
import type { Todo } from "../domain/types";
import { play } from "./fx";
import type { RowDrag } from "./useReorder";

/** One to-do in a list. Tapping the text opens its editor; the ✓ button marks it done. In "My order" the row also
 *  shows the ⠿ handle (drag it, or focus it and press the up and down arrow keys). */
export function TodoRow({ t, showGoal = true, sel, picked, manual, drag, onUp, onDown }: { t: Todo; showGoal?: boolean; sel?: boolean; picked?: boolean; manual?: boolean; drag?: RowDrag; onUp?: () => void; onDown?: () => void }) {
  const toggleSel = () => { const m = { ...getUi().sel }; if (m[t.id]) delete m[t.id]; else m[t.id] = true; setUi({ sel: m }); };
  const g = todoGoal(t), today = todayStr(), od = !t.done && !!t.due && t.due < today;
  const dl = t.due ? (t.due === today ? "Today" : t.due === addDays(today, 1) ? "Tomorrow" : (od ? "Overdue · " : "") + fmtDate(t.due)) + (t.time ? " · " + hm12(t.time) : "") : t.someday ? "🌙 Someday" : "";
  const subs = t.subs || [], tags = (t.tags || []).map((id) => getState().tags.find((x) => x.id === id)).filter(Boolean);
  const parts = [dl && <span key="d" className={od ? "red" : ""}>{dl}</span>, t.repeat && "↻ " + t.repeat, subs.length ? `☑ ${subs.filter((x) => x.d).length}/${subs.length}` : "", t.est ? "⏱ " + estText(t.est) : "", t.notes ? "📝" : "", t.rem != null && t.due ? "🔔" : "", g && showGoal ? "🎯 " + g.name : ""].filter(Boolean);
  return (
    <div className={"trw" + (t.done ? " dn" : "") + (drag?.dragging ? " dragging" : "")} data-id={t.id} style={drag?.style}>
      {sel ? <button className={"chk sq" + (picked ? " on" : "")} aria-label="Select" aria-pressed={!!picked} onClick={toggleSel}>✓</button>
        : <button className={"chk" + (t.done ? " on" : "")} aria-label="Mark done" aria-pressed={!!t.done} title={t.done ? "Mark not done" : "Mark done"} onClick={() => { toggleTodo(t); play(t.done ? "ok" : "tick"); }}>✓</button>}
      <div className="tbody" role="button" tabIndex={0} onClick={() => (sel ? toggleSel() : openSheet("tdedit", t.id))} onKeyDown={(e) => { if (e.key === "Enter") (sel ? toggleSel() : openSheet("tdedit", t.id)); }}>
        <div className="ttx">{t.text}</div>
        {parts.length ? <div className="tsub">{parts.map((p, i) => <span key={i}>{i ? " · " : ""}{p}</span>)}</div> : null}
        {tags.length ? <div className="tsub" style={{ marginTop: 5 }}>{tags.map((tg: any) => <span key={tg.id} className="tagpill" style={{ ["--tc" as any]: tg.color }}>{tg.name}</span>)}</div> : null}
      </div>
      {manual && !sel && !t.done ? (
        <div className="ord">
          {/* Drag the handle with a mouse or finger, or focus it and press the up and down arrow keys. Focus stays on the handle after each move. */}
          <span className="grip" role="button" tabIndex={0} aria-label="Reorder: drag, or press the up and down arrow keys" title="Drag to reorder, or use the arrow keys" {...drag?.handle}
            onKeyDown={(e) => { if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return; e.preventDefault(); (e.key === "ArrowUp" ? onUp : onDown)?.(); const el = e.currentTarget; requestAnimationFrame(() => el.focus()); }}>⠿</span>
        </div>
      ) : null}
    </div>
  );
}
