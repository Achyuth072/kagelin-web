export const REMINDER_ALL_DAYS = 127;
export const REMINDER_WEEKDAYS = 62; // Mon (1) - Fri (5)
export const REMINDER_WEEKENDS = 65; // Sun (0) + Sat (6)
export const REMINDER_MUTED = 0;

export const REMINDER_DAY_CHIPS: readonly {
  bit: number;
  label: string;
  shortName: string;
  ariaLabel: string;
}[] = [
  { bit: 0, label: "S", shortName: "Sun", ariaLabel: "Sunday" },
  { bit: 1, label: "M", shortName: "Mon", ariaLabel: "Monday" },
  { bit: 2, label: "T", shortName: "Tue", ariaLabel: "Tuesday" },
  { bit: 3, label: "W", shortName: "Wed", ariaLabel: "Wednesday" },
  { bit: 4, label: "T", shortName: "Thu", ariaLabel: "Thursday" },
  { bit: 5, label: "F", shortName: "Fri", ariaLabel: "Friday" },
  { bit: 6, label: "S", shortName: "Sat", ariaLabel: "Saturday" },
];

export function formatReminderDays(mask: number): string {
  if (mask === REMINDER_ALL_DAYS) return "Every day";
  if (mask === REMINDER_WEEKDAYS) return "Weekdays";
  if (mask === REMINDER_WEEKENDS) return "Weekends";
  if (mask === REMINDER_MUTED) return "Muted";
  const selected = REMINDER_DAY_CHIPS.filter(
    ({ bit }) => (mask & (1 << bit)) !== 0,
  ).map(({ shortName }) => shortName);
  return selected.length > 0 ? selected.join(", ") : "Muted";
}

export interface QuickCaptureResult {
  title: string;
  chipLabel: string;
}

export interface QuickCaptureSchedule extends QuickCaptureResult {
  date: Date;
  hasTime: boolean;
  dayLabel: string;
  timeLabel: string | null;
}

const DAY_NAMES: Record<string, string> = {
  today: "Today",
  tonight: "Today",
  tomorrow: "Tomorrow",
  mon: "Monday",
  monday: "Monday",
  tue: "Tuesday",
  tues: "Tuesday",
  tuesday: "Tuesday",
  wed: "Wednesday",
  wednesday: "Wednesday",
  thu: "Thursday",
  thur: "Thursday",
  thurs: "Thursday",
  thursday: "Thursday",
  fri: "Friday",
  friday: "Friday",
  sat: "Saturday",
  saturday: "Saturday",
  sun: "Sunday",
  sunday: "Sunday",
};

const WEEKDAY_INDEX: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

const PERIOD_TIMES: Record<string, { label: string; hour: number; minute: number }> = {
  morning: { label: "9:00 AM", hour: 9, minute: 0 },
  afternoon: { label: "2:00 PM", hour: 14, minute: 0 },
  evening: { label: "6:00 PM", hour: 18, minute: 0 },
  night: { label: "8:00 PM", hour: 20, minute: 0 },
};

