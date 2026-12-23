import { Fragment, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Download, FileText, Image as ImageIcon, Maximize2, Minimize2, X } from "lucide-react";
import { coursework, experiences, featuredProjectIds, profile, projects, skills, type Experience as ExperienceEntry, type Project } from "./portfolioData";
import { useWindowDrag } from "./useWindowDrag";
import { animateFromBounds, usePreviewMotion } from "./usePreviewMotion";

const SkillRadar = lazy(() => import("./SkillRadar"));
const MobileResumePage = lazy(() => import("./MobileResumePage"));
const lastUpdated = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${__LAST_UPDATED__}T12:00:00Z`));

type SectionId = "overview" | "experience" | "projects" | "skills" | "resume";
type PaneActions = {
  onSelect: (hash: string) => void;
  onResize: (width: number | undefined) => void;
};
const siteName = new URL(profile.website).hostname;
const typingStepMs = 14;
const numericMetric = /(?<![\p{L}\p{N}@])\d+(?:[,.]\d+)*/gu;
const toolNames = [...new Set(skills.flatMap(({ areas }) => areas.flatMap(({ tools }) => tools)))]
  .sort((a, b) => b.length - a.length)
  .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const toolReference = new RegExp(`(?<![\\p{L}\\p{N}])(?:${toolNames.join("|")})(?![\\p{L}\\p{N}])`, "gu");

const navigation: { id: SectionId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "resume", label: "Resume" },
];

const sortedProjects = [...projects].sort((a, b) => Number(b.year) - Number(a.year));
const projectLink = (id: number) => `#projects/${id}`;
const experienceLink = (id: string) => `#experience/${id}`;
const experienceGroups = ["Professional", "Academic"].map((category) => ({
  category,
  items: experiences.filter((item) => item.category === category),
}));

function routeFromHash(hash: string) {
  const [path, itemId] = hash.split("/");
  const section = navigation.find((item) => `#${item.id}` === path) ?? navigation[0];
  return {
    section,
    project: sortedProjects.find((item) => String(item.id) === itemId) ?? sortedProjects[0],
    role: experiences.find((item) => item.id === itemId) ?? experiences[0],
  };
}

function annotateTools(text: string, highlight = false) {
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const match of text.matchAll(toolReference)) {
    parts.push(text.slice(cursor, match.index));
    parts.push(highlight ? <span className="skill-tool-name" key={match.index}>{match[0]}</span> :
      <code className="prose-tool" key={match.index}>
        <span aria-hidden="true">`</span>{match[0]}<span aria-hidden="true">`</span>
      </code>,
    );
    cursor = match.index + match[0].length;
  }
  if (!parts.length) return text;
  return <>{parts}{text.slice(cursor)}</>;
}

function StrongCopy({ text, phrases = [], visible = text.length, caret, codeTools = false }: {
  text: string; phrases?: string[]; visible?: number; caret?: ReactNode; codeTools?: boolean;
}) {
  const matches = phrases.map((phrase) => ({ phrase, start: text.indexOf(phrase) }))
    .filter((match) => match.start >= 0)
    .sort((a, b) => a.start - b.start || b.phrase.length - a.phrase.length);
  const pieces: ReactNode[] = [];
  function fragment(start: number, end: number) {
    const cutoff = Math.min(end, Math.max(start, visible));
    return (
      <>
        {codeTools ? annotateTools(text.slice(start, cutoff)) : text.slice(start, cutoff)}
        {visible >= start && visible < end && caret}
        {cutoff < end && <span className="untyped">{text.slice(cutoff, end)}</span>}
      </>
    );
  }

  function metricFragment(start: number, end: number) {
    const parts: ReactNode[] = [];
    let position = start;
    for (const match of text.slice(start, end).matchAll(numericMetric)) {
      const numberStart = start + match.index;
      const numberEnd = numberStart + match[0].length;
      parts.push(
        <Fragment key={`unit-${position}`}>{fragment(position, numberStart)}</Fragment>,
        <span className="metric-number" key={numberStart} style={{ "--type-steps": match[0].length } as CSSProperties}>
          {fragment(numberStart, numberEnd)}
        </span>,
      );
      position = numberEnd;
    }
    return <>{parts}{fragment(position, end)}</>;
  }

  let cursor = 0;
  for (const { phrase, start } of matches) {
    if (start < cursor) continue;
    const end = start + phrase.length;
    const hasNumber = phrase.search(numericMetric) >= 0;
    pieces.push(
      <span key={`text-${cursor}`}>{fragment(cursor, start)}</span>,
      <strong key={start} className={hasNumber ? "copy-metric" : undefined}>{hasNumber ? metricFragment(start, end) : fragment(start, end)}</strong>,
    );
    cursor = end;
  }
  return <>{pieces}{fragment(cursor, text.length)}{visible >= text.length && caret}</>;
}

function useTypedLength(text: string, { active = true, repeatEvery, stepMs = typingStepMs }: {
  active?: boolean; repeatEvery?: number; stepMs?: number;
} = {}) {
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    setVisible(0);
    if (!active || !text) return;

    let length = 0;
    const offsets = Array.from(text, (character) => {
      length += character.length;
      return length;
    });
    let start = performance.now();
    let frame = requestAnimationFrame(type);
    let restart: number | undefined;

    function type(now: number) {
      const count = Math.min(offsets.length, Math.max(0, Math.floor((now - start) / stepMs)));
      setVisible(offsets[count - 1] ?? 0);
      if (count < offsets.length) {
        frame = requestAnimationFrame(type);
      } else if (repeatEvery) {
        restart = window.setTimeout(() => {
          setVisible(0);
          start = performance.now();
          frame = requestAnimationFrame(type);
        }, Math.max(0, repeatEvery - (now - start)));
      }
    }

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(restart);
    };
  }, [text, active, repeatEvery, stepMs]);

  return active ? visible : text.length;
}

function TypedOutput({ text, phrases, visible }: { text: string; phrases?: string[]; visible: number }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        <StrongCopy text={text} phrases={phrases} visible={visible}
          caret={<>{"\u2060"}<span className="typing-caret" /></>} />
      </span>
    </>
  );
}

function TerminalResult({ text, phrases }: { text: string; phrases?: string[] }) {
  const visible = useTypedLength(text, { stepMs: 9 });

  return (
    <p className="detail-result" data-writing={visible < text.length || undefined}>
      <span className="result-label">Result</span>
      <span className="result-line">
        <span className="terminal-prompt" aria-hidden="true">&gt;</span>
        <span className="result-value">
          <TypedOutput text={text} phrases={phrases} visible={visible} />
        </span>
      </span>
    </p>
  );
}

