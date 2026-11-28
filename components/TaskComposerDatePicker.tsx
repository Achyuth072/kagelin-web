"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import * as m from "motion/react-m";
import { SEIJAKU_EASE } from "@/components/MotionPrimitives";
import { formatTime12h } from "@/lib/quick-capture";
import { cn } from "@/lib/utils";

export interface ScheduleDraft {
  date: Date;
  hasTime: boolean;
}

interface TaskComposerDatePickerProps {
  title: string;
  value: ScheduleDraft | null;
  anchorRef?: RefObject<HTMLElement | null>;
  onSave: (next: ScheduleDraft | null) => void;
  onClose: () => void;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;
const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;
const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function buildCalendarGrid(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(new Date(year, month, d));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

const noopSubscribe = () => () => {};

export function TaskComposerDatePicker({
  title,
  value,
  anchorRef,
  onSave,
  onClose,
}: TaskComposerDatePickerProps) {
  const initialDate = value?.date ? new Date(value.date) : null;
  const [tab, setTab] = useState<"date" | "time">("date");
  const [draftDate, setDraftDate] = useState<Date | null>(initialDate);
  const [draftHasTime, setDraftHasTime] = useState<boolean>(
    value?.hasTime ?? false,
  );
  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const base = initialDate ?? new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback(() => {
    const anchor = anchorRef?.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const pad = 12;
    const width = Math.min(280, window.innerWidth - pad * 2);
    const height = dialogRef.current?.offsetHeight ?? 360;

    // On mobile (< 640px), horizontally center the popover so it never renders off-center;
    // on larger viewports, align to the trigger's left edge and clamp to the viewport.
    const left =
      window.innerWidth < 640
        ? Math.max(pad, (window.innerWidth - width) / 2)
        : Math.min(
            Math.max(pad, rect.left),
            Math.max(pad, window.innerWidth - width - pad),
          );

    const fitsBelow = rect.bottom + 6 + height <= window.innerHeight - pad;
    const rawTop = fitsBelow
      ? rect.bottom + 6
      : rect.top - height - 6;
    const top = Math.min(
      Math.max(pad, rawTop),
      Math.max(pad, window.innerHeight - height - pad),
    );

    setCoords({ top, left });
  }, [anchorRef]);

  useLayoutEffect(() => {
    if (!mounted) return;
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [mounted, updatePosition, tab]);

  const today = startOfDay(new Date());
  const grid = buildCalendarGrid(viewMonth.getFullYear(), viewMonth.getMonth());

  function selectDay(day: Date) {
    const next = new Date(day);
    if (draftDate) {
      next.setHours(draftDate.getHours(), draftDate.getMinutes(), 0, 0);
    } else {
      next.setHours(12, 0, 0, 0);
    }
    setDraftDate(next);
    setViewMonth(new Date(next.getFullYear(), next.getMonth(), 1));
  }

  function ensureTimeDate(): Date {
    if (draftDate) return new Date(draftDate);
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    return d;
  }

  function applyPreset(daysOffset: number, hour?: number) {
    const next = startOfDay(new Date());
    next.setDate(next.getDate() + daysOffset);
    if (hour !== undefined) {
      next.setHours(hour, 0, 0, 0);
      setDraftHasTime(true);
    } else if (draftDate && draftHasTime) {
      next.setHours(draftDate.getHours(), draftDate.getMinutes(), 0, 0);
    } else {
      next.setHours(12, 0, 0, 0);
      setDraftHasTime(false);
    }
    setDraftDate(next);
    setViewMonth(new Date(next.getFullYear(), next.getMonth(), 1));
  }

  function handleConfirm() {
    if (draftDate) {
      onSave({ date: draftDate, hasTime: draftHasTime });
    }
    onClose();
  }

  const activeTimeDate = draftDate ?? new Date(2026, 0, 1, 12, 0, 0);
  const hour24 = activeTimeDate.getHours();
  const minute = activeTimeDate.getMinutes();

  const tomorrowDate = new Date(today);
  tomorrowDate.setDate(today.getDate() + 1);
  const nextWeekDate = new Date(today);
  nextWeekDate.setDate(today.getDate() + 7);

  if (!mounted) return null;

  return createPortal(
    <m.div
      ref={dialogRef}
      role="dialog"
      aria-label={`${title} picker`}
      data-composer-popover="true"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.15, ease: SEIJAKU_EASE }}
      style={
        coords
          ? { position: "fixed", top: coords.top, left: coords.left }
          : { position: "fixed", visibility: "hidden" }
      }
      onClick={(e) => e.stopPropagation()}
      className="z-50 w-[280px] max-w-[calc(100vw-24px)] rounded-lg border border-border-strong bg-popover text-popover-foreground shadow-sm"
    >
      {/* Header + Date | Time segmented toggle */}
      <div className="border-b border-border px-2.5 pt-2.5 pb-2">
        <div className="mb-1.5 flex items-center justify-between px-0.5">
          <span className="text-[11px] font-semibold tracking-wide text-foreground">
            {title}
          </span>
          {draftDate && (
            <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
              {MONTH_SHORT[draftDate.getMonth()]} {draftDate.getDate()}
              {draftHasTime ? ` · ${formatTime12h(hour24, minute)}` : ""}
            </span>
          )}
        </div>
        <div
          role="tablist"
          aria-label="Date or time selection"
          className="grid grid-cols-2 gap-0.5 rounded-md border border-border bg-muted p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "date"}
            onClick={() => setTab("date")}
            className={cn(
              "inline-flex h-7 items-center justify-center gap-1.5 rounded-sm text-xs font-medium transition-colors duration-150",
              tab === "date"
                ? "bg-card text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <CalendarMiniIcon />
            <span>
              {draftDate
                ? `${MONTH_SHORT[draftDate.getMonth()]} ${draftDate.getDate()}`
                : "Date"}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "time"}
            onClick={() => {
              if (!draftDate) {
                const d = startOfDay(new Date());
                d.setHours(12, 0, 0, 0);
                setDraftDate(d);
              }
              setDraftHasTime(true);
              setTab("time");
            }}
            className={cn(
              "inline-flex h-7 items-center justify-center gap-1.5 rounded-sm text-xs font-medium transition-colors duration-150",
              tab === "time"
                ? "bg-card text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <ClockMiniIcon />
            <span>
              {draftHasTime && draftDate
                ? formatTime12h(hour24, minute)
                : "Time"}
            </span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-2.5">
        {tab === "date" ? (
          <div>
            <div className="rounded-lg border border-border bg-card p-1.5">
              <div className="mb-1.5 flex items-center justify-between px-0.5 pt-0.5">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() =>
                    setViewMonth(
                      new Date(
                        viewMonth.getFullYear(),
                        viewMonth.getMonth() - 1,
                        1,
                      ),
                    )
                  }
                  className="inline-flex h-6 w-6 items-center justify-center rounded border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-accent hover:text-foreground"
                >
                  <ChevronLeftMiniIcon />
                </button>
                <span className="text-xs font-medium text-foreground">
                  {MONTHS[viewMonth.getMonth()]} {viewMonth.getFullYear()}
                </span>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() =>
                    setViewMonth(
                      new Date(
                        viewMonth.getFullYear(),
                        viewMonth.getMonth() + 1,
                        1,
                      ),
                    )
                  }
                  className="inline-flex h-6 w-6 items-center justify-center rounded border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-accent hover:text-foreground"
                >
                  <ChevronRightMiniIcon />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-0.5 text-center">
                {WEEKDAYS.map((wd) => (
                  <span
                    key={wd}
                    className="py-0.5 font-mono text-[10px] text-muted-foreground"
                  >
                    {wd}
                  </span>
                ))}
                {grid.map((cell, idx) => {
                  if (!cell) {
                    return <span key={`empty-${idx}`} className="h-7 w-full" />;
                  }
                  const selected = draftDate ? isSameDay(cell, draftDate) : false;
                  const isToday = isSameDay(cell, today);
                  const isPast = cell < today;
                  return (
                    <button
                      key={cell.toISOString()}
                      type="button"
                      disabled={isPast}
                      onClick={() => selectDay(cell)}
                      aria-label={cell.toDateString()}
                      aria-pressed={selected}
                      className={cn(
                        "inline-flex h-7 w-full items-center justify-center rounded text-xs tabular-nums transition-colors duration-100 focus-visible:ring-1 focus-visible:ring-brand focus-visible:outline-none",
                        selected
                          ? "bg-brand font-semibold text-brand-foreground"
                          : isToday
                            ? "border border-border-strong bg-secondary font-medium text-foreground hover:bg-accent"
                            : isPast
                              ? "cursor-not-allowed text-muted-foreground/40"
                              : "text-foreground hover:bg-accent",
                      )}
                    >
                      {cell.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2x2 Date Presets */}
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <PresetButton
                label="Today"
                hint={WEEKDAY_SHORT[today.getDay()]}
                onClick={() => applyPreset(0)}
              />
              <PresetButton
                label="Tomorrow"
                hint={WEEKDAY_SHORT[tomorrowDate.getDay()]}
                onClick={() => applyPreset(1)}
              />
              <PresetButton
                label="Next Week"
                hint={WEEKDAY_SHORT[nextWeekDate.getDay()]}
                onClick={() => applyPreset(7)}
              />
              <PresetButton
                label="Evening"
                hint="6pm"
                onClick={() => applyPreset(0, 18)}
              />
            </div>
          </div>
        ) : (
          <div>
            <SegmentedTimeInput
              value={activeTimeDate}
              onChange={(nextDate) => {
                setDraftDate(nextDate);
                setDraftHasTime(true);
              }}
              onConfirm={handleConfirm}
            />

            {/* 2x2 Time Presets */}
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {[
                { label: "Morning", hint: "9am", hour: 9 },
                { label: "Afternoon", hint: "1pm", hour: 13 },
                { label: "Evening", hint: "6pm", hour: 18 },
                { label: "Night", hint: "9pm", hour: 21 },
              ].map((preset) => (
                <PresetButton
                  key={preset.label}
                  label={preset.label}
                  hint={preset.hint}
                  onClick={() => {
                    const next = ensureTimeDate();
                    next.setHours(preset.hour, 0, 0, 0);
                    setDraftDate(next);
                    setDraftHasTime(true);
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer: quiet ghost Clear + compact primary Done */}
      <div className="flex items-center justify-between gap-2 border-t border-border px-2.5 py-2">
        {draftDate ? (
          <button
            type="button"
            onClick={() => {
              onSave(null);
              onClose();
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-destructive"
          >
            <XMiniIcon />
            <span>Clear</span>
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={handleConfirm}
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-brand px-3.5 text-xs font-medium text-brand-foreground transition-opacity hover:opacity-95"
        >
          <CheckMiniIcon />
          <span>Done</span>
        </button>
      </div>
    </m.div>,
    document.body,
  );
}

function SegmentedTimeInput({
  value,
  onChange,
  onConfirm,
}: {
  value: Date;
  onChange: (next: Date) => void;
  onConfirm: () => void;
}) {
  const hours = value.getHours();
  const minutes = value.getMinutes();
  const h12 = hours % 12 || 12;
  const isPM = hours >= 12;

  const hoursInputRef = useRef<HTMLInputElement>(null);
  const minutesInputRef = useRef<HTMLInputElement>(null);
  const ampmButtonRef = useRef<HTMLButtonElement>(null);
  const invalidTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const [activeSegment, setActiveSegment] = useState<"h" | "m" | "p" | null>(
    null,
  );
  const [invalidSegment, setInvalidSegment] = useState<"h" | "m" | null>(null);
  const [typingBuffer, setTypingBuffer] = useState("");
  const [lastTypedAt, setLastTypedAt] = useState(0);

  useEffect(() => {
    return () => clearTimeout(invalidTimerRef.current);
  }, []);

  const triggerInvalid = useCallback((segment: "h" | "m") => {
    setInvalidSegment(segment);
    clearTimeout(invalidTimerRef.current);
    invalidTimerRef.current = setTimeout(() => {
      setInvalidSegment(null);
    }, 300);
  }, []);

  const handleFocus = useCallback((segment: "h" | "m" | "p") => {
    setActiveSegment(segment);
    setTypingBuffer("");
    setLastTypedAt(0);
  }, []);

  const updateTime = useCallback(
    (hours12Val: number, min: number, pm: boolean) => {
      const next = new Date(value);
      let finalHours = hours12Val;
      if (pm && hours12Val !== 12) finalHours += 12;
      if (!pm && hours12Val === 12) finalHours = 0;
      next.setHours(finalHours, min, 0, 0);
      if (next.getTime() !== value.getTime()) {
        onChange(next);
      }
    },
    [value, onChange],
  );

  const adjustValue = useCallback(
    (segment: "h" | "m" | "p", delta: number) => {
      if (segment === "h") {
        const nextH = ((((h12 - 1 + delta) % 12) + 12) % 12) + 1;
        updateTime(nextH, minutes, isPM);
      } else if (segment === "m") {
        const nextM = (((minutes + delta) % 60) + 60) % 60;
        updateTime(h12, nextM, isPM);
      } else {
        updateTime(h12, minutes, !isPM);
      }
    },
    [h12, minutes, isPM, updateTime],
  );

  const handleDigitInput = useCallback(
    (segment: "h" | "m", char: string) => {
      const digit = char.replace(/\D/g, "").slice(-1);
      if (!digit) return;

      const now = Date.now();
      const isWithinWindow =
        now - lastTypedAt < 1200 && typingBuffer.length === 1;
      const activeBuffer = isWithinWindow ? typingBuffer : "";
      const newBuffer = activeBuffer + digit;
      const digitNum = Number.parseInt(digit, 10);
      const num = Number.parseInt(newBuffer, 10);
      if (Number.isNaN(num)) return;

      if (segment === "h") {
        if (activeBuffer === "") {
          if (digit === "0") {
            setTypingBuffer("0");
            setLastTypedAt(now);
            return;
          }
          if (digit === "1") {
            setTypingBuffer("1");
            setLastTypedAt(now);
            updateTime(1, minutes, isPM);
            return;
          }
          setTypingBuffer("");
          setLastTypedAt(0);
          updateTime(digitNum, minutes, isPM);
          minutesInputRef.current?.focus();
          return;
        }

        if (activeBuffer === "0") {
          if (digit === "0") {
            setTypingBuffer("");
            setLastTypedAt(0);
            triggerInvalid("h");
            return;
          }
          setTypingBuffer("");
          setLastTypedAt(0);
          updateTime(digitNum, minutes, isPM);
          minutesInputRef.current?.focus();
          return;
        }

        if (digitNum <= 2) {
          setTypingBuffer("");
          setLastTypedAt(0);
          updateTime(num, minutes, isPM);
          minutesInputRef.current?.focus();
          return;
        }

        minutesInputRef.current?.focus();
        if (digitNum >= 6) {
          setTypingBuffer("");
          setLastTypedAt(0);
          updateTime(1, digitNum, isPM);
          ampmButtonRef.current?.focus();
        } else {
          setTypingBuffer(digit);
          setLastTypedAt(now);
          updateTime(1, digitNum, isPM);
        }
        return;
      }

      if (activeBuffer === "") {
        if (digitNum >= 6) {
          setTypingBuffer("");
          setLastTypedAt(0);
          updateTime(h12, digitNum, isPM);
          ampmButtonRef.current?.focus();
          return;
        }
        setTypingBuffer(digit);
        setLastTypedAt(now);
        updateTime(h12, digitNum, isPM);
        return;
      }

      if (num <= 59) {
        setTypingBuffer("");
        setLastTypedAt(0);
        updateTime(h12, num, isPM);
        ampmButtonRef.current?.focus();
        return;
      }

      setTypingBuffer("");
      setLastTypedAt(0);
      triggerInvalid("m");
    },
    [h12, isPM, lastTypedAt, minutes, triggerInvalid, typingBuffer, updateTime],
  );

  function handleKeyDown(e: React.KeyboardEvent, segment: "h" | "m" | "p") {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      e.stopPropagation();
      const step = segment === "m" && e.shiftKey ? 15 : 1;
      adjustValue(segment, step);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      e.stopPropagation();
      const step = segment === "m" && e.shiftKey ? -15 : -1;
      adjustValue(segment, step);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      e.stopPropagation();
      if (segment === "m") hoursInputRef.current?.focus();
      else if (segment === "p") minutesInputRef.current?.focus();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      e.stopPropagation();
      if (segment === "h") minutesInputRef.current?.focus();
      else if (segment === "m") ampmButtonRef.current?.focus();
    } else if (
      (e.key === "Backspace" || e.key === "Delete") &&
      (segment === "h" || segment === "m")
    ) {
      e.preventDefault();
      e.stopPropagation();
      const wasBufferEmpty = typingBuffer === "";
      setTypingBuffer("");
      setLastTypedAt(0);
      if (segment === "m") {
        if (e.key === "Backspace" && minutes === 0 && wasBufferEmpty) {
          hoursInputRef.current?.focus();
          return;
        }
        updateTime(h12, 0, isPM);
      } else {
        updateTime(12, minutes, isPM);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      onConfirm();
    } else if (/^[0-9]$/.test(e.key) && (segment === "h" || segment === "m")) {
      e.preventDefault();
      e.stopPropagation();
      handleDigitInput(segment, e.key);
    } else if (e.key.toLowerCase() === "a" || e.key.toLowerCase() === "p") {
      e.preventDefault();
      e.stopPropagation();
      const shouldBePM = e.key.toLowerCase() === "p";
      if (isPM !== shouldBePM) {
        updateTime(h12, minutes, shouldBePM);
      }
    }
  }

  function handleWheel(e: React.WheelEvent, segment: "h" | "m" | "p") {
    e.stopPropagation();
    adjustValue(segment, e.deltaY > 0 ? -1 : 1);
  }

  const formattedHours = String(h12).padStart(2, "0");
  const formattedMinutes = String(minutes).padStart(2, "0");

  return (
    <div className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card p-1.5 select-none">
      {/* Hours */}
      <div className="relative h-12 w-16">
        <div
          className={cn(
            "pointer-events-none flex h-full w-full items-center justify-center rounded-md border-2 font-mono text-xl font-semibold tabular-nums tracking-tight transition-colors duration-150",
            activeSegment === "h"
              ? "border-brand-text bg-accent text-foreground"
              : "border-border bg-secondary text-foreground",
            invalidSegment === "h" && "border-destructive",
          )}
        >
          {formattedHours}
        </div>
        <input
          ref={hoursInputRef}
          type="text"
          role="spinbutton"
          inputMode="numeric"
          pattern="[0-9]*"
          aria-label="Adjust Hours"
          aria-valuenow={h12}
          aria-valuemin={1}
          aria-valuemax={12}
          aria-valuetext={`${formattedHours} ${isPM ? "PM" : "AM"}`}
          onFocus={() => handleFocus("h")}
          onBlur={() => setActiveSegment(null)}
          onKeyDown={(e) => handleKeyDown(e, "h")}
          onWheelCapture={(e) => handleWheel(e, "h")}
          onChange={(e) => {
            const digit = e.target.value.replace(/\D/g, "").slice(-1);
            if (digit) handleDigitInput("h", digit);
            e.currentTarget.value = "";
          }}
          className="absolute inset-0 h-full w-full cursor-pointer rounded-md opacity-0 focus:outline-none"
        />
      </div>

      <span
        aria-hidden="true"
        className="px-0.5 font-mono text-lg font-semibold text-muted-foreground"
      >
        :
      </span>

      {/* Minutes */}
      <div className="relative h-12 w-16">
        <div
          className={cn(
            "pointer-events-none flex h-full w-full items-center justify-center rounded-md border-2 font-mono text-xl font-semibold tabular-nums tracking-tight transition-colors duration-150",
            activeSegment === "m"
              ? "border-brand-text bg-accent text-foreground"
              : "border-border bg-secondary text-foreground",
            invalidSegment === "m" && "border-destructive",
          )}
        >
          {formattedMinutes}
        </div>
        <input
          ref={minutesInputRef}
          type="text"
          role="spinbutton"
          inputMode="numeric"
          pattern="[0-9]*"
          aria-label="Adjust Minutes"
          aria-valuenow={minutes}
          aria-valuemin={0}
          aria-valuemax={59}
          aria-valuetext={`${formattedMinutes} minutes`}
          onFocus={() => handleFocus("m")}
          onBlur={() => setActiveSegment(null)}
          onKeyDown={(e) => handleKeyDown(e, "m")}
          onWheelCapture={(e) => handleWheel(e, "m")}
          onChange={(e) => {
            const digit = e.target.value.replace(/\D/g, "").slice(-1);
            if (digit) handleDigitInput("m", digit);
            e.currentTarget.value = "";
          }}
          className="absolute inset-0 h-full w-full cursor-pointer rounded-md opacity-0 focus:outline-none"
        />
      </div>

      {/* AM / PM */}
      <button
        ref={ampmButtonRef}
        type="button"
        aria-label="Toggle AM PM"
        onClick={() => updateTime(h12, minutes, !isPM)}
        onFocus={() => handleFocus("p")}
        onBlur={() => setActiveSegment(null)}
        onKeyDown={(e) => handleKeyDown(e, "p")}
        onWheel={(e) => handleWheel(e, "p")}
        className={cn(
          "flex h-12 min-w-[54px] items-center justify-center rounded-md border px-2.5 text-xs font-semibold uppercase tracking-wider transition-colors duration-150 focus:outline-none",
          activeSegment === "p"
            ? "border-brand-text bg-accent text-foreground"
            : "border-border bg-secondary text-foreground hover:bg-accent",
        )}
      >
        {isPM ? "PM" : "AM"}
      </button>
    </div>
  );
}

function PresetButton({
  label,
  hint,
  onClick,
}: {
  label: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-8 items-center justify-between rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
    >
      <span>{label}</span>
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {hint}
      </span>
    </button>
  );
}

function CalendarMiniIcon() {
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
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M16 2v4" />
      <path d="M8 2v4" />
      <path d="M3 10h18" />
    </svg>
  );
}

function ClockMiniIcon() {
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
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function ChevronLeftMiniIcon() {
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
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightMiniIcon() {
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
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function XMiniIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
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

function CheckMiniIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
