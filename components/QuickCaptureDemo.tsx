"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { SEIJAKU_EASE } from "@/components/MotionPrimitives";
import {
  TaskComposerDatePicker,
  type ScheduleDraft,
} from "@/components/TaskComposerDatePicker";
import {
  REMINDER_ALL_DAYS,
  REMINDER_DAY_CHIPS,
  REMINDER_MUTED,
  formatReminderDays,
  formatScheduleChip,
  formatScheduleLabel,
  parseQuickCaptureSchedule,
} from "@/lib/quick-capture";
import { cn } from "@/lib/utils";

const PRESETS = [
  "Submit report tomorrow at 3pm",
  "Review budget Friday 9am",
  "Call parents Sunday evening",
] as const;

const KEYCAPS = [
  { keys: ["Shift", "↵"], label: "Add another" },
  { keys: ["Ctrl", "K"], label: "Command palette" },
  { keys: ["j", "k"], label: "Navigate rows" },
] as const;

const RECURRENCE_OPTIONS = [
  "Does not repeat",
  "Daily",
  "Weekly",
  "Monthly",
  "Yearly",
] as const;

const PROJECTS = [
  { id: "inbox", name: "Inbox", dotClass: "bg-muted-foreground/50" },
  { id: "work", name: "Work", dotClass: "bg-brand" },
  { id: "personal", name: "Personal", dotClass: "bg-[#5A7D6C]" },
  { id: "kagelin", name: "Meet Kagelin", dotClass: "bg-[#B07D42]" },
] as const;

type RecurrenceOption = (typeof RECURRENCE_OPTIONS)[number];
type PriorityLevel = 1 | 2 | 3 | 4;
type ProjectId = (typeof PROJECTS)[number]["id"];
type OpenFloatingPicker = "do" | "due" | "project" | null;
type OpenInlinePanel = "alerts" | "priority" | "recurrence" | null;

interface StepItem {
  id: string;
  text: string;
  done: boolean;
}

interface DoState extends ScheduleDraft {
  source: "nlp" | "manual";
  labelOverride?: string;
}

interface DemoTask {
  id: string;
  title: string;
  completed: boolean;
  doLabel: string | null;
  dueLabel: string | null;
  priority: PriorityLevel;
  project: (typeof PROJECTS)[number];
  stepsDone: number;
  stepsTotal: number;
  notes: string;
}

function parseLinkTokens(text: string): ReactNode[] {
  const pattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s]+)/g;
  const elements: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      elements.push(text.slice(lastIndex, match.index));
    }

    const isMarkdown = Boolean(match[1] && match[2]);
    let url = isMarkdown ? match[2] : match[3];
    let label = isMarkdown ? match[1] : "";
    let trailingPunct = "";

    if (!isMarkdown) {
      const punctMatch = url.match(/[.,;:!?]+$/);
      if (punctMatch) {
        trailingPunct = punctMatch[0];
        url = url.slice(0, -trailingPunct.length);
      }
      label = url;
    }

    elements.push(
      <a
        key={match.index}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-brand underline hover:text-brand/80"
        onClick={(e) => e.stopPropagation()}
      >
        {label}
      </a>,
    );

    if (trailingPunct) {
      elements.push(trailingPunct);
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    elements.push(text.slice(lastIndex));
  }

  return elements;
}

export function PriorityGlyph({
  level,
  className,
}: {
  level?: number | null;
  className?: string;
}) {
  if (level == null || level >= 4 || level < 1) return null;

  return (
    <span
      role="img"
      className={cn(
        "inline-flex h-3.5 w-3.5 shrink-0 items-end justify-center gap-[1.5px] pb-0.5",
        className,
      )}
      title={`Priority P${level}`}
      aria-label={`Priority P${level}`}
    >
      <span
        className={cn(
          "h-1.5 w-[2.5px] rounded-[0.5px] bg-foreground transition-opacity duration-150",
          level <= 3 ? "opacity-100" : "opacity-20",
        )}
      />
      <span
        className={cn(
          "h-2 w-[2.5px] rounded-[0.5px] bg-foreground transition-opacity duration-150",
          level <= 2 ? "opacity-100" : "opacity-20",
        )}
      />
      <span
        className={cn(
          "h-2.5 w-[2.5px] rounded-[0.5px] bg-foreground transition-opacity duration-150",
          level === 1 ? "opacity-100" : "opacity-20",
        )}
      />
    </span>
  );
}

