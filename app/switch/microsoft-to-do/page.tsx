import type { Metadata } from "next";
import Link from "next/link";
import {
  GITHUB_URL,
  Section,
  SiteFooter,
  SiteHeader,
} from "@/components/SiteChrome";
import { GuestAppLink } from "@/components/GuestAppLink";

export const metadata: Metadata = {
  title: "Switch from Microsoft To Do to Kagelin — Free, Offline-First & Open Source",
  description:
    "Microsoft To Do retires on June 30, 2027 with no personal replacement. Move your lists, steps, due dates, and history into Kagelin locally — no account required.",
  alternates: {
    canonical: "/switch/microsoft-to-do",
  },
  openGraph: {
    title: "Leaving Microsoft To Do? Bring your lists to Kagelin.",
    description:
      "Import Microsoft To Do lists, checklist steps, due dates, and completion history via ephemeral OAuth, Graph JSON, or Outlook CSV. Free, offline-first, AGPL-3.0.",
    url: "/switch/microsoft-to-do",
    type: "article",
  },
};

const MAPPED_ITEMS = [
  {
    source: "Task lists",
    target: "Kagelin projects (deduplicated on re-import)",
  },
  {
    source: "Checklist steps",
    target: "Native task steps (subtasks) with completion state",
  },
  {
    source: "Due dates & completion history",
    target: "Normalized dates without 1-day timezone drift + Logbook history",
  },
  {
    source: "Notes & importance",
    target: "Task notes and priority levels (P1–P4)",
  },
] as const;

const IMPORT_METHODS = [
  {
    step: "01",
    title: "Direct ephemeral OAuth pull (fastest)",
    body: "Open Settings → Import & Export → Microsoft To Do and connect with read-only Tasks.Read permission. Your token stays in memory for the import only — Kagelin never stores Microsoft tokens on a server.",
  },
  {
    step: "02",
    title: "Microsoft Graph JSON export (zero-OAuth)",
    body: "Prefer not to connect an account? Export your lists via Microsoft Graph Explorer or a local export script and drop the JSON file directly into Kagelin. Parsing runs 100% in your browser.",
  },
  {
    step: "03",
    title: "Classic Outlook CSV file",
    body: "If you already exported tasks from Outlook desktop or web as CSV, upload the file in the same dialog. You get a full preview with item counts and conflict options (skip, overwrite, or duplicate) before anything is written.",
  },
] as const;

const WHY_SWITCH = [
  {
    title: "Works offline without an account",
    body: "Open Kagelin in guest mode and import your lists straight into your browser's IndexedDB. Install it as a desktop or phone PWA and keep working with zero internet.",
  },
  {
    title: "Zero-knowledge encryption & WebDAV",
    body: "If you want sync, your task titles and notes are encrypted on your device with libsodium before leaving the browser — or back up directly to your own Nextcloud or Synology WebDAV server.",
  },
  {
    title: "Tasks, habits, calendar, and focus together",
    body: "Keep your migrated lists alongside a Pomodoro focus timer, guilt-free habit tracking with Rest Seasons, and Google/Outlook/ICS calendar timeblocking.",
  },
  {
    title: "Leave anytime (AGPL-3.0)",
    body: "You will never get trapped by another sunset. Export encrypted ZIPs, Todoist backups, Loop .db archives, or standard .ics calendars whenever you want.",
  },
] as const;

export default function SwitchMicrosoftToDoPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <SiteHeader />
      <main>
        <Section className="pt-12 pb-12 md:pt-20 md:pb-16">
          <div className="max-w-3xl">
            <p className="type-kicker text-brand-text">
              MIGRATION GUIDE / MICROSOFT TO DO
            </p>
            <h1 className="mt-4 text-[clamp(2rem,4.6vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-balance text-foreground">
              Leaving Microsoft To Do? Bring every list and step with you.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Microsoft is retiring Microsoft To Do on{" "}
              <strong className="font-medium text-foreground">
                June 30, 2027
              </strong>
              , with no direct replacement for personal accounts. Kagelin is a
              free, open-source (AGPL-3.0), offline-first workspace with a
              built-in Microsoft To Do importer that runs right in your browser.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <GuestAppLink
                location="hero"
                className="inline-flex h-11 items-center justify-center rounded-md bg-brand px-5 text-sm font-medium text-brand-foreground transition-[transform,opacity] duration-150 hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:h-10"
              >
                Open Kagelin &amp; import now (no account)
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
              Client-side import · Zero server token storage · Preview &amp;
              cancel rollback
            </p>
          </div>
        </Section>

        <Section className="border-t border-border py-12 md:py-16">
          <div className="max-w-3xl">
            <p className="type-kicker text-brand-text">01 / THREE WAYS TO IMPORT</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-foreground md:text-3xl">
              Move your tasks in under two minutes.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Open{" "}
              <strong className="font-medium text-foreground">
                Settings → Import &amp; Export → Microsoft To Do
              </strong>{" "}
              inside Kagelin and pick whichever method fits your comfort level:
            </p>

            <div className="mt-8 space-y-4">
              {IMPORT_METHODS.map((method) => (
                <div
                  key={method.step}
                  className="rounded-lg border border-border bg-card p-5 sm:p-6"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-medium text-brand-text">
                      {method.step}
                    </span>
                    <h3 className="text-base font-semibold text-foreground">
                      {method.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {method.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Section>

        <Section className="border-t border-border py-12 md:py-16">
          <div className="max-w-3xl">
            <p className="type-kicker text-brand-text">02 / WHAT TRANSFERS</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-foreground md:text-3xl">
              Nothing silently dropped.
            </h2>
            <div className="mt-6 overflow-hidden rounded-lg border border-border bg-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-secondary font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">Microsoft To Do</th>
                    <th className="px-4 py-3 font-medium">Kagelin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {MAPPED_ITEMS.map((item) => (
                    <tr key={item.source}>
                      <td className="px-4 py-3.5 font-medium text-foreground">
                        {item.source}
                      </td>
                      <td className="px-4 py-3.5 text-muted-foreground">
                        {item.target}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Section>

        <Section className="border-t border-border py-12 md:py-16">
          <div className="max-w-4xl">
            <p className="type-kicker text-brand-text">03 / WHY KAGELIN</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-foreground md:text-3xl">
              A permanent home you actually own.
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {WHY_SWITCH.map((item) => (
                <div
                  key={item.title}
                  className="rounded-lg border border-border bg-card p-5"
                >
                  <h3 className="text-base font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-border pt-8">
              <GuestAppLink
                location="closing"
                className="inline-flex h-10 items-center justify-center rounded-md bg-brand px-5 text-sm font-medium text-brand-foreground transition-[transform,opacity] duration-150 hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
              >
                Try Kagelin offline now
              </GuestAppLink>
              <Link
                href="/alternatives/microsoft-to-do"
                className="inline-flex h-10 items-center justify-center rounded-md border border-border-strong bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
              >
                Compare Microsoft To Do vs. Kagelin
              </Link>
            </div>
          </div>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
