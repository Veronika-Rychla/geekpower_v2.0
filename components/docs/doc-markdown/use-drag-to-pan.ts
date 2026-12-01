"use client";

import { useRef, type MouseEvent, type PointerEvent } from "react";

/** How far the mouse must move before a press counts as a drag, not a click. */
const DRAG_THRESHOLD_PX = 4;

interface Drag {
  pointerId: number;
  x: number;
  y: number;
  scrollLeft: number;
  scrollTop: number;
  moved: boolean;
}

/**
 * Lets the mouse pan a zoomed diagram: press the left button and move. Sideways it
 * scrolls the diagram's own box, up and down it scrolls the page. A drag swallows the
 * click that ends it, so it doesn't also zoom out. Touch already scrolls natively.
 * Spread the handlers on the scrolling element.
 */
export function useDragToPan(enabled: boolean) {
  const drag = useRef<Drag | null>(null);
  const swallowClick = useRef(false);

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (!enabled || event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      scrollLeft: event.currentTarget.scrollLeft,
      scrollTop: window.scrollY,
      moved: false,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      current.moved = true;
      // Keep getting moves when the mouse leaves the box
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    event.currentTarget.scrollLeft = current.scrollLeft - dx;
    window.scrollTo({ top: current.scrollTop - dy });
  }

  function onPointerEnd(event: PointerEvent<HTMLElement>) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    swallowClick.current = current.moved;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function onClickCapture(event: MouseEvent<HTMLElement>) {
    if (!swallowClick.current) return;
    swallowClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: onPointerEnd,
    onPointerCancel: onPointerEnd,
    onClickCapture,
  };
}