export function QuickCaptureDemo() {
  const shouldReduceMotion = useReducedMotion();
  const [value, setValue] = useState<string>("");
  const [doState, setDoState] = useState<DoState | null>(null);
  const [dueState, setDueState] = useState<ScheduleDraft | null>(null);
  const [reminderDays, setReminderDays] = useState<number>(REMINDER_ALL_DAYS);
  const [priority, setPriority] = useState<PriorityLevel>(4);
  const [recurrence, setRecurrence] =
    useState<RecurrenceOption>("Does not repeat");
  const [stepsOpen, setStepsOpen] = useState(false);
  const [steps, setSteps] = useState<StepItem[]>([]);
  const [newStep, setNewStep] = useState("");
  const [notes, setNotes] = useState("");
  const [notesEditing, setNotesEditing] = useState(false);
  const [projectId, setProjectId] = useState<ProjectId>("inbox");
  const [dismissedFor, setDismissedFor] = useState<string | null>(null);
  const [openPicker, setOpenPicker] = useState<OpenFloatingPicker>(null);
  const [openInline, setOpenInline] = useState<OpenInlinePanel>(null);
  const [createdTasks, setCreatedTasks] = useState<DemoTask[]>([]);

  const composerRef = useRef<HTMLFormElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const stepInputRef = useRef<HTMLInputElement>(null);
  const notesTextareaRef = useRef<HTMLTextAreaElement>(null);
  const doTriggerRef = useRef<HTMLDivElement>(null);
  const dueTriggerRef = useRef<HTMLDivElement>(null);

  const inputId = useId();
  const notesId = useId();
  const stepInputId = useId();

  // Forward wheel gestures on pinned header and footer directly into the scrollable body,
  // preventing outer page scroll chaining without blocking native 120fps compositor scrolling inside the body.
  useEffect(() => {
    const header = headerRef.current;
    const footer = footerRef.current;

    function forwardWheel(e: WheelEvent) {
      const body = bodyScrollRef.current;
      if (!body) return;

      e.preventDefault();
      e.stopPropagation();
      body.scrollTop += e.deltaY;
    }

    header?.addEventListener("wheel", forwardWheel, { passive: false });
    footer?.addEventListener("wheel", forwardWheel, { passive: false });

    return () => {
      header?.removeEventListener("wheel", forwardWheel);
      footer?.removeEventListener("wheel", forwardWheel);
    };
  }, []);

  useEffect(() => {
    if (!openPicker && !openInline) return;

    function handlePointerDown(e: PointerEvent) {
      const target = e.target as Element | null;
      if (target?.closest("[data-composer-popover]")) {
        return;
      }
      if (
        openPicker &&
        composerRef.current &&
        !composerRef.current.contains(e.target as Node)
      ) {
        setOpenPicker(null);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        if (openPicker) {
          setOpenPicker(null);
        } else if (openInline) {
          setOpenInline(null);
        }
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openPicker, openInline]);

  useEffect(() => {
    if (notesEditing) {
      notesTextareaRef.current?.focus();
    }
  }, [notesEditing]);

  const parsedNlp = parseQuickCaptureSchedule(value);
  const doChipLabel = doState
    ? (doState.labelOverride ??
      formatScheduleChip("Do", doState.date, doState.hasTime))
    : null;
  const dueChipLabel = dueState
    ? formatScheduleChip("Due", dueState.date, dueState.hasTime)
    : null;

  const stepsDoneCount = steps.filter((s) => s.done).length;
  const activeProject =
    PROJECTS.find((p) => p.id === projectId) ?? PROJECTS[0];

  const isReminderCustomized = reminderDays !== REMINDER_ALL_DAYS;
  const isReminderMuted = reminderDays === REMINDER_MUTED;
  const alertsSummary = formatReminderDays(reminderDays);
  const recurrenceSummary =
    recurrence === "Does not repeat" ? "None" : recurrence;

  const showNotesPreview = notes.trim().length > 0 && !notesEditing;

  function syncTitleChange(nextRaw: string) {
    const next = nextRaw.replace(/[\r\n]+/g, " ");
    setValue(next);
    setDismissedFor(null);
    const parsed = parseQuickCaptureSchedule(next);
    if (parsed) {
      setDoState({
        date: parsed.date,
        hasTime: parsed.hasTime,
        source: "nlp",
        labelOverride: parsed.chipLabel,
      });
    } else if (doState?.source === "nlp") {
      setDoState(null);
    }
  }

  function handlePreset(preset: string) {
    setDismissedFor(null);
    syncTitleChange(preset);
    setOpenPicker(null);
  }

  function handleClearTitleDoChip() {
    setDoState(null);
    setDismissedFor(value);
  }

  function handleResetComposer() {
    setValue("");
    setDoState(null);
    setDueState(null);
    setReminderDays(REMINDER_ALL_DAYS);
    setPriority(4);
    setRecurrence("Does not repeat");
    setSteps([]);
    setNewStep("");
    setStepsOpen(false);
    setNotes("");
    setNotesEditing(false);
    setProjectId("inbox");
    setDismissedFor(null);
    setOpenPicker(null);
    setOpenInline(null);
    titleInputRef.current?.focus();
  }

  function handleAddStep() {
    const trimmed = newStep.trim();
    if (!trimmed) return;
    setSteps((prev) => [
      ...prev,
      { id: `${Date.now()}-${prev.length}`, text: trimmed, done: false },
    ]);
    setNewStep("");
    stepInputRef.current?.focus();
  }

  function toggleStep(id: string) {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === id ? { ...step, done: !step.done } : step,
      ),
    );
  }

  function removeStep(id: string) {
    setSteps((prev) => prev.filter((step) => step.id !== id));
  }

  function toggleReminderBit(bit: number) {
    const mask = 1 << bit;
    setReminderDays((prev) => (prev & mask ? prev & ~mask : prev | mask));
  }

  function commitTask(keepFocus: boolean) {
    const trimmed = value.trim();
    if (!trimmed) return;

    const shouldStripNlp =
      doState !== null && parsedNlp !== null && dismissedFor !== value;
    const finalTitle = shouldStripNlp ? parsedNlp.title : trimmed;

    const nextTask: DemoTask = {
      id: `${Date.now()}-${createdTasks.length}`,
      title: finalTitle,
      completed: false,
      doLabel: doState
        ? formatScheduleLabel(doState.date, doState.hasTime)
        : null,
      dueLabel: dueState
        ? formatScheduleLabel(dueState.date, dueState.hasTime)
        : null,
      priority,
      project: activeProject,
      stepsDone: stepsDoneCount,
      stepsTotal: steps.length,
      notes: notes.trim(),
    };

    setCreatedTasks((prev) => [nextTask, ...prev]);
    setValue("");
    setDoState(null);
    setDueState(null);
    setReminderDays(REMINDER_ALL_DAYS);
    setPriority(4);
    setRecurrence("Does not repeat");
    setSteps([]);
    setNewStep("");
    setStepsOpen(false);
    setNotes("");
    setNotesEditing(false);
    setDismissedFor(null);
    setOpenPicker(null);
    setOpenInline(null);

    if (keepFocus) {
      requestAnimationFrame(() => {
        titleInputRef.current?.focus();
      });
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    commitTask(false);
  }

  function handleTitleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      if (e.shiftKey) {
        commitTask(true);
        return;
      }
      if (e.metaKey || e.ctrlKey || !e.altKey) {
        commitTask(false);
      }
    }
  }

  function handleFormKeyDown(e: React.KeyboardEvent<HTMLFormElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      commitTask(false);
    } else if (e.key === "Escape") {
      if (openPicker) {
        e.stopPropagation();
        setOpenPicker(null);
      } else if (openInline) {
        e.stopPropagation();
        setOpenInline(null);
      }
    }
  }

  return (
    <div>
      {/* Faithful TaskView (panel layout) from Kagelin */}
      <form
        ref={composerRef}
        onSubmit={handleSubmit}
        onKeyDown={handleFormKeyDown}
        className="relative flex h-[390px] sm:h-[410px] w-full max-w-full flex-col rounded-xl border border-border-strong bg-card text-card-foreground shadow-sm overscroll-contain"
      >
        {/* Top bar + Title Input */}
        <div ref={headerRef} className="shrink-0 rounded-t-xl px-4 pt-4 pb-2">
          <div className="mb-0.5 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold tracking-wider uppercase text-brand sm:text-xs">
              TASK-NEW
            </span>
            <button
              type="button"
              onClick={handleResetComposer}
              aria-label="Clear task"
              title="Clear task"
              className="rounded-sm p-1 text-muted-foreground opacity-70 transition-colors hover:opacity-100 hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand cursor-pointer"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
          <label htmlFor={inputId} className="sr-only">
            Task content
          </label>
          <input
            ref={titleInputRef}
            id={inputId}
            type="text"
            value={value}
            onChange={(e) => syncTitleChange(e.target.value)}
            onKeyDown={handleTitleKeyDown}
            placeholder="What needs to be done?"
            aria-label="Task content"
            className="w-full border-b border-border bg-transparent pt-0.5 pb-2 text-xl font-semibold tracking-tight text-foreground outline-none placeholder:text-muted-foreground"
          />

          {doState?.source === "nlp" && doChipLabel && dismissedFor !== value && (
            <div className="mt-2 flex items-center">
              <span className="type-ui inline-flex items-center gap-1.5 rounded-md border border-border bg-muted px-2 py-1 text-foreground tabular-nums shadow-none">
                <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-brand-text" />
                <span>{doChipLabel}</span>
                <button
                  type="button"
                  aria-label="Ignore detected date"
                  onClick={handleClearTitleDoChip}
                  className="relative cursor-pointer rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand"
                >
                  <XIcon className="h-3 w-3" />
                </button>
              </span>
            </div>
          )}
        </div>

        {/* Scrollable Body: Property Strip (Meta Tags) + Steps & Notes */}
        <div
          ref={bodyScrollRef}
          className="flex-1 min-h-0 w-full overflow-y-auto overscroll-contain no-scrollbar touch-pan-y focus-visible:outline-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          style={{
            contain: "content",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {/* Property Strip — 2-Row Balanced Grid (Row 1: Dates, Row 2: Priority & Cadence) */}
          <div className="flex items-start gap-2.5 px-4 py-1.5 border-b border-border/30">
          <div className="flex w-5 shrink-0 items-center justify-center pt-1.5 text-muted-foreground">
            <SlidersIcon className="h-3.5 w-3.5" />
          </div>
          <div
            data-testid="property-strip"
            className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 py-0.5 px-0.5 sm:flex-col sm:items-stretch"
          >
            {/* Row 1: Dates & Notification Schedule (Do Date, Due Date, Alerts) */}
            <div className="contents sm:flex sm:flex-wrap sm:items-center sm:gap-2">
              {/* Do Date */}
              <div ref={doTriggerRef} className="relative inline-flex items-center">
                <button
                  type="button"
                  aria-expanded={openPicker === "do"}
                  aria-label={doState ? `Do Date: ${doChipLabel}` : "Set do date"}
                  title={doState ? `Do Date: ${doChipLabel}` : "Set do date"}
                  onClick={() => {
                    setOpenInline(null);
                    setOpenPicker((prev) => (prev === "do" ? null : "do"));
                  }}
                  className={cn(
                    "inline-flex h-8 sm:h-9 shrink-0 cursor-pointer items-center gap-1.5 border px-2.5 sm:px-3 text-xs sm:text-[13px] font-medium transition-colors shadow-none",
                    doState
                      ? "border-border bg-secondary font-semibold text-foreground rounded-l-md border-r-0 pr-2"
                      : "border-border bg-secondary text-foreground hover:bg-accent rounded-md",
                  )}
                >
                  <CalendarClockIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <span className="tabular-nums">
                    {doChipLabel ?? "Do: None"}
                  </span>
                </button>
                {doState && (
                  <button
                    type="button"
                    title="Clear do date"
                    aria-label="Clear do date"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDoState(null);
                      setDismissedFor(value);
                    }}
                    className="inline-flex h-8 sm:h-9 items-center justify-center rounded-r-md border border-l-0 border-border bg-secondary hover:bg-accent px-1.5 text-muted-foreground hover:text-foreground shrink-0 cursor-pointer transition-colors"
                  >
                    <XIcon className="h-3 w-3" />
                  </button>
                )}
                {openPicker === "do" && (
                  <TaskComposerDatePicker
                    title="Do Date"
                    value={doState}
                    anchorRef={doTriggerRef}
                    onSave={(next) => {
                      if (!next) {
                        setDoState(null);
                        setDismissedFor(value);
                      } else {
                        setDoState({
                          ...next,
                          source: "manual",
                        });
                      }
                    }}
                    onClose={() => setOpenPicker(null)}
                  />
                )}
              </div>

              {/* Due Date */}
              <div ref={dueTriggerRef} className="relative inline-flex items-center">
                <button
                  type="button"
                  aria-expanded={openPicker === "due"}
                  aria-label={dueState ? `Due Date: ${dueChipLabel}` : "Set due date"}
                  title={dueState ? `Due Date: ${dueChipLabel}` : "Set due date"}
                  onClick={() => {
                    setOpenInline(null);
                    setOpenPicker((prev) => (prev === "due" ? null : "due"));
                  }}
                  className={cn(
                    "inline-flex h-8 sm:h-9 shrink-0 cursor-pointer items-center gap-1.5 border px-2.5 sm:px-3 text-xs sm:text-[13px] font-medium transition-colors shadow-none",
                    dueState
                      ? "border-border bg-secondary font-semibold text-foreground rounded-l-md border-r-0 pr-2"
                      : "border-border bg-secondary text-foreground hover:bg-accent rounded-md",
                  )}
                >
                  <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <span className="tabular-nums">
                    {dueChipLabel ?? "Due: None"}
                  </span>
                </button>
                {dueState && (
                  <button
                    type="button"
                    title="Clear due date"
                    aria-label="Clear due date"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDueState(null);
                    }}
                    className="inline-flex h-8 sm:h-9 items-center justify-center rounded-r-md border border-l-0 border-border bg-secondary hover:bg-accent px-1.5 text-muted-foreground hover:text-foreground shrink-0 cursor-pointer transition-colors"
                  >
                    <XIcon className="h-3 w-3" />
                  </button>
                )}
                {openPicker === "due" && (
                  <TaskComposerDatePicker
                    title="Due Date"
                    value={dueState}
                    anchorRef={dueTriggerRef}
                    onSave={(next) => setDueState(next)}
                    onClose={() => setOpenPicker(null)}
                  />
                )}
              </div>

              {/* Alerts */}
              <button
                type="button"
                aria-expanded={openInline === "alerts"}
                aria-label={`Notification days: ${alertsSummary}`}
                title={`Notification days: ${alertsSummary}`}
                onClick={() => {
                  setOpenPicker(null);
                  setOpenInline((prev) => (prev === "alerts" ? null : "alerts"));
                }}
                className={cn(
                  "inline-flex h-8 sm:h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 sm:px-3 text-xs sm:text-[13px] font-medium transition-colors duration-150 ease-seijaku shadow-none",
                  isReminderCustomized
                    ? "bg-secondary/70 border-border/80 font-semibold text-foreground"
                    : "bg-secondary/40 hover:bg-secondary/60 border-border/50 text-muted-foreground hover:text-foreground",
                )}
              >
                {isReminderMuted ? (
                  <BellOffIcon className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <BellIcon className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>Alerts: {alertsSummary}</span>
                <ChevronDownIcon
                  className={cn(
                    "h-3 w-3 text-muted-foreground transition-transform duration-200 ease-seijaku",
                    openInline === "alerts" && "rotate-180",
                  )}
                />
              </button>

              {/* Alerts Inline Expansion */}
              <div className="basis-full w-full">
                <InlineBrandReveal open={openInline === "alerts"}>
                  <div
                    role="region"
                    aria-label="Allowed notification days"
                    className="space-y-2 py-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Allowed Notification Days
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {REMINDER_DAY_CHIPS.map(({ bit, label, ariaLabel }) => {
                        const active = (reminderDays & (1 << bit)) !== 0;
                        return (
                          <button
                            key={bit}
                            type="button"
                            onClick={() => toggleReminderBit(bit)}
                            aria-pressed={active}
                            aria-label={ariaLabel}
                            className={cn(
                              "flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-150 sm:h-8 sm:w-8 cursor-pointer",
                              active
                                ? "border-transparent bg-brand text-brand-foreground"
                                : "border-border bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground",
                            )}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[10px] leading-normal text-muted-foreground">
                      Push notifications only alert on selected days. Tasks remain
                      on schedule.
                    </p>
                  </div>
                </InlineBrandReveal>
              </div>
            </div>

            {/* Row 2: Priority & Cadence */}
            <div className="contents sm:flex sm:flex-wrap sm:items-center sm:gap-2">
              <button
                type="button"
                aria-expanded={openInline === "priority"}
                aria-label={`Priority P${priority}`}
                title={`Priority P${priority}`}
                onClick={() => {
                  setOpenPicker(null);
                  setOpenInline((prev) =>
                    prev === "priority" ? null : "priority",
                  );
                }}
                className={cn(
                  "inline-flex h-8 sm:h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 sm:px-3 text-xs sm:text-[13px] font-medium transition-colors duration-150 ease-seijaku shadow-none",
                  priority !== 4
                    ? "border-border bg-secondary font-semibold text-foreground"
                    : "border-border bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <PriorityGlyph level={priority} />
                <span>Priority: P{priority}</span>
                <ChevronDownIcon
                  className={cn(
                    "h-3 w-3 text-muted-foreground transition-transform duration-200 ease-seijaku",
                    openInline === "priority" && "rotate-180",
                  )}
                />
              </button>

              <button
                type="button"
                aria-expanded={openInline === "recurrence"}
                aria-label={`Recurrence: ${recurrenceSummary}`}
                title={`Recurrence: ${recurrenceSummary}`}
                onClick={() => {
                  setOpenPicker(null);
                  setOpenInline((prev) =>
                    prev === "recurrence" ? null : "recurrence",
                  );
                }}
                className={cn(
                  "inline-flex h-8 sm:h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 sm:px-3 text-xs sm:text-[13px] font-medium transition-colors duration-150 ease-seijaku shadow-none",
                  recurrence !== "Does not repeat"
                    ? "border-border bg-secondary font-semibold text-foreground"
                    : "border-border bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <RepeatIcon className="h-3.5 w-3.5 shrink-0" />
                <span>Recurrence: {recurrenceSummary}</span>
                <ChevronDownIcon
                  className={cn(
                    "h-3 w-3 text-muted-foreground transition-transform duration-200 ease-seijaku",
                    openInline === "recurrence" && "rotate-180",
                  )}
                />
              </button>

              {/* Priority Inline Expansion */}
              <div className="basis-full w-full">
                <InlineBrandReveal open={openInline === "priority"}>
                  <div
                    role="radiogroup"
                    aria-label="Task priority"
                    className="inline-flex h-7 items-center rounded-md border border-border bg-muted p-0.5 text-muted-foreground"
                  >
                    {([1, 2, 3, 4] as const).map((p) => {
                      const selected = priority === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          aria-label={`Priority P${p}`}
                          onClick={() => {
                            setPriority(p);
                            setOpenInline(null);
                          }}
                          className={cn(
                            "inline-flex h-6 items-center gap-1.5 rounded-sm px-2.5 font-mono text-xs font-medium transition-colors duration-150 ease-seijaku cursor-pointer",
                            selected
                              ? "bg-background text-foreground shadow-xs font-semibold"
                              : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          <PriorityGlyph level={p} />
                          <span>P{p}</span>
                        </button>
                      );
                    })}
                  </div>
                </InlineBrandReveal>
              </div>

              {/* Recurrence Inline Expansion */}
              <div className="basis-full w-full">
                <InlineBrandReveal open={openInline === "recurrence"}>
                  <div
                    role="radiogroup"
                    aria-label="Task recurrence"
                    className="flex flex-wrap gap-1.5 py-0.5"
                  >
                    {RECURRENCE_OPTIONS.map((option) => {
                      const selected = recurrence === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => {
                            setRecurrence(option);
                            if (option === "Does not repeat") {
                              setOpenInline(null);
                            }
                          }}
                          className={cn(
                            "flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150 ease-seijaku",
                            selected
                              ? "border-border bg-secondary font-semibold text-foreground"
                              : "border-border bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground",
                          )}
                        >
                          <span>{option}</span>
                          {selected && <CheckIcon className="h-3 w-3 text-brand shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </InlineBrandReveal>
              </div>
            </div>
          </div>
        </div>

          {/* Main Body: Steps Checklist & Notes */}
          <div className="w-full px-4 py-2 space-y-1">
          {/* Row 1: Steps Checklist */}
          <div className="flex items-start gap-3 px-2 py-2 rounded-md hover:bg-accent transition-colors duration-150 ease-seijaku">
            <div className="w-5 shrink-0 flex items-start justify-center pt-[3px] text-muted-foreground">
              <ListTodoIcon className="h-4 w-4" />
            </div>
            <div className="flex-1 text-xs space-y-2">
              <button
                type="button"
                aria-expanded={stepsOpen}
                aria-label={`Steps (${stepsDoneCount}/${steps.length})`}
                onClick={() => {
                  setStepsOpen((prev) => !prev);
                  if (!stepsOpen) {
                    requestAnimationFrame(() => stepInputRef.current?.focus());
                  }
                }}
                className="flex items-center justify-between w-full min-h-9 py-1.5 text-left cursor-pointer select-none"
              >
                <span className="text-muted-foreground font-medium text-xs">
                  Steps ({stepsDoneCount}/{steps.length})
                </span>
              </button>

              <div
                aria-hidden={!stepsOpen}
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-300 ease-seijaku",
                  stepsOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "pointer-events-none grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <div className="space-y-1.5 pt-1 my-1 pl-2.5 border-l-2 border-brand/40 rounded-r-md">
                    {steps.map((step) => (
                      <div
                        key={step.id}
                        className="group flex min-h-8 items-center justify-between gap-2 rounded px-1.5 py-1 hover:bg-secondary/40 transition-colors duration-150 ease-seijaku"
                      >
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={step.done}
                          onClick={() => toggleStep(step.id)}
                          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
                        >
                          <MatteCheckboxBox checked={step.done} />
                          <span
                            className={cn(
                              "truncate text-xs",
                              step.done
                                ? "text-muted-foreground line-through"
                                : "text-foreground",
                            )}
                          >
                            {step.text}
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove step ${step.text}`}
                          onClick={() => removeStep(step.id)}
                          className="rounded p-0.5 text-muted-foreground opacity-70 hover:opacity-100 hover:text-foreground cursor-pointer transition-opacity duration-150 ease-seijaku"
                        >
                          <XIcon className="h-3 w-3" />
                        </button>
                      </div>
                    ))}

                    <div className="pt-0.5">
                      <label htmlFor={stepInputId} className="sr-only">
                        Add a step
                      </label>
                      <input
                        ref={stepInputRef}
                        id={stepInputId}
                        type="text"
                        value={newStep}
                        onChange={(e) => setNewStep(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            e.stopPropagation();
                            handleAddStep();
                          } else if (e.key === "Escape") {
                            e.preventDefault();
                            setStepsOpen(false);
                            titleInputRef.current?.focus();
                          }
                        }}
                        placeholder="Add a step..."
                        className="h-7 w-full min-w-0 bg-transparent px-1.5 text-xs text-foreground outline-none placeholder:text-muted-foreground/70"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Logical Ma spacer */}
          <div className="h-1" />

          {/* Row 2: Notes Textarea */}
          <div
            className="flex items-start gap-3 px-2 py-2.5 rounded-md hover:bg-accent transition-colors duration-150 ease-seijaku cursor-text"
            onClick={() => {
              if (!notesEditing) {
                setNotesEditing(true);
              }
            }}
          >
            <div className="w-5 shrink-0 flex items-start justify-center pt-[3px] text-muted-foreground">
              <FileTextIcon className="h-4 w-4" />
            </div>
            <div className="flex-1 text-sm">
              {showNotesPreview && (
                <div
                  tabIndex={0}
                  role="button"
                  aria-label="Edit notes"
                  onClick={(e) => {
                    e.stopPropagation();
                    setNotesEditing(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setNotesEditing(true);
                    }
                  }}
                  className="w-full whitespace-pre-wrap break-words leading-relaxed text-foreground font-sans text-sm"
                >
                  {parseLinkTokens(notes)}
                </div>
              )}
              <label htmlFor={notesId} className="sr-only">
                Notes
              </label>
              <textarea
                ref={notesTextareaRef}
                id={notesId}
                rows={1}
                value={notes}
                onFocus={() => setNotesEditing(true)}
                onBlur={() => setNotesEditing(false)}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes"
                hidden={showNotesPreview}
                className={cn(
                  "field-sizing-content min-h-6 max-h-32 w-full resize-none border-0 bg-transparent p-0 leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/70 font-sans text-sm",
                  showNotesPreview && "hidden",
                )}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Anchored Footer — Project Selector on Left, Action CTAs on Right */}
        <div ref={footerRef} className="shrink-0 flex items-center justify-between gap-3 p-4 border-t border-border/80 w-full max-w-full bg-card rounded-b-xl">
          {/* Project Selector anchored in footer */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openPicker === "project"}
              aria-label={`Project: ${activeProject.name}`}
              onClick={() => {
                setOpenInline(null);
                setOpenPicker((prev) =>
                  prev === "project" ? null : "project",
                );
              }}
              className="flex items-center justify-between gap-2 bg-secondary hover:bg-accent border border-border rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors duration-150 ease-seijaku min-w-[140px] sm:min-w-[168px] max-w-[180px] h-9 shadow-none text-foreground shrink-0"
            >
              <div className="flex items-center gap-2">
                {activeProject.id === "inbox" ? (
                  <InboxIcon className="h-4 w-4 shrink-0" />
                ) : (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-2.5 w-2.5 rounded-full shrink-0",
                      activeProject.dotClass,
                    )}
                  />
                )}
                <span className="font-medium truncate">{activeProject.name}</span>
              </div>
              <ChevronDownIcon
                className={cn(
                  "h-3 w-3 text-muted-foreground transition-transform duration-200 ease-seijaku ml-1 shrink-0",
                  openPicker === "project" && "rotate-180",
                )}
              />
            </button>

            {openPicker === "project" && (
              <m.div
                role="listbox"
                aria-label="Select project"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.15, ease: SEIJAKU_EASE }}
                className="absolute bottom-full left-0 z-30 mb-1.5 min-w-[176px] rounded-lg border border-border-strong bg-popover p-1 text-popover-foreground shadow-sm"
              >
                {PROJECTS.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    role="option"
                    aria-selected={project.id === projectId}
                    onClick={() => {
                      setProjectId(project.id);
                      setOpenPicker(null);
                    }}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors duration-150 ease-seijaku cursor-pointer",
                      project.id === projectId
                        ? "bg-secondary text-foreground font-semibold"
                        : "text-foreground hover:bg-accent",
                    )}
                  >
                    {project.id === "inbox" ? (
                      <InboxIcon className="h-4 w-4 shrink-0" />
                    ) : (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-2.5 w-2.5 shrink-0 rounded-full",
                          project.dotClass,
                        )}
                      />
                    )}
                    <span className="font-medium">{project.name}</span>
                  </button>
                ))}
              </m.div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
              Shift+↵ add another
            </span>
            <button
              type="submit"
              disabled={!value.trim()}
              aria-label="Create task"
              title="Create task"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand p-0 text-brand-foreground shadow-sm shadow-brand/10 transition-colors duration-150 ease-seijaku hover:bg-brand/90 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none disabled:opacity-50 cursor-pointer"
            >
              <SendIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </form>

      {/* Live Created Task Preview */}
      {createdTasks.length > 0 && (
        <div className="mt-3 rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-3.5 py-2">
            <span className="font-mono text-[11px] text-muted-foreground">
              Captured ({createdTasks.length})
            </span>
            <button
              type="button"
              onClick={() => setCreatedTasks([])}
              className="font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              Clear demo tasks
            </button>
          </div>
          <ul className="divide-y divide-border" aria-live="polite">
            <AnimatePresence initial={false}>
              {createdTasks.map((task) => (
                <m.li
                  key={task.id}
                  layout={!shouldReduceMotion}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: SEIJAKU_EASE }}
                  className="flex items-start gap-3 px-3.5 py-2.5"
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.completed}
                    aria-label={`Mark ${task.title} complete`}
                    onClick={() =>
                      setCreatedTasks((prev) =>
                        prev.map((item) =>
                          item.id === task.id
                            ? { ...item, completed: !item.completed }
                            : item,
                        ),
                      )
                    }
                    className="mt-0.5 shrink-0 cursor-pointer"
                  >
                    <MatteCheckboxBox checked={task.completed} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "text-sm font-medium",
                        task.completed
                          ? "text-muted-foreground line-through"
                          : "text-foreground",
                      )}
                    >
                      {task.title}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                      {task.doLabel && (
                        <span className="rounded border border-border bg-secondary px-1.5 py-0.5 text-foreground">
                          Do: {task.doLabel}
                        </span>
                      )}
                      {task.dueLabel && (
                        <span className="rounded border border-border bg-secondary px-1.5 py-0.5 text-foreground">
                          Due: {task.dueLabel}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 rounded border border-border bg-secondary px-1.5 py-0.5 text-foreground">
                        <PriorityGlyph level={task.priority} />
                        <span>P{task.priority}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded border border-border bg-secondary px-1.5 py-0.5">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            task.project.dotClass,
                          )}
                        />
                        {task.project.name}
                      </span>
                      {task.stepsTotal > 0 && (
                        <span className="rounded border border-border bg-secondary px-1.5 py-0.5 tabular-nums">
                          {task.stepsDone}/{task.stepsTotal} steps
                        </span>
                      )}
                    </div>
                  </div>
                </m.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      )}

      {/* Preset examples */}
      <div className="mt-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible">
        <span className="mr-1 shrink-0 font-mono text-[11px] text-muted-foreground">
          Try:
        </span>
        {PRESETS.map((preset) => {
          const isActive = value === preset;
          return (
            <button
              key={preset}
              type="button"
              onClick={() => handlePreset(preset)}
              className={cn(
                "shrink-0 whitespace-nowrap rounded-md border px-2 py-1 font-mono text-[11px] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none",
                isActive
                  ? "border-border-strong bg-secondary text-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {preset}
            </button>
          );
        })}
      </div>

      {/* Keycap reference strip (desktop keyboard hint) */}
      <div className="mt-3 hidden flex-wrap items-center gap-x-5 gap-y-2 px-1 sm:flex">
        {KEYCAPS.map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground"
          >
            <span className="inline-flex items-center gap-1">
              {item.keys.map((k) => (
                <kbd
                  key={k}
                  className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-card px-1.5 font-mono text-[11px] leading-none text-foreground"
                >
                  {k}
                </kbd>
              ))}
            </span>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function InlineBrandReveal({
  open,
  children,
}: {
  open: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      aria-hidden={!open}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-seijaku",
        open
          ? "grid-rows-[1fr] opacity-100"
          : "pointer-events-none grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="overflow-hidden">
        <div className="my-1 ml-2 rounded-r-md border-l-2 border-brand/40 pl-3 pt-1 pb-1.5">
          {children}
        </div>
      </div>
    </div>
  );
}

function MatteCheckboxBox({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors duration-150",
        checked
          ? "border-foreground bg-foreground text-background"
          : "border-foreground/30 bg-background text-transparent",
      )}
    >
      <CheckIcon className="h-3 w-3 stroke-[3]" />
    </span>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-3.5 w-3.5", className)}
    >
      <path d="M8 2v3" />
      <path d="M16 2v3" />
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M3 9h18" />
    </svg>
  );
}

function CalendarClockIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-3.5 w-3.5", className)}
    >
      <path d="M16 14v2.2l1.6 1" />
      <path d="M16 2v3" />
      <path d="M21 7.338V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h2.338" />
      <path d="M3 9h5.859" />
      <path d="M8 2v3" />
      <circle cx="16" cy="16" r="6" />
    </svg>
  );
}

function BellIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-3.5 w-3.5", className)}
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function BellOffIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-3.5 w-3.5", className)}
    >
      <path d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5" />
      <path d="M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      <path d="m2 2 20 20" />
    </svg>
  );
}

function RepeatIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-3.5 w-3.5", className)}
    >
      <path d="m17 2 4 4-4 4" />
      <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
      <path d="m7 22-4-4 4-4" />
      <path d="M21 13v1a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

function SlidersIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-3.5 w-3.5", className)}
    >
      <path d="M10 5H3" />
      <path d="M12 19H3" />
      <path d="M14 3v4" />
      <path d="M16 17v4" />
      <path d="M21 12h-9" />
      <path d="M21 19h-5" />
      <path d="M21 5h-7" />
      <path d="M8 10v4" />
      <path d="M8 12H3" />
    </svg>
  );
}

function ListTodoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-4 w-4", className)}
    >
      <rect x="3" y="4" width="6" height="6" rx="1" />
      <path d="m3 17 2 2 4-4" />
      <path d="M13 5h8" />
      <path d="M13 12h8" />
      <path d="M13 19h8" />
    </svg>
  );
}

function FileTextIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-4 w-4", className)}
    >
      <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
      <path d="M14 2v5a1 1 0 0 0 1 1h5" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  );
}

function InboxIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-4 w-4", className)}
    >
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  );
}

function SendIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-5 w-5", className)}
    >
      <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
      <path d="m21.854 2.147-10.94 10.939" />
    </svg>
  );
}

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-3 w-3", className)}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-3 w-3", className)}
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-3.5 w-3.5", className)}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}
