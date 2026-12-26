import type { Metadata } from "next";
import Link from "next/link";
import { GuestAppLink } from "@/components/GuestAppLink";
import {
  GITHUB_URL,
  Section,
  SiteFooter,
  SiteHeader,
} from "@/components/SiteChrome";
import {
  COMPETITORS,
  COMPETITOR_SLUGS,
  LAST_VERIFIED_LABEL,
  SHIPPED_IMPORTERS,
} from "@/lib/competitors";

export const metadata: Metadata = {
  title: "Kagelin Alternatives & Comparisons | Open-Source Productivity",
  description:
    "Compare Kagelin with Todoist, TickTick, Microsoft To Do (retiring June 30, 2027), Google Tasks, Loop Habit Tracker, and Sunsama. Offline-first IndexedDB, client-side E2EE, privacy, and local importers.",
  alternates: {
    canonical: "/alternatives",
  },
  openGraph: {
    title:
      "Kagelin vs. Todoist, TickTick, Microsoft To Do, Google Tasks, Loop & Sunsama",
    description:
      "Honest, dated comparisons covering pricing, privacy policies, offline ownership, and local importers.",
    url: "/alternatives",
    type: "website",
  },
};

export default function AlternativesIndexPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <SiteHeader />

      <main>
        <Section className="pt-12 pb-12 md:pt-20 md:pb-16">
          <div className="max-w-3xl">
            <p className="type-kicker text-brand-text">
              ALTERNATIVES &amp; COMPARISONS
            </p>
            <h1 className="mt-4 text-[clamp(2rem,4.6vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-balance text-foreground">
              Compare Kagelin with the app you&rsquo;re leaving.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Honest, dated comparisons covering paywalls, account requirements,
              encryption, self-hosting, and who should stay where they are. Every
              guide includes a direct, in-browser migration path.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <GuestAppLink
                location="alternatives_index_hero"
                className="transition-seijaku inline-flex h-11 items-center justify-center rounded-md bg-brand px-5 text-sm font-medium text-brand-foreground shadow-sm shadow-brand/10 hover:opacity-95 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:h-10"
              >
                Try Kagelin offline (no account)
              </GuestAppLink>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center rounded-md border border-border-strong bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:h-10"
              >
                Inspect source on GitHub
              </a>
            </div>
            <p className="mt-4 font-mono text-[11px] tracking-[0.04em] text-muted-foreground">
              Facts verified {LAST_VERIFIED_LABEL} · Offline-first IndexedDB ·
              AGPL-3.0
            </p>
          </div>
        </Section>

        <Section className="border-t border-border py-12 md:py-16">
          <div className="max-w-4xl">
            <p className="type-kicker text-brand-text">01 / COMPARISONS</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-foreground md:text-3xl">
              Side-by-side breakdown by app
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {COMPETITOR_SLUGS.map((slug) => {
                const item = COMPETITORS[slug];
                return (
                  <Link
                    key={slug}
                    href={`/alternatives/${slug}`}
                    className="group flex flex-col justify-between rounded-lg border border-border bg-card p-6 transition-colors hover:border-border-strong hover:bg-accent focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
                  >
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                        {item.category}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold text-foreground">
                        {item.name} alternative
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {item.shortLabel}. {item.hero.subtitle}
                      </p>
                    </div>
                    <p className="mt-5 font-mono text-xs font-medium text-brand-text group-hover:text-foreground">
                      Read comparison →
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </Section>

        <Section className="border-t border-border py-12 md:py-16">
          <div className="max-w-4xl">
            <p className="type-kicker text-brand-text">
              02 / IN-BROWSER MIGRATION
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-foreground md:text-3xl">
              Six built-in importers, running locally in your browser.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Open{" "}
              <strong className="font-medium text-foreground">
                Settings → Import &amp; Export
              </strong>{" "}
              inside Kagelin (even in guest mode) to preview and bring your
              tasks, habits, and calendars over without sending files to a
              server.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SHIPPED_IMPORTERS.map((imp) => (
                <div
                  key={imp.name}
                  className="rounded-lg border border-border bg-card p-4"
                >
                  <p className="text-sm font-semibold text-foreground">
                    {imp.name}
                  </p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {imp.formats}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Section>
      </main>

      <SiteFooter />
    </div>
  );
}
