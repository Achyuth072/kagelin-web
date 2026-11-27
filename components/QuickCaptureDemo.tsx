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
  const titleInputRef = useRef<HTMLInputElement>(null);
  const stepInputRef = useRef<HTMLInputElement>(null);
  const notesTextareaRef = useRef<HTMLTextAreaElement>(null);

  const inputId = useId();
  const notesId = useId();
  const stepInputId = useId();

  useEffect(() => {
    if (!openPicker && !openInline) return;

    function handlePointerDown(e: PointerEvent) {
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
        className="relative flex w-full max-w-full flex-col rounded-xl border border-border-strong bg-card text-card-foreground"
      >
        {/* Top bar + Title Input */}
        <div className="shrink-0 rounded-t-xl px-4 pt-4 pb-2">
          <div className="mb-0.5 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold tracking-wider uppercase text-brand-text sm:text-xs">
              TASK-NEW
            </span>
            <button
              type="button"
              onClick={handleResetComposer}
              className="rounded px-1 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-1 focus-visible:ring-brand focus-visible:outline-none"
            >
              Clear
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
            className="w-full border-b border-border bg-transparent pt-0.5 pb-2 text-xl font-semibold tracking-tight text-foreground outline-none placeholder:text-muted-foreground"
          />

          {doChipLabel && (
            <div className="mt-2 flex items-center">
              <span className="type-ui inline-flex items-center gap-1.5 rounded-md border border-border bg-muted px-2 py-1 text-foreground tabular-nums">
                <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-brand-text" />
                <span>{doChipLabel}</span>
                <button
                  type="button"
                  aria-label="Clear Do date"
                  onClick={handleClearTitleDoChip}
                  className="relative cursor-pointer rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-1 focus-visible:ring-brand focus-visible:outline-none"
                >
                  <XIcon />
                </button>
              </span>
            </div>
          )}
        </div>

        {/* Property Strip — 2-Row Balanced Grid (Ma spacing, zero border-t) */}
        <div className="flex shrink-0 items-start gap-2.5 px-4 py-2.5">
          <div className="flex w-5 shrink-0 items-center justify-center pt-1.5 text-muted-foreground">
            <SlidersIcon />
          </div>
          <div
            data-testid="property-strip"
            className="flex min-w-0 flex-1 flex-col gap-1.5"
          >
            {/* Row 1: Temporal & Reminders (Do Date, Due Date, Alerts) */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Do Date */}
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openPicker === "do"}
                  onClick={() => {
                    setOpenInline(null);
                    setOpenPicker((prev) => (prev === "do" ? null : "do"));
                  }}
                  className={cn(
                    "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none",
                    doState
                      ? "border-border-strong bg-secondary font-semibold text-foreground"
                      : "border-border bg-secondary text-foreground hover:bg-accent",
                  )}
                >
                  <CalendarClockIcon className="h-4 w-4 shrink-0" />
                  <span className="tabular-nums">
                    {doChipLabel ?? "Do: None"}
                  </span>
                </button>
                {openPicker === "do" && (
                  <TaskComposerDatePicker
                    title="Do Date"
                    value={doState}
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
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openPicker === "due"}
                  onClick={() => {
                    setOpenInline(null);
                    setOpenPicker((prev) => (prev === "due" ? null : "due"));
                  }}
                  className={cn(
                    "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none",
                    dueState
                      ? "border-border-strong bg-secondary font-semibold text-foreground"
                      : "border-border bg-secondary text-foreground hover:bg-accent",
                  )}
                >
                  <CalendarIcon className="h-4 w-4 shrink-0" />
                  <span className="tabular-nums">
                    {dueChipLabel ?? "Due: None"}
                  </span>
                </button>
                {openPicker === "due" && (
                  <TaskComposerDatePicker
                    title="Due Date"
                    value={dueState}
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
                onClick={() => {
                  setOpenPicker(null);
                  setOpenInline((prev) => (prev === "alerts" ? null : "alerts"));
                }}
                className={cn(
                  "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none",
                  isReminderCustomized
                    ? "border-border-strong bg-secondary font-semibold text-foreground"
                    : "border-border bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {isReminderMuted ? (
                  <BellOffIcon className="h-4 w-4 shrink-0" />
                ) : (
                  <BellIcon className="h-4 w-4 shrink-0" />
                )}
                <span>Alerts: {alertsSummary}</span>
                <ChevronDownIcon
                  className={cn(
                    "h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]",
                    openInline === "alerts" && "rotate-180",
                  )}
                />
              </button>
            </div>

            {/* Row 2: Categorical & Cadence (Priority, Recurrence) */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-expanded={openInline === "priority"}
                aria-label={`Priority P${priority}`}
                onClick={() => {
                  setOpenPicker(null);
                  setOpenInline((prev) =>
                    prev === "priority" ? null : "priority",
                  );
                }}
                className={cn(
                  "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none",
                  priority !== 4
                    ? "border-border-strong bg-secondary font-semibold text-foreground"
                    : "border-border bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <PriorityGlyph level={priority} />
                <span>Priority: P{priority}</span>
                <ChevronDownIcon
                  className={cn(
                    "h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]",
                    openInline === "priority" && "rotate-180",
                  )}
                />
              </button>

              <button
                type="button"
                aria-expanded={openInline === "recurrence"}
                aria-label={`Recurrence: ${recurrenceSummary}`}
                onClick={() => {
                  setOpenPicker(null);
                  setOpenInline((prev) =>
                    prev === "recurrence" ? null : "recurrence",
                  );
                }}
                className={cn(
                  "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none",
                  recurrence !== "Does not repeat"
                    ? "border-border-strong bg-secondary font-semibold text-foreground"
                    : "border-border bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <RepeatIcon className="h-4 w-4 shrink-0" />
                <span>Recurrence: {recurrenceSummary}</span>
                <ChevronDownIcon
                  className={cn(
                    "h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]",
                    openInline === "recurrence" && "rotate-180",
                  )}
                />
              </button>
            </div>

            {/* In-Place Inline Expansion Inside Brand Seam */}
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
                          "flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-150 sm:h-8 sm:w-8",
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

            <InlineBrandReveal open={openInline === "priority"}>
              <div
                role="radiogroup"
                aria-label="Task priority"
                className="inline-flex w-fit items-center gap-0.5 rounded-md border border-border bg-muted p-0.5 py-0.5"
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
                        "inline-flex h-6 items-center gap-1.5 rounded-sm px-2.5 font-mono text-xs font-medium transition-colors duration-150",
                        selected
                          ? "border border-border-strong bg-card font-semibold text-foreground"
                          : "border border-transparent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <PriorityGlyph level={p} />
                      <span>P{p}</span>
                    </button>
                  );
                })}
              </div>
            </InlineBrandReveal>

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
                        "flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150",
                        selected
                          ? "border-border-strong bg-secondary font-semibold text-foreground"
                          : "border-border bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground",
                      )}
                    >
                      <span>{option}</span>
                      {selected && <CheckIcon className="h-3 w-3 text-brand" />}
                    </button>
                  );
                })}
              </div>
            </InlineBrandReveal>
          </div>
        </div>

        {/* Main Body: Interactive Steps & Notes */}
        <div className="min-h-0 flex-1 space-y-1 px-4 py-2">
          {/* Row 1: Steps Checklist */}
          <div className="rounded-md px-2 py-2.5 transition-colors hover:bg-accent/50">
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
              className="flex w-full cursor-pointer items-center gap-3 rounded text-left text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-1 focus-visible:ring-brand focus-visible:outline-none"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                <ListTodoIcon />
              </span>
              <span className="tabular-nums">
                Steps ({stepsDoneCount}/{steps.length})
              </span>
            </button>

            <div
              aria-hidden={!stepsOpen}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]",
                stepsOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "pointer-events-none grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <div className="my-1 ml-2 space-y-1.5 rounded-r-md border-l-2 border-brand/40 pt-1 pl-3 pb-1">
                  {steps.map((step) => (
                    <div
                      key={step.id}
                      className="flex items-center justify-between gap-2 rounded px-1.5 py-1 hover:bg-secondary"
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
                        className="rounded p-0.5 text-muted-foreground hover:text-foreground"
                      >
                        <XIcon />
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

          {/* Logical Ma spacer */}
          <div className="h-1" />

          {/* Row 2: Notes Row (TaskNotesRow parity) */}
          <div
            className="flex cursor-text items-start gap-3 rounded-md px-2 py-2.5 transition-colors hover:bg-accent/50"
            onClick={() => {
              if (!notesEditing) {
                setNotesEditing(true);
              }
            }}
          >
            <div className="flex w-5 shrink-0 items-center justify-center pt-[3px] text-muted-foreground">
              <FileTextIcon />
            </div>
            <div className="min-w-0 flex-1 text-sm">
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
                  className="w-full whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground"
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
                  "field-sizing-content min-h-6 max-h-32 w-full resize-none border-0 bg-transparent p-0 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/60",
                  showNotesPreview && "hidden",
                )}
              />
            </div>
          </div>
        </div>

        {/* Anchored Footer — Project Selector on Left, Action CTAs on Right */}
        <div className="flex w-full shrink-0 items-center justify-between gap-3 rounded-b-xl border-t border-border/80 bg-card p-4">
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
              className="inline-flex h-10 min-w-[168px] shrink-0 cursor-pointer items-center justify-between gap-2 rounded-lg border border-border bg-secondary px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
            >
              <span className="flex items-center gap-2">
                {activeProject.id === "inbox" ? (
                  <InboxIcon />
                ) : (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-2.5 w-2.5 rounded-full",
                      activeProject.dotClass,
                    )}
                  />
                )}
                <span>{activeProject.name}</span>
              </span>
              <ChevronDownIcon
                className={cn(
                  "h-3.5 w-3.5 text-muted-foreground transition-transform duration-150",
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
                      "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                      project.id === projectId
                        ? "bg-secondary text-foreground"
                        : "text-foreground hover:bg-accent",
                    )}
                  >
                    {project.id === "inbox" ? (
                      <InboxIcon />
                    ) : (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-2.5 w-2.5 shrink-0 rounded-full",
                          project.dotClass,
                        )}
                      />
                    )}
                    <span>{project.name}</span>
                  </button>
                ))}
              </m.div>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
              Shift+↵ add another
            </span>
            <button
              type="submit"
              disabled={!value.trim()}
              aria-label="Create task"
              title="Create task"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand p-0 text-brand-foreground transition-opacity duration-150 hover:opacity-95 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none disabled:opacity-40"
            >
              <SendIcon />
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
      <div className="mt-3 flex flex-wrap items-center gap-1.5 px-1">
        <span className="mr-1 font-mono text-[11px] text-muted-foreground">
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
                "rounded-md border px-2 py-1 font-mono text-[11px] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none",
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

      {/* Keycap reference strip */}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 px-1">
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
  const shouldReduceMotion = useReducedMotion();
  return (
    <m.div
      layout={!shouldReduceMotion}
      transition={{ duration: 0.2, ease: SEIJAKU_EASE }}
      aria-hidden={!open}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]",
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
    </m.div>
  );
}