function WorkspaceTabs({ current, routes }: { current: SectionId; routes: Partial<Record<SectionId, string>> }) {
  const [tabs, setTabs] = useState(navigation);
  const [dragged, setDragged] = useState<SectionId>();
  const [target, setTarget] = useState<SectionId>();

  function moveTab(id: SectionId, destination: number) {
    const tab = tabs.find((item) => item.id === id);
    if (!tab || destination < 0 || destination >= tabs.length) return;
    const updated = tabs.filter((item) => item.id !== id);
    updated.splice(destination, 0, tab);
    setTabs(updated);
  }

  function finish() {
    setDragged(undefined);
    setTarget(undefined);
  }

  return (
    <nav className="topnav" aria-label="Portfolio sections">
      {tabs.map((item, index) => (
        <a key={item.id} className="nav-link" href={routes[item.id] ?? `#${item.id}`} draggable
          aria-current={current === item.id ? "page" : undefined} aria-keyshortcuts="Alt+ArrowLeft Alt+ArrowRight"
          data-dragged={dragged === item.id || undefined} data-drop-target={target === item.id || undefined}
          onDragStart={(event) => { event.dataTransfer.setData("text/plain", item.label); event.dataTransfer.effectAllowed = "move"; setDragged(item.id); }}
          onDragOver={(event) => { if (dragged && dragged !== item.id) { event.preventDefault(); event.dataTransfer.dropEffect = "move"; setTarget(item.id); } }}
          onDragLeave={() => setTarget((value) => value === item.id ? undefined : value)}
          onDrop={(event) => { event.preventDefault(); if (dragged) moveTab(dragged, index); finish(); }}
          onDragEnd={finish}
          onKeyDown={(event) => {
            if (!event.altKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
            event.preventDefault();
            const link = event.currentTarget;
            moveTab(item.id, index + (event.key === "ArrowRight" ? 1 : -1));
            requestAnimationFrame(() => link.focus({ preventScroll: true }));
          }}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}

function PaneIndex({ label, active, className = "", children, onSelect }: {
  label: string; active: string; className?: string; children: ReactNode; onSelect: (hash: string) => void;
}) {
  const list = useRef<HTMLElement>(null);
  const selection = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const selected = list.current?.querySelector<HTMLAnchorElement>('a[aria-current="page"]');
    selected?.focus();
  }, []);

  useLayoutEffect(() => {
    const index = list.current;
    const mark = selection.current;
    const selected = index?.querySelector<HTMLAnchorElement>('a[aria-current="page"]');
    if (!index || !mark || !selected) return;

    function align() {
      if (!index || !mark || !selected) return;
      mark.style.height = `${selected.offsetHeight}px`;
      mark.style.transform = `translateY(${selected.offsetTop}px)`;
    }

    align();
    const observer = new ResizeObserver(align);
    observer.observe(index);
    for (const link of index.querySelectorAll("a")) observer.observe(link);
    return () => observer.disconnect();
  }, [active]);

  return (
    <nav ref={list} className={`project-index ${className}`} aria-label={label} onKeyDown={(event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || !(event.target instanceof HTMLAnchorElement)) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        event.currentTarget.closest(".project-browser")?.querySelector<HTMLElement>(".project-detail")?.focus();
        return;
      }
      if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
      const links = Array.from(event.currentTarget.querySelectorAll("a"));
      const index = links.indexOf(event.target);
      const next = event.key === "Home" ? 0 : event.key === "End" ? links.length - 1 : index + (event.key === "ArrowDown" ? 1 : -1);
      event.preventDefault();
      const link = links[next];
      const arrow = event.key === "ArrowUp" || event.key === "ArrowDown";
      if (!link) {
        if (arrow && !event.repeat) event.target.setAttribute("data-pane-boundary", "");
        return;
      }
      if (link === event.target) return;
      link.focus();
      onSelect(link.hash);
      if (arrow) {
        const glyph = link.querySelector<HTMLElement>(".pane-first-cell");
        glyph?.getAnimations().forEach((animation) => animation.cancel());
        glyph?.animate(
          [{ color: "var(--bg)", backgroundColor: "var(--accent)" }, { color: "inherit", backgroundColor: "transparent" }],
          { duration: 100, easing: "steps(1, end)" },
        );
      }
    }} onAnimationEnd={(event) => {
      if (event.animationName === "pane-boundary" && event.target instanceof HTMLElement) {
        event.target.removeAttribute("data-pane-boundary");
      }
    }}>
      <span ref={selection} className="pane-selection" aria-hidden="true" />
      {children}
      <div className="pane-key-hint" aria-hidden="true">
        <span><kbd>↑</kbd> <kbd>↓</kbd> Select</span>
        <span><kbd>→</kbd> Read</span>
      </div>
    </nav>
  );
}

function PaneDivider({ onResize, minimum = 175, label = "Resize list" }: {
  onResize: (width: number | undefined) => void;
  minimum?: number;
  label?: string;
}) {
  const divider = useRef<HTMLDivElement>(null);
  const [currentWidth, setCurrentWidth] = useState(minimum);
  const [maximum, setMaximum] = useState(380);

  useLayoutEffect(() => {
    const browser = divider.current?.parentElement;
    const list = divider.current?.previousElementSibling;
    if (!browser || !(list instanceof HTMLElement)) return;
    const observer = new ResizeObserver(() => {
      setCurrentWidth(list.offsetWidth);
      setMaximum(Math.max(minimum, Math.min(380, Math.floor(browser.clientWidth * .45))));
    });
    observer.observe(browser);
    observer.observe(list);
    return () => observer.disconnect();
  }, [minimum]);

  return (
    <div ref={divider} className="pane-divider" role="separator" tabIndex={0} aria-label={label}
      aria-orientation="vertical" aria-valuemin={minimum} aria-valuemax={maximum}
      aria-valuenow={Math.max(minimum, Math.min(maximum, currentWidth))}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.dataset.resizing = "";
      }}
      onPointerMove={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const left = event.currentTarget.parentElement?.getBoundingClientRect().left;
        if (left !== undefined) onResize(Math.max(minimum, Math.min(maximum, event.clientX - left)));
      }}
      onLostPointerCapture={(event) => { delete event.currentTarget.dataset.resizing; }}
      onDoubleClick={() => onResize(undefined)}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "Home") return;
        event.preventDefault();
        const next = currentWidth + (event.key === "ArrowRight" ? 12 : -12);
        onResize(event.key === "Home" ? undefined : Math.max(minimum, Math.min(maximum, next)));
      }} />
  );
}

