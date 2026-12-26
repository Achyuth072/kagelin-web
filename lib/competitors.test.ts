import { describe, expect, it } from "vitest";
import {
  COMPETITORS,
  COMPETITOR_SLUGS,
  SHIPPED_IMPORTERS,
  buildFaqJsonLd,
  getCompetitorBySlug,
} from "./competitors";
import sitemap from "@/app/sitemap";

const REQUIRED_SLUGS = [
  "todoist",
  "ticktick",
  "microsoft-to-do",
  "google-tasks",
  "loop-habit-tracker",
  "sunsama",
] as const;

describe("competitors registry", () => {
  it("contains all six target alternative slugs", () => {
    expect([...COMPETITOR_SLUGS]).toEqual([...REQUIRED_SLUGS]);
    for (const slug of REQUIRED_SLUGS) {
      expect(getCompetitorBySlug(slug)).not.toBeNull();
    }
    expect(getCompetitorBySlug("non-existent")).toBeNull();
  });

  it("enforces dated, verifiable facts and required sections on every profile", () => {
    for (const slug of COMPETITOR_SLUGS) {
      const profile = COMPETITORS[slug];
      expect(profile.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(profile.sources.length).toBeGreaterThan(0);
      expect(profile.hero.h1.trim().length).toBeGreaterThan(10);
      expect(profile.hero.tldr.trim().length).toBeGreaterThan(20);
      expect(profile.hero.specs.length).toBeGreaterThanOrEqual(3);
      expect(profile.whySwitch.length).toBeGreaterThanOrEqual(4);
      for (const card of profile.whySwitch) {
        expect(card.techSpec.trim().length).toBeGreaterThan(10);
      }
      expect(profile.comparisonRows.length).toBeGreaterThanOrEqual(6);
      expect(
        profile.comparisonRows.some((row) =>
          row.dimension.toLowerCase().includes("privacy"),
        ),
      ).toBe(true);
      expect(profile.privacyComparison.competitorPoints.length).toBeGreaterThanOrEqual(3);
      expect(profile.privacyComparison.kagelinPoints.length).toBeGreaterThanOrEqual(3);
      expect(profile.privacyComparison.honestCaveat.length).toBeGreaterThan(20);
      expect(JSON.stringify(profile)).not.toContain("\u2014");
      expect(profile.whoShouldChoose.kagelinPoints.length).toBeGreaterThanOrEqual(3);
      expect(profile.whoShouldChoose.competitorPoints.length).toBeGreaterThanOrEqual(3);
      expect(profile.migration.steps.length).toBeGreaterThanOrEqual(3);
      expect(profile.migration.mappedItems.length).toBeGreaterThanOrEqual(3);
      expect(profile.faqs.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("links Microsoft To Do alternative to /switch/microsoft-to-do and cites June 30, 2027", () => {
    const ms = COMPETITORS["microsoft-to-do"];
    expect(ms.migration.relatedGuide?.href).toBe("/switch/microsoft-to-do");
    expect(ms.hero.tldr).toContain("June 30, 2027");
  });

  it("covers Loop .db WASM import and Sunsama Close the Day ritual", () => {
    const loop = COMPETITORS["loop-habit-tracker"];
    expect(loop.hero.tldr).toContain("sql.js WASM");
    const sunsama = COMPETITORS.sunsama;
    expect(sunsama.hero.tldr).toContain("Close the Day");
  });

  it("lists all six shipped importers", () => {
    const names = SHIPPED_IMPORTERS.map((item) => item.name);
    expect(names).toEqual([
      "Todoist",
      "TickTick",
      "Microsoft To Do",
      "Google Tasks",
      "Loop Habit Tracker",
      "iCalendar",
    ]);
  });

  it("builds valid FAQPage JSON-LD matching page FAQs", () => {
    const ms = COMPETITORS["microsoft-to-do"];
    const jsonLd = buildFaqJsonLd(ms.faqs);
    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@type"]).toBe("FAQPage");
    expect(jsonLd.mainEntity).toHaveLength(ms.faqs.length);
    for (const [idx, entity] of jsonLd.mainEntity.entries()) {
      expect(entity["@type"]).toBe("Question");
      expect(entity.name).toBe(ms.faqs[idx].q);
      expect(entity.acceptedAnswer["@type"]).toBe("Answer");
      expect(entity.acceptedAnswer.text).toBe(ms.faqs[idx].a);
    }
  });
});

describe("sitemap coverage", () => {
  it("includes /alternatives and all six /alternatives/* routes", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain("https://kagelin.app/alternatives");
    for (const slug of REQUIRED_SLUGS) {
      expect(urls).toContain(`https://kagelin.app/alternatives/${slug}`);
    }
  });
});
