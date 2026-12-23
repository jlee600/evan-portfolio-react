import { useRef } from "react";

export function animateFromBounds(frame: HTMLElement, origin: DOMRect, reverse = false, {
  startOpacity = 0, duration = reverse ? 145 : 175, easing = "cubic-bezier(.25, .65, .3, 1)", delay = 0, fill = "none",
}: { startOpacity?: number; duration?: number; easing?: string; delay?: number; fill?: FillMode } = {}) {
  const bounds = frame.getBoundingClientRect();
  if (!bounds.width || !bounds.height || !origin.width || !origin.height) return;

  const x = origin.left - bounds.left + (origin.width - bounds.width) / 2;
  const y = origin.top - bounds.top + (origin.height - bounds.height) / 2;
  const sx = origin.width / bounds.width;
  const sy = origin.height / bounds.height;
  const compact = { opacity: startOpacity, transform: `translate(${x}px, ${y}px) scale(${sx}, ${sy})` };
  const full = { opacity: 1, transform: "none" };
  return frame.animate(reverse ? [full, compact] : [compact, full], {
    duration, easing, delay, fill,
  });
}

export function usePreviewMotion() {
  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<HTMLElement | null>(null);
  const motion = useRef<Animation>();
  const closing = useRef(false);

  function open(trigger: HTMLElement) {
    const frame = dialog.current;
    if (!frame || frame.open) return;
    origin.current = trigger;
    const source = trigger.querySelector("img") ?? trigger;
    const bounds = source.getBoundingClientRect();
    frame.showModal();
    motion.current = animateFromBounds(frame, bounds);
  }

  function close() {
    const frame = dialog.current;
    if (!frame?.open || closing.current) return;
    closing.current = true;
    motion.current?.cancel();
    const source = origin.current?.querySelector("img") ?? origin.current;
    const animation = source && animateFromBounds(frame, source.getBoundingClientRect(), true);
    if (!animation) {
      frame.close();
      return;
    }
    motion.current = animation;
    animation.onfinish = () => frame.close();
  }

  function restoreFocus() {
    closing.current = false;
    origin.current?.focus({ preventScroll: true });
  }

  return { dialog, open, close, restoreFocus };
}