function returnToIndex(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== "ArrowLeft" || event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
  const selected = event.currentTarget.closest(".project-browser")?.querySelector<HTMLAnchorElement>('.project-index a[aria-current="page"]');
  if (!selected?.getClientRects().length) return;
  event.preventDefault();
  selected.focus();
}

function markScrollEdge(element: HTMLElement) {
  element.toggleAttribute("data-scroll-more", element.scrollHeight - element.scrollTop - element.clientHeight > 2);
}

function pulseWindowSignal(indicator: HTMLSpanElement | null) {
  if (!indicator) return;
  indicator.getAnimations().forEach((animation) => animation.cancel());
  indicator.animate([
    { opacity: .3 },
    { opacity: 1, offset: .18 },
    { opacity: 1, offset: .58 },
    { opacity: .3 },
  ], { duration: 1650, easing: "ease-in-out" });
}

function bindScrollEdgeFeedback(root: HTMLElement) {
  const feedback = new Map<HTMLElement, number>();
  const scrolling = new Map<HTMLElement, number>();
  const lastPush = new WeakMap<HTMLElement, number>();
  const paneSelector = ".main-content, .project-index, .project-detail, .coursework-section";
  let touchY: number | undefined;

  function pushEdge(target: EventTarget | null) {
    const pane = target instanceof Element ? target.closest<HTMLElement>(paneSelector) : null;
    if (!pane || !root.contains(pane)) return;
    const range = pane.scrollHeight - pane.clientHeight;
    if (range <= 2 || pane.scrollTop < range - 2) return;

    const now = performance.now();
    const previous = lastPush.get(pane) ?? -Infinity;
    lastPush.set(pane, now);
    if (now - previous < 180 || feedback.has(pane)) return;

    pane.setAttribute("data-scroll-push", "");
    feedback.set(pane, window.setTimeout(() => {
      pane.removeAttribute("data-scroll-push");
      feedback.delete(pane);
    }, 230));
  }

  function onWheel(event: WheelEvent) {
    if (!event.ctrlKey && event.deltaY > Math.abs(event.deltaX)) pushEdge(event.target);
  }

  function onTouchStart(event: TouchEvent) {
    touchY = event.touches.length === 1 ? event.touches[0].clientY : undefined;
  }

  function onTouchMove(event: TouchEvent) {
    const y = event.touches.length === 1 ? event.touches[0].clientY : undefined;
    if (y !== undefined && touchY !== undefined && touchY - y >= 5) pushEdge(event.target);
    if (y === undefined || touchY === undefined || Math.abs(touchY - y) >= 5) touchY = y;
  }

  function onKeyDown(event: globalThis.KeyboardEvent) {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.matches(paneSelector)) return;
    if (!event.altKey && !event.ctrlKey && !event.metaKey &&
      (["ArrowDown", "PageDown", "End"].includes(event.key) || (event.key === " " && !event.shiftKey))) pushEdge(target);
  }

  function onScroll(event: Event) {
    const pane = event.target;
    if (!(pane instanceof HTMLElement) || !pane.matches(paneSelector)) return;
    window.clearTimeout(scrolling.get(pane));
    pane.setAttribute("data-scrolling", "");
    scrolling.set(pane, window.setTimeout(() => {
      pane.removeAttribute("data-scrolling");
      scrolling.delete(pane);
    }, 160));
  }

  root.addEventListener("wheel", onWheel, { passive: true });
  root.addEventListener("scroll", onScroll, { passive: true, capture: true });
  root.addEventListener("touchstart", onTouchStart, { passive: true });
  root.addEventListener("touchmove", onTouchMove, { passive: true });
  root.addEventListener("keydown", onKeyDown);
  return () => {
    root.removeEventListener("wheel", onWheel);
    root.removeEventListener("scroll", onScroll, true);
    root.removeEventListener("touchstart", onTouchStart);
    root.removeEventListener("touchmove", onTouchMove);
    root.removeEventListener("keydown", onKeyDown);
    for (const [pane, timer] of feedback) {
      window.clearTimeout(timer);
      pane.removeAttribute("data-scroll-push");
    }
    for (const [pane, timer] of scrolling) {
      window.clearTimeout(timer);
      pane.removeAttribute("data-scrolling");
    }
  };
}

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash);
  const { section, project, role } = routeFromHash(hash);
  const [routes, setRoutes] = useState<Partial<Record<SectionId, string>>>({});
  const scrollPositions = useRef(new Map<string, number>());
  const [courseOpen, setCourseOpen] = useState(false);
  const [siteOpen, setSiteOpen] = useState(() => {
    const [path] = hash.split("/");
    return navigation.some(({ id }) => `#${id}` === path);
  });
  const [desktopDeparting, setDesktopDeparting] = useState(false);
  const [showEnterEcho, setShowEnterEcho] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [indexWidth, setIndexWidth] = useState<number>();
  const [overviewWidth, setOverviewWidth] = useState<number>();
  const [skillsWidth, setSkillsWidth] = useState<number>();
  const desktopIcon = useRef<HTMLButtonElement>(null);
  const enterPressed = useRef(false);
  const desktopPdf = useRef<HTMLAnchorElement>(null);
  const restoreDesktopFocus = useRef(false);
  const reopenFocus = useRef(false);
  const launchFrom = useRef<DOMRect>();
  const launchClick = useRef<{ x: number; y: number; expires: number; blockedDown: boolean }>();
  const content = useRef<HTMLElement>(null);
  const courseworkTrigger = useRef<HTMLButtonElement>(null);
  const workspaceSignal = useRef<HTMLSpanElement>(null);
  const courseSignal = useRef<HTMLSpanElement>(null);
  const frame = useWindowDrag<HTMLDivElement>();
  const courseFrame = useWindowDrag<HTMLDialogElement>();
  const courseworkWindow = courseFrame.element;
  const route = section.id === "experience" ? experienceLink(role.id) : section.id === "projects" ? projectLink(project.id) : `#${section.id}`;
  const paneWidth = section.id === "overview" ? overviewWidth : section.id === "skills" ? skillsWidth : indexWidth;

  function scrollKey(element: HTMLElement) {
    if (element === content.current) return `${section.id}:main`;
    if (element.classList.contains("project-index")) return `${section.id}:index`;
    if (element.classList.contains("project-detail")) return route;
  }

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    const main = content.current;
    if (main) return bindScrollEdgeFeedback(main);
  }, []);

  useLayoutEffect(() => {
    setRoutes((previous) => previous[section.id] === route ? previous : { ...previous, [section.id]: route });
    const main = content.current;
    if (!main) return;
    const panes = [main, ...main.querySelectorAll<HTMLElement>(".project-index, .project-detail")];
    const observer = new ResizeObserver(() => panes.forEach(markScrollEdge));
    for (const pane of panes) {
      const key = scrollKey(pane);
      if (key) pane.scrollTop = scrollPositions.current.get(key) ?? 0;
      markScrollEdge(pane);
      observer.observe(pane);
      if (pane.firstElementChild) observer.observe(pane.firstElementChild);
    }
    return () => observer.disconnect();
  }, [route]);

  useLayoutEffect(() => {
    if (!siteOpen && restoreDesktopFocus.current) {
      restoreDesktopFocus.current = false;
      desktopIcon.current?.focus({ preventScroll: true });
    }
    if (siteOpen && reopenFocus.current) {
      reopenFocus.current = false;
      const shell = frame.element.current;
      const launch = shell && launchFrom.current && animateFromBounds(shell, launchFrom.current, false, {
        startOpacity: .65, duration: 375, easing: "cubic-bezier(.22, .55, .32, 1)",
      });
      if (launch) {
        launch.onfinish = launch.oncancel = () => setDesktopDeparting(false);
      } else {
        setDesktopDeparting(false);
      }
      const selected = content.current?.querySelector<HTMLAnchorElement>('.project-index a[aria-current="page"]');
      (selected?.getClientRects().length ? selected : content.current)?.focus({ preventScroll: true });
    }
  }, [siteOpen]);

  useLayoutEffect(() => {
    if (!exiting || desktopDeparting) return;

    function finish() {
      restoreDesktopFocus.current = true;
      setSiteOpen(false);
      setExiting(false);
      setExpanded(false);
      frame.reset();
      courseFrame.reset();
    }

    const shell = frame.element.current;
    const target = desktopIcon.current?.querySelector(".terminal-icon")?.getBoundingClientRect();
    const animation = shell && target && animateFromBounds(shell, target, true, {
      delay: 75, duration: 335, easing: "cubic-bezier(.42, 0, .38, 1)", fill: "forwards",
    });
    if (!animation) {
      finish();
      return;
    }
    animation.onfinish = finish;
    return () => animation.cancel();
  }, [exiting, desktopDeparting]);

  useLayoutEffect(() => {
    if (!siteOpen || !courseOpen) return;
    pulseWindowSignal(courseSignal.current);
    courseworkWindow.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [courseOpen, courseworkWindow, siteOpen]);

  function closeCoursework() {
    setCourseOpen(false);
    (courseworkTrigger.current ?? content.current)?.focus({ preventScroll: true });
  }

  function openSite(event: MouseEvent<HTMLButtonElement>) {
    setShowEnterEcho(event.detail === 0 && enterPressed.current);
    enterPressed.current = false;
    launchClick.current = event.detail > 0
      ? { x: event.clientX, y: event.clientY, expires: performance.now() + 500, blockedDown: false }
      : undefined;
    launchFrom.current = desktopIcon.current?.querySelector(".terminal-icon")?.getBoundingClientRect();
    reopenFocus.current = true;
    setDesktopDeparting(true);
    setSiteOpen(true);
  }

  function preventLaunchClickThrough(event: MouseEvent<HTMLElement>) {
    const launch = launchClick.current;
    if (!launch || (event.type === "click" && event.detail === 0)) return;

    const nearLaunch = Math.hypot(event.clientX - launch.x, event.clientY - launch.y) <= 20;
    const withinWindow = performance.now() < launch.expires;
    if (event.type === "pointerdown") {
      if (!nearLaunch || !withinWindow) {
        launchClick.current = undefined;
        return;
      }
      launch.blockedDown = true;
    } else if (!launch.blockedDown && !(nearLaunch && withinWindow)) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
  }

  function closeSite() {
    setCourseOpen(false);
    setExiting(true);
  }

  function toggleExpanded() {
    frame.reset();
    setExpanded((previous) => !previous);
  }

  function selectFromIndex(nextHash: string) {
    window.history.replaceState(window.history.state, "", nextHash);
    setHash(nextHash);
  }

  return (
    <>
    {(!siteOpen || desktopDeparting || exiting) && (
      <div className="desktop-items" data-departing={desktopDeparting || undefined}
        data-returning={exiting && !desktopDeparting || undefined} aria-hidden={siteOpen || undefined}
        aria-label="Desktop" role="group" onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          if (event.target !== desktopIcon.current && event.target !== desktopPdf.current) return;
          event.preventDefault();
          (event.key === "ArrowLeft" ? desktopIcon : desktopPdf).current?.focus();
        }}>
        <button ref={desktopIcon} type="button" className="desktop-launcher" aria-controls="portfolio-window"
          title="Open terminal" tabIndex={siteOpen ? -1 : undefined} onClick={openSite}
          onKeyDown={(event) => { enterPressed.current = event.key === "Enter"; }}
          onBlur={() => { enterPressed.current = false; }}>
          <span className="terminal-icon" aria-hidden="true"><span className="terminal-icon-screen">&gt;_</span></span>
          <span className="desktop-label">{siteName}
            {desktopDeparting && showEnterEcho && <span className="desktop-enter-echo" aria-hidden="true">↵</span>}
          </span>
          <kbd className="desktop-space-key" aria-hidden="true">␣</kbd>
        </button>
        <a ref={desktopPdf} className="desktop-launcher" href={profile.resume} target="_blank" rel="noreferrer"
          title="Open resume PDF" tabIndex={siteOpen ? -1 : undefined}>
          <span className="desktop-pdf-icon" aria-hidden="true">
            <FileText size={22} />
            <span>PDF</span>
          </span>
          <span className="desktop-label">Resume.pdf</span>
        </a>
      </div>
    )}
    <div id="portfolio-window" ref={frame.element} className="site-shell"
      onPointerDownCapture={preventLaunchClickThrough} onClickCapture={preventLaunchClickThrough}
      onDoubleClickCapture={preventLaunchClickThrough}
      onAnimationStart={(event) => {
        if (event.animationName === "glyph-type" && event.target instanceof HTMLElement) {
          event.target.setAttribute("data-glyph-typing", "");
        }
      }}
      onAnimationEnd={(event) => {
        if (event.animationName === "glyph-type" && event.target instanceof HTMLElement) {
          event.target.removeAttribute("data-glyph-typing");
        }
      }}
      style={{ ...frame.positionStyle, "--frame-position": frame.positionStyle.translate, "--index-preferred": paneWidth && `${paneWidth}px`, "--typing-step": `${typingStepMs}ms` } as CSSProperties}
      data-expanded={expanded || undefined} data-dragging={frame.dragging || undefined} data-hidden={!siteOpen || undefined}
      data-section={section.id}
      data-inactive={courseOpen || undefined}
      data-exiting={exiting || undefined}
      aria-hidden={!siteOpen || undefined}>
      {desktopDeparting && <span className="window-rim-effect window-rim-opening" aria-hidden="true" />}
      {frame.settling && <span className="window-rim-effect window-rim-settling" aria-hidden="true" onAnimationEnd={frame.finishSettling} />}
      <a className="skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); content.current?.focus(); }}>Skip to content</a>
      <header className="topbar">
        <div className={`window-titlebar${expanded ? "" : " drag-handle"}`} tabIndex={expanded ? undefined : 0} role="group"
          aria-label={expanded ? "Portfolio window" : "Window position. Arrow keys move, Home resets."}
          title={expanded ? undefined : "Drag to move, double-click to reset"} {...(!expanded && frame.handle)}>
          <div className="window-controls">
            <button className="window-close" type="button" aria-label="Close portfolio" title="Close" onClick={closeSite}><X size={9} aria-hidden="true" /></button>
            <button className="window-expand" type="button" aria-label={expanded ? "Restore window size" : "Expand portfolio"}
              title={expanded ? "Restore window size" : "Expand"} onClick={toggleExpanded}>
              {expanded ? <Minimize2 size={9} aria-hidden="true" /> : <Maximize2 size={9} aria-hidden="true" />}
            </button>
          </div>
          <span className="window-title">
            {siteName}{exiting
              ? <span className="window-exit"> <span className="window-exit-prompt">%</span> exit</span>
              : <><span className="window-path-separator">/</span><span key={section.id} className="window-path" style={{ "--type-steps": section.id.length } as CSSProperties}>{section.id}</span></>}
            <span key={section.id} ref={workspaceSignal} className="window-signal" aria-hidden="true" />
          </span>
        </div>
        <WorkspaceTabs current={section.id} routes={routes} />
      </header>

      <div className="workspace">
        <main ref={content} id="main-content" className="main-content" data-section={section.id} tabIndex={0} aria-label={section.label}
          onScrollCapture={(event) => {
            const element = event.target;
            if (!(element instanceof HTMLElement)) return;
            const key = scrollKey(element);
            if (!key) return;
            scrollPositions.current.set(key, element.scrollTop);
            markScrollEdge(element);
          }}>
          {section.id === "overview" && <Overview active={siteOpen} animateBio={siteOpen && !courseOpen} routes={routes} onResize={setOverviewWidth} onCoursework={() => setCourseOpen(true)} courseworkTrigger={courseworkTrigger} />}
          {section.id === "experience" && <Experience role={role} onSelect={selectFromIndex} onResize={setIndexWidth} />}
          {section.id === "projects" && <Projects project={project} onSelect={selectFromIndex} onResize={setIndexWidth} />}
          {section.id === "skills" && <Skills onResize={setSkillsWidth} onSelect={() => pulseWindowSignal(workspaceSignal.current)} />}
          {section.id === "resume" && <Resume />}
        </main>
        {courseOpen && createPortal(
          <dialog ref={courseworkWindow} id="coursework-window" className="coursework-window" style={courseFrame.positionStyle} data-dragging={courseFrame.dragging || undefined} open={siteOpen} aria-labelledby="coursework-window-title"
            onKeyDown={(event) => { if (event.key === "Escape") closeCoursework(); }}>
            <header className="window-titlebar drag-handle" tabIndex={0} aria-label="Coursework window position. Arrow keys move, Home resets." title="Drag to move, double-click to reset" {...courseFrame.handle}>
              <div className="window-controls">
                <button className="window-close" type="button" aria-label="Close coursework" title="Close" onClick={closeCoursework}><X size={9} aria-hidden="true" /></button>
              </div>
              <h2 className="window-title" id="coursework-window-title">
                Coursework<span ref={courseSignal} className="window-signal" aria-hidden="true" />
              </h2>
            </header>
            <CourseworkSection onSelect={() => pulseWindowSignal(courseSignal.current)} />
            {courseFrame.settling && <span className="window-rim-effect window-rim-settling" aria-hidden="true" onAnimationEnd={courseFrame.finishSettling} />}
          </dialog>, document.body,
        )}
      </div>
    </div>
    {(frame.snapGuide || courseFrame.snapGuide) && createPortal(
      <div aria-hidden="true" className="window-snap-guide" style={courseFrame.snapGuide ?? frame.snapGuide} />, document.body,
    )}
    </>
  );
}

