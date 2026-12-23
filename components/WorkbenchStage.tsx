"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useTheme } from "next-themes";
import * as m from "motion/react-m";
import {
  SEIJAKU_EASE,
  SEIJAKU_SPRING_FAST,
  ScrollStageFrame,
} from "@/components/MotionPrimitives";
import { cn } from "@/lib/utils";

interface WorkbenchView {
  id: string;
  keycap: string;
  shortcut: string;
  label: string;
  src: string;
  lightSrc: string;
  alt: string;
  caption: string;
  bullets: readonly string[];
}

const VIEWS: readonly WorkbenchView[] = [
  {
    id: "board",
    keycap: "1",
    shortcut: "1",
    label: "Tasks",
    src: "/screenshots/board-view-desktop.webp",
    lightSrc: "/screenshots/board-view-desktop-light.webp",
    alt: "Kagelin desktop tasks board and day context rail",
    caption:
      "Tasks in List or Board view with a Day Context Rail, Soft Today Limit, Log a Win, Day Parts, and the Close the Day ritual.",
    bullets: ["Day Parts & Day Cut", "Log a Win", "Offline IndexedDB"],
  },
  {
    id: "habits",
    keycap: "2",
    shortcut: "2",
    label: "Habits",
    src: "/screenshots/habit-grid-desktop.webp",
    lightSrc: "/screenshots/habit-grid-desktop-light.webp",
    alt: "Kagelin habit contribution grid",
    caption:
      "Track habits at your real cadence with a calm grid you glance at, never a guilt scoreboard.",
    bullets: ["Frequency-aware streaks", "Rest seasons", "Loop .db import"],
  },
  {
    id: "calendar",
    keycap: "3",
    shortcut: "3",
    label: "Calendar",
    src: "/screenshots/calendar-monthly.webp",
    lightSrc: "/screenshots/calendar-monthly-light.webp",
    alt: "Kagelin monthly calendar view",
    caption:
      "A real calendar with bidirectional Google, Outlook, and CalDAV sync, proportional timelines, and daily capacity.",
    bullets: ["Proportional timeline", "Time-blocked tasks & habits", "Two-way CalDAV & .ics"],
  },
  {
    id: "focus",
    keycap: "5",
    shortcut: "5",
    label: "Focus",
    src: "/screenshots/timer-with-task.webp",
    lightSrc: "/screenshots/timer-with-task-light.webp",
    alt: "Kagelin focus timer paired with active task",
    caption:
      "A quiet Pomodoro timer anchored to server time with Picture-in-Picture and opt-in habit binding.",
    bullets: ["Server-clock resilient", "Task & habit focus", "One-tap closure"],
  },
  {
    id: "command",
    keycap: "K",
    shortcut: "k",
    label: "Command",
    src: "/screenshots/command-pallete-desktop.webp",
    lightSrc: "/screenshots/command-pallete-desktop-light.webp",
    alt: "Kagelin command palette overlay",
    caption:
      "Press Ctrl or Cmd+K to jump anywhere or capture tasks, events (>e), and habits (>h) with inline preview chips.",
    bullets: ["Multi-token NLP capture", "Event (>e) & habit (>h)", "Instant fuzzy search"],
  },
] as const;

const subscribeNoop = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

