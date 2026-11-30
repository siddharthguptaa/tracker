import { useRef, useState } from "react";
import type * as R from "react";
import { setOrder } from "../domain/todoOps";

type Ptr<T extends Element> = R.PointerEvent<T>;
type Handlers = { onPointerDown: (e: Ptr<HTMLElement>) => void; onPointerMove: (e: Ptr<HTMLElement>) => void; onPointerUp: (e: Ptr<HTMLElement>) => void; onPointerCancel: (e: Ptr<HTMLElement>) => void };
/** What one row needs: handlers for its ⠿ handle, and the style and state that show the drag on the row itself. */
export interface RowDrag { handle: Handlers; style?: R.CSSProperties; dragging: boolean }

interface Drag {
  id: string;                   // the row being dragged
  ids: string[];                // the rows of the list, in their order when the drag began
  tops: number[];               // each slot's top edge on screen, by position
  mids: Record<string, number>; // each row's vertical centre when the drag began
  y0: number;                   // pointer height when the drag began
  dy: number;                   // how far the pointer has moved since then
  order: string[];              // the order the rows would end up in if released now
}

/** Drag rows into a new order from their ⠿ handle, like the classic app. The dragged row follows the pointer, the other
 *  rows slide out of its way, and on release the new order is saved. `box` is the element whose direct `.trw` children
 *  are the rows. Mouse, touch and pen all work; the arrow keys on each row's handle stay for keyboard users. */
export function useReorder(box: R.RefObject<HTMLElement | null>, enabled: boolean) {
  const [view, setView] = useState<Drag | null>(null);
  const cur = useRef<Drag | null>(null);

  /** The order the rows would end up in if the dragged row's centre sat `dy` pixels from where the drag began. */
  const placeAt = (d: Drag, dy: number) => {
    const y = d.mids[d.id] + dy, rest = d.ids.filter((x) => x !== d.id);
    const above = rest.filter((x) => d.mids[x] < y).length;
    return [...rest.slice(0, above), d.id, ...rest.slice(above)];
  };
  const start = (id: string, e: Ptr<HTMLElement>) => {
    const rows = [...(box.current?.querySelectorAll<HTMLElement>(":scope > .trw[data-id]") ?? [])];
    const ids = rows.map((r) => r.dataset.id || ""), rects = rows.map((r) => r.getBoundingClientRect());
    if (!ids.includes(id)) return;
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* without capture the drag still follows while the pointer stays over the handle */ }
    const next: Drag = { id, ids, tops: rects.map((r) => r.top), mids: Object.fromEntries(rects.map((r, i) => [ids[i], r.top + r.height / 2])), y0: e.clientY, dy: 0, order: ids };
    cur.current = next;
    setView(next);
  };
  const move = (e: Ptr<HTMLElement>) => {
    const d = cur.current;
    if (!d) return;
    const dy = e.clientY - d.y0, next: Drag = { ...d, dy, order: placeAt(d, dy) };
    cur.current = next;
    setView(next);
  };
  const end = (save: boolean) => {
    const d = cur.current;
    cur.current = null;
    setView(null);
    if (save && d && d.order.join(",") !== d.ids.join(",")) setOrder(d.order);
  };

  return (id: string): RowDrag | undefined => {
    if (!enabled) return undefined;
    const handle: Handlers = { onPointerDown: (e) => start(id, e), onPointerMove: move, onPointerUp: () => end(true), onPointerCancel: () => end(false) };
    const d = view;
    if (!d) return { handle, dragging: false };
    if (d.id === id) return { handle, dragging: true, style: { transform: `translateY(${d.dy}px)`, position: "relative", zIndex: 3, boxShadow: "0 10px 26px rgba(0,0,0,.22)", transition: "none" } };
    const i = d.ids.indexOf(id), k = d.order.indexOf(id);
    const shift = i < 0 || k < 0 ? 0 : d.tops[k] - d.tops[i];
    return { handle, dragging: false, style: { transform: shift ? `translateY(${shift}px)` : undefined, transition: "transform .18s ease" } };
  };
}