function ProfileIntro({ animateBio }: { animateBio: boolean }) {
  const visible = useTypedLength(profile.about, { active: animateBio, repeatEvery: 5000 });

  return (
    <header className="profile-panel">
      <h1>{profile.name}</h1>
      <p className="profile-bio" data-writing={visible < profile.about.length || undefined}>
        <span className="terminal-prompt" aria-hidden="true">&gt;</span>
        <span><TypedOutput text={profile.about} visible={visible} /></span>
      </p>
      <address className="profile-links" aria-label="Contact Evan Lee">
        <a href={`mailto:${profile.email}`} target="_blank" rel="noopener noreferrer">{profile.email}</a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer">{profile.linkedinDisplay}</a>
        <a href={profile.github} target="_blank" rel="noreferrer">{profile.githubDisplay}</a>
      </address>
    </header>
  );
}

function EducationLogo() {
  const [showPlaceholder, setShowPlaceholder] = useState(false);
  return (
    <span className="education-logo">
      {showPlaceholder ? <span aria-hidden="true">GT</span> : <img src={profile.educationLogo} alt="" onError={() => setShowPlaceholder(true)} />}
    </span>
  );
}

function Overview({ active, animateBio, routes, onResize, onCoursework, courseworkTrigger }: {
  active: boolean;
  animateBio: boolean;
  routes: Partial<Record<SectionId, string>>;
  onResize: PaneActions["onResize"];
  onCoursework: () => void;
  courseworkTrigger: RefObject<HTMLButtonElement>;
}) {
  const featured = projects.filter((project) => featuredProjectIds.includes(project.id));

  return (
    <div className="overview-view">
      <aside className="overview-sidebar" aria-label="Profile">
        <ProfileIntro animateBio={animateBio} />
      </aside>
      <PaneDivider onResize={onResize} label="Resize profile panel" />
      <div className="overview-content">
        <section className="overview-education" aria-labelledby="education-heading">
          <div className="overview-heading">
            <h2 id="education-heading">Education</h2>
            <button ref={courseworkTrigger} className="text-button section-utility-link" type="button" aria-haspopup="dialog" onClick={onCoursework}>Coursework</button>
          </div>
          <div className="school-identity">
            <EducationLogo />
            <h3>{profile.school}</h3>
            <span className="school-location">{profile.schoolLocation}</span>
          </div>
          <dl className="degree-list">
            {profile.education.map((item) => (
              <div className="degree-item" key={item.degree}>
                <dt>{item.degree}</dt>
                <dd className="degree-date">{item.date}</dd>
                {item.gpa && (
                  <dd className="degree-output">
                    <span className="overview-elbow" aria-hidden="true" />
                    <span>GPA <StrongCopy text={item.gpa} phrases={[item.gpa]} />{item.honor && <>, {item.honor}</>}</span>
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="overview-experience">
          <div className="overview-heading"><h2 id="overview-experience">Experience</h2><a className="text-button section-utility-link" href={routes.experience ?? "#experience"}>All roles</a></div>
          <dl className="experience-summary overview-section-body">
            <div>
              <dt>Backend internships</dt>
              <dd>
                {experienceGroups[0].items.map((item) => (
                  <a key={item.id} href={experienceLink(item.id)}>{item.company}</a>
                ))}
              </dd>
            </div>
            <div>
              <dt>Teaching assistant</dt>
              <dd><a href={experienceLink("gt-teaching")}>CS 3300 Software Engineering</a></dd>
            </div>
            <div>
              <dt>Research assistant</dt>
              <dd><a href={experienceLink("gt-database-research")}>Textbook retrieval</a><a href={experienceLink("epic-research")}>Hip exoskeleton controls</a></dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="overview-projects">
          <div className="overview-heading"><h2 id="overview-projects">Selected Work</h2><a className="text-button section-utility-link" href={routes.projects ?? "#projects"}>All projects</a></div>
          <div className="featured-projects overview-section-body" data-active={active || undefined}>
            {featured.map((project) => <FeaturedProject key={project.id} project={project} />)}
          </div>
        </section>
      </div>
    </div>
  );
}

function FeaturedProject({ project }: { project: Project }) {
  const output = project.highlight ?? project.headline;

  return (
    <a className="featured-project" href={projectLink(project.id)}>
      <img src={project.image} alt="" />
      <div>
        <h3>{project.name}</h3>
        <p className="featured-output">
          <StrongCopy text={output} phrases={output.search(numericMetric) >= 0 ? [output] : []} />
        </p>
      </div>
    </a>
  );
}

function ExperienceLogo({ role }: { role: ExperienceEntry }) {
  return (
    <span className="logo-box" style={{ "--logo-scale": role.logoScale } as CSSProperties}>
      <img src={role.logo} alt="" />
    </span>
  );
}

function PaneName({ name, className }: { name: string; className?: string }) {
  return <span className={className}><span className="pane-first-cell">{name[0]}</span>{name.slice(1)}</span>;
}

function Experience({ role, onSelect, onResize }: { role: ExperienceEntry } & PaneActions) {
  const relatedProject = projects.find((project) => project.id === role.projectId);

  return (
    <div className="project-browser experience-browser">
      <PaneIndex className="experience-index" label="Experience index" active={role.id} onSelect={onSelect}>
        {experienceGroups.map(({ category, items }) => (
          <section key={category} aria-label={category}>
            <h2>{category}</h2>
            {items.map((item) => (
              <a key={item.id} href={experienceLink(item.id)} aria-current={role.id === item.id ? "page" : undefined}>
                <ExperienceLogo role={item} />
                <span>
                  <PaneName className="experience-index-name" name={item.category === "Professional" ? item.company : item.role} />
                  <small>{item.category === "Professional" ? item.dates : item.team ?? item.company}</small>
                </span>
              </a>
            ))}
          </section>
        ))}
      </PaneIndex>
      <PaneDivider onResize={onResize} />
      <label className="project-select">
        <span>Role</span>
        <select aria-label="Role" value={role.id} onChange={(event) => { window.location.hash = experienceLink(event.target.value); }}>
          {experienceGroups.map(({ category, items }) => (
            <optgroup key={category} label={category}>
              {items.map((item) => <option key={item.id} value={item.id}>{item.category === "Professional" ? item.company : `${item.role}, ${item.team ?? item.company}`}</option>)}
            </optgroup>
          ))}
        </select>
        <span className="pane-position" aria-hidden="true">[<span>{experiences.indexOf(role) + 1}/{experiences.length}</span>]</span>
      </label>
      <section key={role.id} className="project-detail" tabIndex={0} aria-label={role.company} onKeyDown={returnToIndex}>
        <article className="role-detail">
          <header className="role-heading">
            <ExperienceLogo role={role} />
            <div><h1 className="view-title">{role.company}</h1><p>{role.role}{role.team && `, ${role.team}`}</p></div>
          </header>
          <div className="role-copy">
            <dl className="role-meta">
              <div><dt>Dates</dt><dd>{role.dates}</dd></div>
              <div><dt>Location</dt><dd>{role.location}</dd></div>
            </dl>
            <TerminalResult text={role.outcome} phrases={role.emphasis} />
            <p className="role-details"><StrongCopy text={role.description} phrases={role.emphasis} codeTools /></p>
            {relatedProject && (
              <a className="text-button section-utility-link related-project" href={projectLink(relatedProject.id)}
                aria-label={`View ${relatedProject.name}`}>
                <span aria-hidden="true">└─</span>{relatedProject.name}
              </a>
            )}
          </div>
        </article>
      </section>
    </div>
  );
}

function Projects({ project, onSelect, onResize }: { project: Project } & PaneActions) {
  return (
    <div className="project-browser">
      <PaneIndex label="Project index" active={String(project.id)} onSelect={onSelect}>
        {sortedProjects.map((item) => (
          <a key={item.id} href={projectLink(item.id)} aria-current={project.id === item.id ? "page" : undefined}>
            <PaneName name={item.name} /><time>{item.year}</time>
          </a>
        ))}
      </PaneIndex>
      <PaneDivider onResize={onResize} />
      <label className="project-select">
        <span>Project</span>
        <select aria-label="Project" value={project.id} onChange={(event) => { window.location.hash = projectLink(Number(event.target.value)); }}>
          {sortedProjects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <span className="pane-position" aria-hidden="true">[<span>{sortedProjects.indexOf(project) + 1}/{sortedProjects.length}</span>]</span>
      </label>
      <section key={project.id} className="project-detail" tabIndex={0} aria-label={project.name} onKeyDown={returnToIndex}>
        <ProjectCaseStudy project={project} />
      </section>
    </div>
  );
}

function ProjectCaseStudy({ project }: { project: Project }) {
  return (
    <article className="project-case">
      <header className="project-header">
        <div>
          <h1 className="view-title">{project.name}</h1>
          <div className="project-metadata">
            <time>{project.year}</time>
            <span className="metadata-separator" aria-hidden="true">│</span>
            <span className="tag-list">{project.tech.join(", ")}</span>
          </div>
        </div>
        <div className="project-actions">
          {project.href && <a href={project.href} target="_blank" rel="noreferrer">{project.sourceLabel ?? "GitHub"}</a>}
          {project.demo && <a href={project.demo} target="_blank" rel="noreferrer">{project.demo.endsWith(".pdf") ? "Report" : "Demo"}</a>}
        </div>
      </header>
      <p className="project-headline">{project.headline}</p>
      <TerminalResult text={project.evidence} phrases={project.emphasis} />
      <div className="project-notes">{project.details.map((detail) => <p key={detail}><StrongCopy text={detail} phrases={project.emphasis} codeTools /></p>)}</div>
      <ProjectScreenshot project={project} />
    </article>
  );
}

function ProjectScreenshot({ project }: { project: Project }) {
  const preview = usePreviewMotion();
  const stage = useRef<HTMLDivElement>(null);
  const zoomImage = useRef<HTMLImageElement>(null);
  const zoomAnchor = useRef<{ before: DOMRect; x: number; y: number }>();
  const zoomMotion = useRef<Animation>();
  const [actualSize, setActualSize] = useState(false);
  const imageDescription = project.imageAlt ?? `${project.name} project interface`;

  function changeZoom(nextSize: boolean) {
    if (actualSize === nextSize) return;
    const viewport = stage.current;
    const image = zoomImage.current;
    if (!viewport || !image) return;
    zoomMotion.current?.cancel();
    const before = image.getBoundingClientRect();
    const bounds = viewport.getBoundingClientRect();
    if (before.width && before.height) {
      zoomAnchor.current = {
        before,
        x: (bounds.left + viewport.clientWidth / 2 - before.left) / before.width,
        y: (bounds.top + viewport.clientHeight / 2 - before.top) / before.height,
      };
    }
    setActualSize(nextSize);
  }

  useLayoutEffect(() => {
    const viewport = stage.current;
    const image = zoomImage.current;
    const anchor = zoomAnchor.current;
    zoomAnchor.current = undefined;
    if (!viewport || !image || !anchor) return;
    const bounds = viewport.getBoundingClientRect();
    const initial = image.getBoundingClientRect();
    viewport.scrollLeft += initial.left - bounds.left + initial.width * anchor.x - viewport.clientWidth / 2;
    viewport.scrollTop += initial.top - bounds.top + initial.height * anchor.y - viewport.clientHeight / 2;
    const after = image.getBoundingClientRect();
    if (!after.width || !after.height) return;

    zoomMotion.current = image.animate([
      {
        transformOrigin: "top left",
        transform: `translate(${anchor.before.left - after.left}px, ${anchor.before.top - after.top}px) scale(${anchor.before.width / after.width}, ${anchor.before.height / after.height})`,
      },
      { transformOrigin: "top left", transform: "none" },
    ], { duration: 140, easing: "ease-out" });
  }, [actualSize]);

  return (
    <>
      <button type="button" className="project-image" aria-haspopup="dialog"
        aria-label={`Enlarge ${project.name} screenshot`} onClick={(event) => preview.open(event.currentTarget)}>
        <img src={project.image} alt={imageDescription} />
        <span className="project-image-caption" aria-hidden="true">Screenshot <Maximize2 size={14} /></span>
      </button>
      <dialog ref={preview.dialog} className="project-preview" aria-labelledby="project-preview-title"
        onCancel={(event) => { event.preventDefault(); preview.close(); }}
        onClose={() => {
          zoomMotion.current?.cancel();
          setActualSize(false);
          stage.current?.scrollTo(0, 0);
          preview.restoreFocus();
        }}
        onClick={(event) => { if (event.target === event.currentTarget) preview.close(); }}>
        <header className="project-preview-bar">
          <button type="button" aria-label="Close screenshot" title="Close screenshot" onClick={preview.close}>
            <X size={16} aria-hidden="true" />
          </button>
          <div className="preview-title">
            <ImageIcon size={14} aria-hidden="true" /><h2 id="project-preview-title">{project.name}</h2>
          </div>
          <div className="preview-zoom" role="group" aria-label="Screenshot scale">
            <button type="button" aria-label="Fit to window" aria-pressed={!actualSize} onClick={() => changeZoom(false)}>Fit</button>
            <button type="button" aria-label="Actual size" aria-pressed={actualSize} onClick={() => changeZoom(true)}>100%</button>
          </div>
        </header>
        <div ref={stage} className="project-preview-image" data-actual-size={actualSize || undefined} role="region" aria-label="Screenshot" tabIndex={0}>
          <img ref={zoomImage} src={project.image} alt={imageDescription} />
        </div>
      </dialog>
    </>
  );
}

const skillFocus = [
  { name: "Backend", score: 93, group: "Backend", examples: "Django, Spring Boot, PostgreSQL" },
  { name: "ML / Data", score: 88, group: "AI / ML", examples: "PyTorch, FAISS, Scikit-learn" },
  { name: "DevOps", score: 80, group: "Tools & Cloud", examples: "Kubernetes, Helm, GitHub Actions" },
  { name: "Frontend", score: 70, group: "Frontend", examples: "React, TypeScript" },
];

function skillCategoryName(category: string) {
  return skillFocus.find((point) => point.group === category)?.name ?? category;
}

function Skills({ onResize, onSelect }: { onResize: PaneActions["onResize"]; onSelect: () => void }) {
  const [active, setActive] = useState("");
  const groups = active ? skills.filter(({ category }) => category === active) : skills;
  const title = active ? skillCategoryName(active) : "All skills";
  const AreaHeading = active ? "h3" : "h4";

  function selectCategory(category: string) {
    setActive(category);
    onSelect();
  }

  return (
    <div className="skills-view">
      <aside className="skills-focus">
        <div className="skills-controls">
          <figure className="skills-summary" aria-label="Relative technical focus">
            <figcaption>Technical focus</figcaption>
            <div className="radar-wrap">
              <span className="radar-center-mark" aria-hidden="true">+</span>
              <Suspense fallback={null}>
                <SkillRadar data={skillFocus} selected={active} onSelect={selectCategory} />
              </Suspense>
            </div>
          </figure>
          <div className="skill-picker" role="group" aria-label="Skill categories">
            {["", ...skills.map(({ category }) => category)].map((category) => (
              <button key={category} type="button" aria-pressed={category === active} aria-controls="skill-output"
                onClick={() => selectCategory(category)}>
                {category ? skillCategoryName(category) : "All"}
              </button>
            ))}
          </div>
        </div>
      </aside>
      <PaneDivider onResize={onResize} minimum={245} label="Resize skill radar panel" />
      <section id="skill-output" className="skill-output" aria-labelledby="skill-output-title">
        <h2 id="skill-output-title" aria-live="polite">
          <span className="terminal-prompt" aria-hidden="true">&gt;</span>
          <span className="skill-output-title" key={title} style={{ "--type-steps": title.length } as CSSProperties}>{title}</span>
        </h2>
        {groups.map((group) => (
          <div className="skill-output-group" key={group.category}>
            {!active && <h3 className="skill-category-title">{skillCategoryName(group.category)}</h3>}
            {group.areas.map((area) => (
              <div className="skill-area" key={area.label ?? group.category}>
                {area.label && <AreaHeading className="skill-area-title">{area.label}</AreaHeading>}
                <p className="skill-tools">{area.tools.join(", ")}</p>
                {area.context && (
                  <p className="skill-context">
                    {area.context.map((part, index) => typeof part === "string"
                      ? <Fragment key={index}>{annotateTools(part, true)}</Fragment>
                      : <a key={part.href} href={part.href}>{part.text}</a>)}
                  </p>
                )}
              </div>
            ))}
          </div>
        ))}
      </section>
    </div>
  );
}

function CourseworkSection({ onSelect }: { onSelect: () => void }) {
  const levels = coursework;
  const [selected, setSelected] = useState<"undergraduate" | "graduate">("undergraduate");
  const courseList = useRef<HTMLDivElement>(null);
  const level = levels.find((item) => item.id === selected) ?? levels[0];
  useLayoutEffect(() => {
    const list = courseList.current;
    if (!list) return;
    const observer = new ResizeObserver(() => markScrollEdge(list));
    observer.observe(list);
    const index = list.querySelector(".course-index");
    if (index) observer.observe(index);
    return () => observer.disconnect();
  }, [level]);
  useEffect(() => {
    const list = courseList.current;
    if (list) return bindScrollEdgeFeedback(list);
  }, [level]);
  if (!level) return null;
  const categories = [...new Set(level.courses.map((course) => course.category))];

  return (
    <>
      {levels.length > 1 && (
        <div className="topnav coursework-levels" role="group" aria-label="Degree level">
          {levels.map((item) => (
            <button key={item.id} className="nav-link" type="button" aria-pressed={item.id === level.id}
              aria-controls="coursework-courses" onClick={() => {
                setSelected(item.id);
                courseList.current?.scrollTo(0, 0);
                onSelect();
              }}>{item.label}</button>
          ))}
        </div>
      )}
      <div id="coursework-courses" ref={courseList} className="coursework-section" tabIndex={0} aria-label="Course list"
        onScroll={(event) => markScrollEdge(event.currentTarget)}>
        <div className="course-index">
          <h3 className="view-title coursework-thread">{level.thread ?? level.label}</h3>
          {categories.length === 0 && <p className="coursework-empty">Coursework TBD</p>}
          {categories.map((category) => {
            const courses = level.courses.filter((course) => course.category === category)
              .sort((a, b) => a.code.localeCompare(b.code, "en", { numeric: true }));
            return (
              <section className="course-band" key={category}>
                <h4>{category}</h4>
                <dl className="course-list" style={{ "--course-rows": Math.ceil(courses.length / 2) } as CSSProperties}>
                  {courses.map((course) => <div key={course.code}><dt>{course.code}</dt><dd>{course.title}</dd></div>)}
                </dl>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}

function Resume() {
  const mobileWidth = "(max-width: 640px)";
  const [mobile, setMobile] = useState(() => window.matchMedia(mobileWidth).matches);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const query = window.matchMedia(mobileWidth);
    const update = () => {
      setLoading(true);
      setMobile(query.matches);
    };
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <div className="resume-view">
      <div className="resume-toolbar">
        <span>Updated {lastUpdated}</span>
        <div className="resume-actions">
          <a href={profile.resume} target="_blank" rel="noreferrer" aria-label="Open PDF" title="Open PDF"><FileText size={17} aria-hidden="true" /><span>Open PDF</span></a>
          <a href={profile.resume} download="Evan-Lee-Resume.pdf" aria-label="Download PDF" title="Download PDF"><Download size={17} aria-hidden="true" /><span>Download</span></a>
        </div>
      </div>
      <div className="resume-document">
        {mobile ? (
          <Suspense fallback={null}>
            <MobileResumePage src={profile.resume} onLoadingChange={setLoading} />
          </Suspense>
        ) : <iframe src={`${profile.resume}#page=1&toolbar=0&navpanes=0`} title="Evan Lee resume" onLoad={() => setLoading(false)} />}
        {loading && (
          <div className="resume-loading" role="status">
            <span className="terminal-prompt" aria-hidden="true">&gt;</span>
            <span>Loading resume.pdf</span>
            <span className="resume-loading-caret" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}
