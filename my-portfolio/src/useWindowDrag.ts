import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";

type Point = { x: number; y: number };

const origin: Point = { x: 0, y: 0 };
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const snapDistance = 12;

export function useWindowDrag<T extends HTMLElement>() {
  const element = useRef<T>(null);
  const position = useRef(origin);
  const start = useRef<{ pointer: number; x: number; y: number } | null>(null);
  const snap = useRef<Point>();
  const [offset, setOffset] = useState(origin);
  const [dragging, setDragging] = useState(false);
  const [dragCorner, setDragCorner] = useState<"left" | "right">();
  const [settling, setSettling] = useState(false);
  const [snapGuide, setSnapGuide] = useState<{ left: number; top: number; width: number; height: number }>();

  useEffect(() => {
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, []);

  function reset() {
    start.current = null;
    snap.current = undefined;
    setSnapGuide(undefined);
    setDragCorner(undefined);
    setSettling(false);
    position.current = origin;
    setOffset(origin);
    setDragging(false);
  }

  function move(next: Point, showSnap = false) {
    if (!element.current) return;
    const frame = element.current.getBoundingClientRect();
    const [renderedX, renderedY] = element.current.style.translate.split(" ").map(Number.parseFloat);
    const x = renderedX || 0;
    const y = renderedY || 0;
    const minX = x - frame.left;
    const minY = y - frame.top;
    const maxX = Math.max(minX, window.innerWidth - frame.right + x);
    const maxY = Math.max(minY, window.innerHeight - frame.bottom + y);
    const bounded = {
      x: clamp(next.x, minX, maxX),
      y: clamp(next.y, minY, maxY),
    };
    position.current = bounded;
    setOffset(bounded);
    if (showSnap) {
      const near = (value: number, min: number, max: number) => {
        if (max - min < snapDistance * 2) return undefined;
        if (value - min <= snapDistance) return min;
        return max - value <= snapDistance ? max : undefined;
      };
      const snapX = near(bounded.x, minX, maxX);
      const snapY = near(bounded.y, minY, maxY);
      snap.current = snapX !== undefined || snapY !== undefined ? { x: snapX ?? bounded.x, y: snapY ?? bounded.y } : undefined;
      setSnapGuide(snap.current && {
        left: frame.left - x + snap.current.x, top: frame.top - y + snap.current.y,
        width: frame.width, height: frame.height,
      });
    }
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0 || (event.target as HTMLElement).closest("button, a")) return;
    start.current = { pointer: event.pointerId, x: event.clientX - position.current.x, y: event.clientY - position.current.y };
    const bounds = event.currentTarget.getBoundingClientRect();
    setDragCorner(event.clientX < bounds.left + bounds.width / 2 ? "left" : "right");
    setSettling(false);
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const drag = start.current;
    if (drag?.pointer !== event.pointerId) return;
    move({ x: event.clientX - drag.x, y: event.clientY - drag.y }, true);
  }

  function finish(event: PointerEvent<HTMLElement>) {
    if (start.current?.pointer !== event.pointerId) return;
    if (event.type === "pointerup" && snap.current) {
      move(snap.current);
      setSettling(true);
    }
    start.current = null;
    snap.current = undefined;
    setSnapGuide(undefined);
    setDragCorner(undefined);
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
    dragCorner,
    settling,
    finishSettling: () => setSettling(false),
    snapGuide,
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
