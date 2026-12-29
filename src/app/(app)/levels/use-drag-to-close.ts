import { useRef, type PointerEvent } from "react";

/** Let go below this, or this far as a share of the sheet's height, and it closes. */
const CLOSE_PX = 120;
const CLOSE_SHARE = 0.25;
/** A flick closes too: this fast (px/ms) and at least this far. */
const FLICK_SPEED = 0.5;
const FLICK_PX = 24;
/** A finger that rested this long before letting go was not flicking. */
const REST_MS = 80;

/**
 * Drag down to close the Level panel's bottom sheet (9.8), from its grab
 * handle or head only: the body keeps its own scrolling. The sheet follows
 * the finger and closes when let go far or fast enough, otherwise it goes
 * back (`animate`: with a short slide). An extra: Close, the scrim and Escape
 * do the same. `data-dragged` switches off the entrance animation, which
 * would hold the sheet in place; `--sheet-y` is where the closing one starts.
 */
export function useDragToClose(onClose: () => void, animate: boolean) {
  const drag = useRef<{ id: number; startY: number; y: number; at: number; speed: number } | null>(null);

  const release = (event: PointerEvent<HTMLElement>, cancelled: boolean) => {
    const now = drag.current;
    if (now === null || now.id !== event.pointerId) return;
    drag.current = null;
    const sheet = event.currentTarget;
    const moved = Math.max(0, now.y - now.startY);
    const speed = event.timeStamp - now.at > REST_MS ? 0 : now.speed;
    const far = moved >= Math.min(CLOSE_PX, sheet.clientHeight * CLOSE_SHARE || CLOSE_PX);
    if (!cancelled && (far || (moved >= FLICK_PX && speed >= FLICK_SPEED))) {
      sheet.style.setProperty("--sheet-y", `${moved}px`);
      onClose();
      return;
    }
    if (moved === 0) return;
    sheet.style.transition = animate ? "transform 0.2s ease-out" : "";
    sheet.style.transform = "";
  };

  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      const target = event.target as Element;
      if (drag.current !== null || event.button !== 0 || !target.closest(".lp-grab, .lp-head") || target.closest("button, a")) return;
      drag.current = { id: event.pointerId, startY: event.clientY, y: event.clientY, at: event.timeStamp, speed: 0 };
      event.currentTarget.setPointerCapture?.(event.pointerId);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const now = drag.current;
      if (now === null || now.id !== event.pointerId) return;
      const ms = event.timeStamp - now.at;
      if (ms > 0) now.speed = (event.clientY - now.y) / ms;
      now.y = event.clientY;
      now.at = event.timeStamp;
      const sheet = event.currentTarget;
      sheet.dataset.dragged = "";
      sheet.style.transition = "";
      sheet.style.transform = `translateY(${Math.max(0, now.y - now.startY)}px)`;
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => release(event, false),
    onPointerCancel: (event: PointerEvent<HTMLElement>) => release(event, true),
  };
}
