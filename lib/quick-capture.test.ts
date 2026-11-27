import { describe, expect, it } from "vitest";
import {
  REMINDER_ALL_DAYS,
  REMINDER_MUTED,
  REMINDER_WEEKDAYS,
  REMINDER_WEEKENDS,
  formatReminderDays,
  formatScheduleChip,
  formatScheduleLabel,
  formatTime12h,
  parseQuickCapture,
  parseQuickCaptureSchedule,
} from "./quick-capture";

describe("parseQuickCapture", () => {
  it("parses tomorrow + 12-hour clock time", () => {
    expect(parseQuickCapture("Submit report tomorrow at 3pm")).toEqual({
      title: "Submit report",
      chipLabel: "Do: Tomorrow 3:00 PM",
    });
  });

  it("parses weekday + morning am time", () => {
    expect(parseQuickCapture("Review budget Friday 9am")).toEqual({
      title: "Review budget",
      chipLabel: "Do: Friday 9:00 AM",
    });
  });

  it("parses weekday + time-of-day period", () => {
    expect(parseQuickCapture("Call parents Sunday evening")).toEqual({
      title: "Call parents",
      chipLabel: "Do: Sunday 6:00 PM",
    });
  });

  it("parses 24-hour time and today", () => {
    expect(parseQuickCapture("Deploy hotfix today 14:30")).toEqual({
      title: "Deploy hotfix",
      chipLabel: "Do: Today 2:30 PM",
    });
  });

  it("defaults to Today when only a time is provided", () => {
    expect(parseQuickCapture("Walk dog at 5:15pm")).toEqual({
      title: "Walk dog",
      chipLabel: "Do: Today 5:15 PM",
    });
  });

  it("returns null when no schedule token is present", () => {
    expect(parseQuickCapture("Refactor keyboard shortcuts")).toBeNull();
    expect(parseQuickCapture("   ")).toBeNull();
  });
});

describe("parseQuickCaptureSchedule", () => {
  const ref = new Date(2026, 10, 27, 10, 0, 0); // Friday Nov 27, 2026

  it("resolves tomorrow at 3pm to the exact Date and hasTime", () => {
    const result = parseQuickCaptureSchedule(
      "Submit report tomorrow at 3pm",
      ref,
    );
    expect(result).not.toBeNull();
    expect(result?.hasTime).toBe(true);
    expect(result?.date.getFullYear()).toBe(2026);
    expect(result?.date.getMonth()).toBe(10);
    expect(result?.date.getDate()).toBe(28);
    expect(result?.date.getHours()).toBe(15);
    expect(result?.date.getMinutes()).toBe(0);
  });

  it("resolves weekday-only phrase without explicit time to noon with hasTime=false", () => {
    const result = parseQuickCaptureSchedule("Draft release notes Monday", ref);
    expect(result).not.toBeNull();
    expect(result?.title).toBe("Draft release notes");
    expect(result?.chipLabel).toBe("Do: Monday");
    expect(result?.hasTime).toBe(false);
    expect(result?.date.getDate()).toBe(30);
    expect(result?.date.getHours()).toBe(12);
  });

  it("resolves tonight to Today 8:00 PM", () => {
    const result = parseQuickCaptureSchedule("Read chapter 4 tonight", ref);
    expect(result).not.toBeNull();
    expect(result?.chipLabel).toBe("Do: Today 8:00 PM");
    expect(result?.hasTime).toBe(true);
    expect(result?.date.getDate()).toBe(27);
    expect(result?.date.getHours()).toBe(20);
  });
});

describe("schedule formatting helpers", () => {
  const ref = new Date(2026, 10, 27, 9, 0, 0);

  it("formats 12-hour clock strings cleanly", () => {
    expect(formatTime12h(0, 5)).toBe("12:05 AM");
    expect(formatTime12h(12, 0)).toBe("12:00 PM");
    expect(formatTime12h(15, 30)).toBe("3:30 PM");
  });

  it("formats Do and Due labels relative to reference date", () => {
    const tomorrow3pm = new Date(2026, 10, 28, 15, 0, 0);
    const dec15 = new Date(2026, 11, 15, 12, 0, 0);
    expect(formatScheduleLabel(tomorrow3pm, true, ref)).toBe(
      "Tomorrow 3:00 PM",
    );
    expect(formatScheduleChip("Due", dec15, false, ref)).toBe("Due: Dec 15");
  });
});

describe("formatReminderDays", () => {
  it("formats standard bitmask presets", () => {
    expect(formatReminderDays(REMINDER_ALL_DAYS)).toBe("Every day");
    expect(formatReminderDays(REMINDER_WEEKDAYS)).toBe("Weekdays");
    expect(formatReminderDays(REMINDER_WEEKENDS)).toBe("Weekends");
    expect(formatReminderDays(REMINDER_MUTED)).toBe("Muted");
  });

  it("formats custom day masks as a short day list", () => {
    const monWedFri = (1 << 1) | (1 << 3) | (1 << 5);
    expect(formatReminderDays(monWedFri)).toBe("Mon, Wed, Fri");
    expect(formatReminderDays(1 << 0)).toBe("Sun");
  });
});