export function WorkbenchStage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [pressedIndex, setPressedIndex] = useState<number | null>(null);
  const isClient = useIsClient();
  const { resolvedTheme } = useTheme();
  const pressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stageLinkRef = useRef<HTMLAnchorElement>(null);
  const active = VIEWS[activeIndex];

  useEffect(() => {
    return () => {
      if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (document.querySelector(".pswp--open")) return;

      const key = e.key.toLowerCase();
      const idx = VIEWS.findIndex((view) => view.shortcut === key);
      if (idx !== -1) {
        e.preventDefault();
        setActiveIndex(idx);
        setPressedIndex(idx);
        if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
        pressTimerRef.current = setTimeout(() => {
          setPressedIndex(null);
        }, 140);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const isLightTheme = isClient && resolvedTheme === "light";

  return (
    <div className="-mx-2 w-[calc(100%+1rem)] sm:mx-0 sm:w-full">
      <ScrollStageFrame>
        <div className="rounded-xl border border-border-strong bg-card p-1.5 md:p-2.5">
          <div className="overflow-hidden rounded-lg border border-border bg-card">
        {/* Matte command bar */}
        <div className="flex items-center justify-between gap-2 border-b border-border bg-secondary px-2 py-1.5 sm:gap-3 sm:px-3.5 sm:py-2">
          <div
            role="tablist"
            aria-label="Kagelin workbench views"
            className="flex min-w-0 flex-1 flex-nowrap items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x lg:flex-initial"
          >
            {VIEWS.map((view, idx) => {
              const isSelected = idx === activeIndex;
              const isPressed = pressedIndex === idx;
              return (
                <button
                  key={view.id}
                  id={`workbench-tab-${view.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`workbench-panel-${view.id}`}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "relative inline-flex h-10 shrink-0 snap-start items-center gap-1.5 rounded-md border border-transparent px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:h-auto sm:min-h-8.5 sm:gap-2 sm:px-2.5 sm:text-[13px]",
                    isSelected
                      ? "text-foreground"
                      : "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  {isSelected && (
                    <m.span
                      layoutId="workbench-active-tab"
                      transition={SEIJAKU_SPRING_FAST}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-md border border-border-strong bg-card"
                    />
                  )}
                  <kbd
                    className={cn(
                      "relative z-10 hidden h-4 min-w-4 items-center justify-center rounded border px-1 font-mono text-[10px] leading-none tabular-nums transition-transform duration-[140ms] ease-[cubic-bezier(0.32,0.72,0,1)] sm:h-5 sm:min-w-5 sm:text-[11px] md:inline-flex",
                      isSelected
                        ? "border-border-strong bg-secondary text-foreground"
                        : "border-border bg-background text-muted-foreground",
                      isPressed && "scale-[0.93]",
                    )}
                  >
                    {view.keycap}
                  </kbd>
                  <span className="relative z-10">{view.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden shrink-0 items-center gap-2 font-mono text-[11px] text-muted-foreground lg:flex">
            <span>Press 1–3, 5, K</span>
            <span aria-hidden="true">·</span>
            <span>Click shot to zoom</span>
          </div>
        </div>

        {/* Matte Stage: taller aspect on mobile for legibility, 16:9 on sm+ */}
        <div
          id={`workbench-panel-${active.id}`}
          role="tabpanel"
          aria-labelledby={`workbench-tab-${active.id}`}
          className="relative aspect-[16/11] w-full bg-background sm:aspect-video"
        >
          {VIEWS.map((view, idx) => {
            const isCurrent = idx === activeIndex;
            const pswpSrc = isLightTheme ? view.lightSrc : view.src;
            const pairedImages = (
              <>
                <Image
                  src={view.lightSrc}
                  alt={view.alt}
                  width={1920}
                  height={1080}
                  sizes="(min-width: 1152px) 1088px, 100vw"
                  priority={idx === 0}
                  loading="eager"
                  data-theme-img="light"
                  className="block h-full w-full object-cover object-top dark:hidden"
                />
                <Image
                  src={view.src}
                  alt={view.alt}
                  width={1920}
                  height={1080}
                  sizes="(min-width: 1152px) 1088px, 100vw"
                  priority={idx === 0}
                  loading="eager"
                  data-theme-img="dark"
                  className="hidden h-full w-full object-cover object-top dark:block"
                />
              </>
            );

            if (!isCurrent) {
              return (
                <div key={view.id} className="hidden" aria-hidden="true">
                  {pairedImages}
                </div>
              );
            }

            return (
              <m.a
                ref={stageLinkRef}
                key={view.id}
                href={pswpSrc}
                data-pswp-width={1920}
                data-pswp-height={1080}
                data-pswp-light-src={view.lightSrc}
                data-pswp-dark-src={view.src}
                aria-label={`Zoom screenshot: ${view.alt}`}
                initial={{ opacity: 0.88 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.08, ease: SEIJAKU_EASE }}
                className="group relative block h-full w-full cursor-zoom-in focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
              >
                {pairedImages}
                <span className="pointer-events-none absolute right-3 bottom-3 hidden items-center gap-1.5 rounded-md border border-border-strong bg-popover px-2.5 py-1 font-mono text-[11px] text-popover-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 md:inline-flex">
                  <ZoomIcon />
                  <span>Zoom 1080p</span>
                </span>
              </m.a>
            );
          })}
        </div>
          </div>
        </div>
      </ScrollStageFrame>

      {/* Sharp 1-line architectural caption + feature bullet bar */}
      <m.div
        key={active.id}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15, ease: SEIJAKU_EASE }}
        className="mt-4 flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between"
      >
        <div className="flex flex-col gap-1.5 md:flex-row md:items-baseline md:gap-3">
          <div className="flex items-center justify-between gap-3 md:block">
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(VIEWS.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => stageLinkRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-2 py-1 font-mono text-[11px] text-foreground transition-colors duration-150 hover:bg-accent focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none md:hidden"
            >
              <ZoomIcon />
              <span>Zoom</span>
            </button>
          </div>
          <p className="text-sm text-foreground">{active.caption}</p>
        </div>

        <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-muted-foreground">
          {active.bullets.map((bullet, idx) => (
            <li key={bullet} className="flex items-center gap-x-3 whitespace-nowrap">
              {idx > 0 && (
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
              )}
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      </m.div>
    </div>
  );
}

function ZoomIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 3h6v6" />
      <path d="M9 21H3v-6" />
      <path d="M21 3l-7 7" />
      <path d="M3 21l7-7" />
    </svg>
  );
}