function MatteCheckboxBox({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors duration-150",
        checked
          ? "border-brand bg-brand text-brand-foreground"
          : "border-border-strong bg-background text-transparent",
      )}
    >
      <CheckIcon className="h-3 w-3" />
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
      className={className}
    >
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M16 2v4" />
      <path d="M8 2v4" />
      <path d="M3 10h18" />
    </svg>
  );
}

function CalendarClockIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5" />
      <path d="M16 2v4" />
      <path d="M8 2v4" />
      <path d="M3 10h5" />
      <path d="M17.5 17.5 16 16.3V14" />
      <circle cx="16" cy="16" r="6" />
    </svg>
  );
}

function BellIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function BellOffIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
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
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m17 2 4 4-4 4" />
      <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
      <path d="m7 22-4-4 4-4" />
      <path d="M21 13v1a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

function SlidersIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="21" x2="14" y1="4" y2="4" />
      <line x1="10" x2="3" y1="4" y2="4" />
      <line x1="21" x2="12" y1="12" y2="12" />
      <line x1="8" x2="3" y1="12" y2="12" />
      <line x1="21" x2="16" y1="20" y2="20" />
      <line x1="12" x2="3" y1="20" y2="20" />
      <line x1="14" x2="14" y1="2" y2="6" />
      <line x1="8" x2="8" y1="10" y2="14" />
      <line x1="16" x2="16" y1="18" y2="22" />
    </svg>
  );
}

function ListTodoIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="6" height="6" rx="1" />
      <path d="m3 17 2 2 4-4" />
      <path d="M13 6h8" />
      <path d="M13 12h8" />
      <path d="M13 18h8" />
    </svg>
  );
}

function FileTextIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  );
}

function InboxIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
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
      className={className}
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
      className={className}
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function XIcon() {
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
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}