const DAY_PATTERN =
  /\b(today|tonight|tomorrow|mon(?:day)?|tue(?:s|sday)?|wed(?:nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\b/i;

const CLOCK_TIME_PATTERN =
  /\b(?:at\s+|@)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i;

const MILITARY_TIME_PATTERN = /\b(?:at\s+|@)?([01]?\d|2[0-3]):([0-5]\d)\b/i;

const PERIOD_PATTERN = /\b(?:in\s+the\s+|at\s+)?(morning|afternoon|evening|night)\b/i;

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

const WEEKDAY_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export function formatTime12h(hour24: number, minute: number): string {
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function formatScheduleLabel(
  date: Date,
  hasTime: boolean,
  referenceDate: Date = new Date(),
): string {
  const targetDay = startOfLocalDay(date);
  const today = startOfLocalDay(referenceDate);
  const diffDays = Math.round(
    (targetDay.getTime() - today.getTime()) / (24 * 60 * 60 * 1000),
  );

  let dayPart: string;
  if (diffDays === 0) {
    dayPart = "Today";
  } else if (diffDays === 1) {
    dayPart = "Tomorrow";
  } else if (diffDays >= 2 && diffDays <= 6) {
    dayPart = WEEKDAY_LONG[targetDay.getDay()];
  } else {
    dayPart = `${MONTH_SHORT[targetDay.getMonth()]} ${targetDay.getDate()}`;
    if (targetDay.getFullYear() !== today.getFullYear()) {
      dayPart += `, ${targetDay.getFullYear()}`;
    }
  }

  if (!hasTime) return dayPart;
  return `${dayPart} ${formatTime12h(date.getHours(), date.getMinutes())}`;
}

export function formatScheduleChip(
  prefix: "Do" | "Due",
  date: Date,
  hasTime: boolean,
  referenceDate: Date = new Date(),
): string {
  return `${prefix}: ${formatScheduleLabel(date, hasTime, referenceDate)}`;
}

/**
 * Deterministic natural-language schedule parser for the landing page demo.
 * Extracts a day token and/or time expression and returns a resolved Date + chip label.
 */
export function parseQuickCaptureSchedule(
  input: string,
  referenceDate: Date = new Date(),
): QuickCaptureSchedule | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  let working = trimmed;
  let dayLabel: string | null = null;
  let timeLabel: string | null = null;
  let resolvedHour = 12;
  let resolvedMinute = 0;
  let hasTime = false;

  const dayMatch = working.match(DAY_PATTERN);
  if (dayMatch) {
    const rawDay = dayMatch[1].toLowerCase();
    dayLabel = DAY_NAMES[rawDay] ?? null;
    if (rawDay === "tonight") {
      timeLabel = "8:00 PM";
      resolvedHour = 20;
      resolvedMinute = 0;
      hasTime = true;
    }
    working = working.replace(dayMatch[0], " ");
  }

  const clockMatch = working.match(CLOCK_TIME_PATTERN);
  if (clockMatch) {
    const rawHour = Number.parseInt(clockMatch[1], 10);
    const minute = clockMatch[2] ? Number.parseInt(clockMatch[2], 10) : 0;
    const meridiem = clockMatch[3].toLowerCase();
    if (rawHour >= 1 && rawHour <= 12 && minute >= 0 && minute <= 59) {
      let hour24 = rawHour % 12;
      if (meridiem === "pm") hour24 += 12;
      resolvedHour = hour24;
      resolvedMinute = minute;
      hasTime = true;
      timeLabel = formatTime12h(hour24, minute);
      working = working.replace(clockMatch[0], " ");
    }
  } else {
    const milMatch = working.match(MILITARY_TIME_PATTERN);
    if (milMatch) {
      const hour24 = Number.parseInt(milMatch[1], 10);
      const minute = Number.parseInt(milMatch[2], 10);
      resolvedHour = hour24;
      resolvedMinute = minute;
      hasTime = true;
      timeLabel = formatTime12h(hour24, minute);
      working = working.replace(milMatch[0], " ");
    } else {
      const periodMatch = working.match(PERIOD_PATTERN);
      if (periodMatch) {
        const period = PERIOD_TIMES[periodMatch[1].toLowerCase()];
        if (period) {
          timeLabel = period.label;
          resolvedHour = period.hour;
          resolvedMinute = period.minute;
          hasTime = true;
        }
        working = working.replace(periodMatch[0], " ");
      }
    }
  }

  if (!dayLabel && !timeLabel) return null;

  // Clean trailing connectors ("at", "on") left behind after stripping tokens.
  const cleanedTitle = working
    .replace(/\s+(?:at|on)\s*$/i, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  const resolvedDayLabel = dayLabel ?? "Today";
  const resolvedDate = startOfLocalDay(referenceDate);
  if (resolvedDayLabel === "Tomorrow") {
    resolvedDate.setDate(resolvedDate.getDate() + 1);
  } else if (resolvedDayLabel !== "Today") {
    const targetWeekday = WEEKDAY_INDEX[resolvedDayLabel];
    if (targetWeekday !== undefined) {
      const diff = (targetWeekday - resolvedDate.getDay() + 7) % 7;
      resolvedDate.setDate(resolvedDate.getDate() + (diff === 0 ? 7 : diff));
    }
  }
  resolvedDate.setHours(resolvedHour, resolvedMinute, 0, 0);

  const parts = [resolvedDayLabel, timeLabel].filter(Boolean);
  return {
    title: cleanedTitle || trimmed,
    chipLabel: `Do: ${parts.join(" ")}`,
    date: resolvedDate,
    hasTime,
    dayLabel: resolvedDayLabel,
    timeLabel,
  };
}

/**
 * Backwards-compatible wrapper returning only title and chipLabel.
 */
export function parseQuickCapture(input: string): QuickCaptureResult | null {
  const result = parseQuickCaptureSchedule(input);
  if (!result) return null;
  return {
    title: result.title,
    chipLabel: result.chipLabel,
  };
}
