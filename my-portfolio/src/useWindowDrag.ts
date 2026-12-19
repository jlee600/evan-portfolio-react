import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";

type Point = { x: number; y: number };

const origin: Point = { x: 0, y: 0 };
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function useWindowDrag<T extends HTMLElement>() {
  const element = useRef<T>(null);
  const position = useRef(origin);
  const start = useRef<{ pointer: number; x: number; y: number } | null>(null);
  const [offset, setOffset] = useState(origin);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, []);

  function reset() {
    start.current = null;
    position.current = origin;
    setOffset(origin);
    setDragging(false);
  }

  function move(next: Point) {
    if (!element.current) return;
    const frame = element.current.getBoundingClientRect();
    const bounds = {
      left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight,
    };
    const [renderedX, renderedY] = element.current.style.translate.split(" ").map(Number.parseFloat);
    const x = renderedX || 0;
    const y = renderedY || 0;
    const minX = bounds.left - frame.left + x;
    const minY = bounds.top - frame.top + y;
    const bounded = {
      x: clamp(next.x, minX, Math.max(minX, bounds.right - frame.right + x)),
      y: clamp(next.y, minY, Math.max(minY, bounds.bottom - frame.bottom + y)),
    };
    position.current = bounded;
    setOffset(bounded);
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0 || (event.target as HTMLElement).closest("button, a")) return;
    start.current = { pointer: event.pointerId, x: event.clientX - position.current.x, y: event.clientY - position.current.y };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const drag = start.current;
    if (drag?.pointer !== event.pointerId) return;
    move({ x: event.clientX - drag.x, y: event.clientY - drag.y });
  }

  function finish(event: PointerEvent<HTMLElement>) {
    if (start.current?.pointer !== event.pointerId) return;
    start.current = null;
    setDragging(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.target !== event.currentTarget) return;
    const directions: Record<string, Point> = {
      ArrowLeft: { x: -12, y: 0 }, ArrowRight: { x: 12, y: 0 },
      ArrowUp: { x: 0, y: -12 }, ArrowDown: { x: 0, y: 12 },
    };
    const direction = directions[event.key];
    if (!direction && event.key !== "Home") return;
    event.preventDefault();
    move(direction ? { x: position.current.x + direction.x, y: position.current.y + direction.y } : origin);
  }

  return {
    element,
    reset,
    positionStyle: { translate: `${offset.x}px ${offset.y}px` },
    dragging,
    handle: {
      onPointerDown,
      onPointerMove,
      onPointerUp: finish,
      onPointerCancel: finish,
      onLostPointerCapture: finish,
      onDoubleClick: (event: MouseEvent<HTMLElement>) => {
        if (!(event.target as HTMLElement).closest("button, a")) move(origin);
      },
      onKeyDown,
    },
  };
}
