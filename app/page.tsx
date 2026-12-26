import Link from "next/link";
import { WorkbenchStage } from "@/components/WorkbenchStage";
import { QuickCaptureDemo } from "@/components/QuickCaptureDemo";
import { ScreenshotLightbox } from "@/components/ScreenshotLightbox";
import { FaqAccordion } from "@/components/FaqAccordion";
import { APP_SIGNUP_URL } from "@/lib/site";
import {
  HairlineReveal,
  HeroMaskReveal,
  HeroStageReveal,
  SectionReveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/MotionPrimitives";
import {
  Section,
  SiteHeader,
  SiteFooter,
  GitHubIcon,
  GITHUB_URL,
} from "@/components/SiteChrome";
import { GuestAppLink } from "@/components/GuestAppLink";

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <SiteHeader />
      <main id="screenshot-gallery">
        <Hero />
        <Workbench />
        <SwitchingStrip />
        <SpeedChapter />
        <PhilosophyChapter />
        <OwnershipChapter />
        <OpenBetaChapter />
        <SustainabilityAndFaqChapter />
        <ClosingStatement />
      </main>
      <SiteFooter />
      <ScreenshotLightbox />
    </div>
  );
}

function Hero() {
  return (
    <Section>
      <div className="grid grid-cols-1 items-end gap-6 pt-8 pb-8 sm:gap-8 sm:pt-14 sm:pb-10 md:pt-20 md:pb-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <HeroMaskReveal>
            <p className="type-kicker text-brand-text">
              00 / WORK QUIETLY. OWN EVERYTHING.
            </p>
          </HeroMaskReveal>
          <h1 className="mt-3 text-[clamp(2.125rem,5.2vw,4.25rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-balance text-foreground sm:mt-4 sm:leading-[1.03]">
            <HeroMaskReveal delay={0}>
              <span className="block">One quiet place</span>
            </HeroMaskReveal>
            <HeroMaskReveal delay={0.09}>
              <span className="block">for your days, your habits,</span>
            </HeroMaskReveal>
            <HeroMaskReveal delay={0.18}>
              <span className="block">and your focus.</span>
            </HeroMaskReveal>
          </h1>
        </div>

        <HeroMaskReveal delay={0.22} className="lg:col-span-5">
          <p className="text-base leading-relaxed text-muted-foreground">
            Tasks, habits, a calendar, and a focus timer, built to stay out of
            your way. Runs offline in any browser, opens without an account, and
            keeps your work on your device.
          </p>
          <div className="mt-5 flex flex-col gap-2.5 sm:mt-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <GuestAppLink
              location="hero"
              className="inline-flex h-11 w-full items-center justify-center rounded-md bg-brand px-5 text-sm font-medium text-brand-foreground transition-[transform,opacity] duration-150 hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:h-10 sm:w-auto"
            >
              Try offline, no account
            </GuestAppLink>
            <a
              href={APP_SIGNUP_URL}
              className="inline-flex h-11 w-full items-center justify-center rounded-md border border-border-strong bg-card px-5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-accent focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:h-10 sm:w-auto"
            >
              Create free account
            </a>
          </div>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tracking-[0.04em] text-muted-foreground">
            <span className="whitespace-nowrap">Offline-first</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="whitespace-nowrap">Client-side encrypted sync</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="whitespace-nowrap">AGPL-3.0</span>
          </p>
        </HeroMaskReveal>
      </div>
      <HairlineReveal />
    </Section>
  );
}

function Workbench() {
  return (
    <Section
      id="workbench"
      className="scroll-mt-16 pt-6 md:pt-10"
    >
      <HeroStageReveal delay={0.28} className="pb-10 md:pb-20">
        <WorkbenchStage />
      </HeroStageReveal>
      <HairlineReveal />
    </Section>
  );
}

const SWITCHING_SOURCES: readonly {
  name: string;
  format: string;
  href?: string;
  highlight?: boolean;
}[] = [
  { name: "Todoist", format: "CSV / ZIP", href: "/alternatives/todoist" },
  { name: "TickTick", format: "CSV backup", href: "/alternatives/ticktick" },
  {
    name: "Loop Habit Tracker",
    format: ".db / CSV",
    href: "/alternatives/loop-habit-tracker",
  },
  {
    name: "Google Tasks",
    format: "OAuth / Takeout",
    href: "/alternatives/google-tasks",
  },
  {
    name: "Microsoft To Do",
    format: "Guide",
    href: "/switch/microsoft-to-do",
    highlight: true,
  },
];

function SwitchingStrip() {
  return (
    <Section className="py-8 md:py-10">
      <SectionReveal>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-md">
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-brand-text">
              SWITCH IN 60 SECONDS
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Switching from another app? Bring your tasks and habit history
              locally, with no account required.{" "}
              <Link
                href="/switch/microsoft-to-do"
                className="font-medium text-brand-text underline underline-offset-4 transition-colors hover:text-foreground"
              >
                Microsoft To Do migration guide
              </Link>
              .
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {SWITCHING_SOURCES.map((src) =>
              src.href ? (
                <Link
                  key={src.name}
                  href={src.href}
                  className={
                    src.highlight
                      ? "inline-flex items-baseline gap-1.5 rounded-md border border-brand/40 bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-brand hover:bg-accent"
                      : "inline-flex items-baseline gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-accent"
                  }
                >
                  <span>{src.name}</span>
                  <span
                    className={
                      src.highlight
                        ? "font-mono text-[10px] font-medium text-brand-text"
                        : "font-mono text-[10px] text-muted-foreground"
                    }
                  >
                    {src.format}
                  </span>
                </Link>
              ) : (
                <span
                  key={src.name}
                  className="inline-flex items-baseline gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground"
                >
                  <span>{src.name}</span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {src.format}
                  </span>
                </span>
              ),
            )}
            <GuestAppLink
              location="switching_strip"
              className="inline-flex items-center rounded-md px-2.5 py-1.5 font-mono text-xs font-medium text-brand-text transition-colors hover:text-foreground"
            >
              Import now
            </GuestAppLink>
          </div>
        </div>
      </SectionReveal>
      <div className="mt-8 md:mt-10">
        <HairlineReveal />
      </div>
    </Section>
  );
}

function SpeedChapter() {
  return (
    <Section className="pt-11 md:pt-24">
      <SectionReveal className="pb-11 md:pb-24">
        <div className="grid grid-cols-1 items-start gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="type-kicker text-brand-text">01 / SPEED</p>
            <h2 className="mt-4 text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-foreground md:text-4xl">
              Built for hands that stay on the keyboard.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Switch between Board, Calendar, Focus, and Habits in 0ms without
              lifting your fingers. Move through lists with Vim{" "}
              <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">
                j
              </kbd>{" "}
              /{" "}
              <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">
                k
              </kbd>{" "}
              bindings, batch-triage with{" "}
              <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">
                Ctrl/Cmd or Shift+Click
              </kbd>
              , clear yesterday&rsquo;s leftovers with Day Cut, run the Close
              the Day ritual, or invoke anything via{" "}
              <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">
                Ctrl/Cmd+K
              </kbd>
              . Type natural dates, durations, or recurrences directly into
              quick capture (including{" "}
              <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">
                &gt;e
              </kbd>{" "}
              for events and{" "}
              <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">
                &gt;h
              </kbd>{" "}
              for habits).
            </p>
          </div>

          <div className="lg:col-span-7">
            <QuickCaptureDemo />
          </div>
        </div>
      </SectionReveal>
      <HairlineReveal />
    </Section>
  );
}

const CONTRAST_ROWS: readonly {
  typical: string;
  kagelin: string;
  detail: string;
}[] = [
  {
    typical: "Account wall",
    kagelin: "Offline guest mode",
    detail: "Open and work immediately with everything stored locally.",
  },
  {
    typical: "Streak guilt",
    kagelin: "Honest habit cadence",
    detail:
      "Frequency-aware habits with rest seasons, so time off never breaks your cadence.",
  },
  {
    typical: "Cloud lock-in",
    kagelin: "Open .ics / .db / .csv / ZIP export",
    detail:
      "Import from Todoist, TickTick, Loop, or standard calendars, and export portable archives anytime.",
  },
  {
    typical: "Notification noise",
    kagelin: "Silent full-screen Focus",
    detail: "No red badge counters, confetti bursts, or retention loops.",
  },
  {
    typical: "Closed binary",
    kagelin: "AGPL-3.0 source",
    detail: "Inspect every line of encryption, sync, and UI code.",
  },
] as const;

function PhilosophyChapter() {
  return (
    <Section className="pt-11 md:pt-24">
      <SectionReveal className="pb-11 md:pb-24">
        <div className="grid grid-cols-1 items-start gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="type-kicker text-brand-text">02 / PHILOSOPHY</p>
            <h2 className="mt-4 text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-foreground md:text-4xl">
              Fewer hooks. Deeper focus.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Most productivity tools borrow casino mechanics to maximize daily
              active minutes. Kagelin strips out guilt-inducing streaks, red
              notification badges, and engagement loops so you finish your work
              and close the tab.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="hidden grid-cols-2 border-b border-border bg-secondary px-5 py-2.5 sm:grid">
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  Typical apps
                </span>
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-foreground">
                  Kagelin
                </span>
              </div>
              <StaggerGroup as="ul" className="divide-y divide-border">
                {CONTRAST_ROWS.map((row) => (
                  <StaggerItem
                    as="li"
                    key={row.kagelin}
                    className="flex flex-col gap-1.5 px-4 py-3.5 transition-colors duration-150 hover:bg-accent sm:grid sm:grid-cols-2 sm:gap-4 sm:px-5"
                  >
                    <span className="font-mono text-xs text-muted-foreground line-through decoration-border-strong sm:font-sans sm:text-sm">
                      {row.typical}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {row.kagelin}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {row.detail}
                      </p>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>
          </div>
        </div>
      </SectionReveal>
      <HairlineReveal />
    </Section>
  );
}

const OWNERSHIP_SPECS = [
  {
    kicker: "LOCAL-FIRST",
    title: "IndexedDB",
    body: "Full offline capability with zero network dependency. Guest mode runs entirely in your browser.",
  },
  {
    kicker: "ENCRYPTION",
    title: "libsodium",
    body: "Task, habit, and event content is encrypted on your device under a passphrase Kagelin never sees.",
  },
  {
    kicker: "OWN CLOUD",
    title: "WebDAV",
    body: "Back up and restore directly to Nextcloud, Synology, or any WebDAV server you control.",
  },
  {
    kicker: "SOURCE",
    title: "AGPL-3.0",
    body: "Fully inspectable codebase on GitHub with single-container Docker + SQLite self-hosting.",
  },
] as const;

const CAPABILITIES = [
  "Recurring tasks",
  "Google, Outlook & two-way CalDAV sync",
  "Rest seasons",
  "Day Cut & Close the Day ritual",
  "Habit-bound focus & daily capacity",
  "Offline conflict preservation",
  "BackupData v2 portability",
  "Todoist, TickTick, Loop, Google & Microsoft import",
  "ntfy & webhook push (self-hosted)",
  "Installable PWA",
  "Zero default telemetry",
] as const;

function OwnershipChapter() {
  return (
    <Section
      id="ownership"
      className="scroll-mt-16 pt-11 md:pt-20"
    >
      <SectionReveal className="pb-11 md:pb-20">
        <div className="max-w-2xl">
          <p className="type-kicker text-brand-text">03 / OWNERSHIP</p>
          <h2 className="mt-4 text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-foreground md:text-4xl">
            Mathematical ownership of your own work.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Privacy isn&rsquo;t a settings toggle. Every layer is structured so
            your tasks, habits, and schedule stay legible to you and portable by
            default.
          </p>
        </div>

        {/* 1px gap-px grid guarantees crisp hairline dividers across 1, 2, and 4 columns */}
        <StaggerGroup className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {OWNERSHIP_SPECS.map((spec) => (
            <StaggerItem
              key={spec.kicker}
              className="bg-card p-6 transition-colors duration-150 hover:bg-accent"
            >
              <p className="font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-muted-foreground">
                {spec.kicker}
              </p>
              <h3 className="mt-3 text-xl font-semibold tracking-tight text-foreground">
                {spec.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {spec.body}
              </p>
            </StaggerItem>
          ))}
        </StaggerGroup>

        <div className="mt-6 flex flex-col gap-2.5 border-t border-border pt-5 font-mono text-xs text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2 sm:pt-6">
          <span className="font-medium text-foreground">Also built in</span>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5">
            {CAPABILITIES.map((item, idx) => (
              <span key={item} className="flex items-center gap-x-4 sm:whitespace-nowrap">
                {idx > 0 && (
                  <span aria-hidden="true" className="hidden sm:inline">
                    ·
                  </span>
                )}
                <span>{item}</span>
              </span>
            ))}
          </div>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="pt-1 font-mono text-xs text-brand-text underline underline-offset-4 hover:text-foreground sm:ml-auto sm:pt-0"
          >
            Read the source on GitHub
          </a>
        </div>
      </SectionReveal>
      <HairlineReveal />
    </Section>
  );
}

function OpenBetaChapter() {
  return (
    <Section
      id="beta"
      className="scroll-mt-16 pt-11 md:pt-20"
    >
      <SectionReveal className="pb-11 md:pb-20">
        <div className="grid grid-cols-1 items-start gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="type-kicker text-brand-text">
              04 / FREE &amp; OPEN SOURCE
            </p>
            <h2 className="mt-4 text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-foreground md:text-4xl">
              Free cloud sync is open.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Try everything locally in guest mode without an account, create a
              free cloud account for end-to-end encrypted sync across devices
              and Google or Outlook calendar integration, or self-host in a
              single Docker container.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              The core app stays free and open source under AGPL-3.0. Optional
              paid Premium extras (realtime cross-device mirroring and
              background calendar sync) are planned ahead of 1.0.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
              <p className="type-kicker text-muted-foreground">
                START IN SECONDS
              </p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                Guest mode first, or sync across devices
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                No waitlist or invite code needed. Start offline in one click, or
                register for free cloud backup.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <GuestAppLink
                  location="closing"
                  className="inline-flex h-10 items-center justify-center rounded-md bg-brand px-5 text-sm font-medium text-brand-foreground transition-[transform,opacity] duration-150 hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
                >
                  Try offline, no account
                </GuestAppLink>
                <a
                  href={APP_SIGNUP_URL}
                  className="inline-flex h-10 items-center justify-center rounded-md border border-border-strong bg-background px-5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-accent focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
                >
                  Create free cloud account
                </a>
              </div>
            </div>
          </div>
        </div>
      </SectionReveal>
      <HairlineReveal />
    </Section>
  );
}

const FAQ: { q: string; a: string }[] = [
  {
    q: "Is it free?",
    a: "Yes. Guest mode is free, needs no account, and includes tasks, habits, focus, and a local calendar. Cloud accounts are free too. Premium is an optional paid tier for hosted extras like realtime device mirroring and background calendar sync. The app is open source under AGPL-3.0.",
  },
  {
    q: "Do I need an account?",
    a: "No. Guest mode is open to everyone and keeps your tasks, habits, focus sessions, and calendar on your device. You can also connect CalDAV locally or self-host via Docker. A cloud account is only needed for Kagelin cloud sync, Google/Outlook calendar sync, and hosted push reminders.",
  },
  {
    q: "Is it ready to use today?",
    a: "Yes. Guest mode is open to everyone without an account, free encrypted cloud accounts are open for registration, and single-container Docker self-hosting (with SQLite, two-way CalDAV, and ntfy/webhook push) is live ahead of the 1.0 release.",
  },
  {
    q: "Is my data private?",
    a: "Your data is yours. Guest mode keeps it on your device. With a registered account, task, habit, and event content is encrypted on your device before sync, so we can't read it. Dates, priorities, and completion stay legible so reminders keep working, and your account's existence, email, and item count are never covered. You can also back up to a WebDAV server you own (Nextcloud, Synology), and leave anytime with a portable ZIP export or standard .ics files.",
  },
];

function SustainabilityAndFaqChapter() {
  return (
    <Section
      id="faq"
      className="scroll-mt-16 pt-11 md:pt-20"
    >
      <SectionReveal className="pb-11 md:pb-20">
        <div className="grid grid-cols-1 items-start gap-8 md:gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="type-kicker text-brand-text">05 / SUSTAINABILITY</p>
            <h2 className="mt-4 text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-foreground md:text-4xl">
              How Kagelin sustains itself
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Kagelin is free and open source, and the app stays that way. The
              part that costs real money to run is the hosted layer. Premium is
              an optional subscription for hosted extras; if you run your own copy
              or use guest mode, you never touch it.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              You can also support development directly:
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="https://github.com/sponsors/Achyuth072"
                target="_blank"
                rel="noopener noreferrer"
                className="type-ui inline-flex h-9 items-center gap-2 rounded-md border border-border-strong bg-card px-4 text-foreground transition-colors duration-150 hover:bg-accent focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
              >
                <GitHubIcon />
                GitHub Sponsors
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="type-kicker text-muted-foreground">QUESTIONS</p>
            <FaqAccordion items={FAQ} />
          </div>
        </div>
      </SectionReveal>
      <HairlineReveal />
    </Section>
  );
}

function ClosingStatement() {
  return (
    <Section className="py-11 md:py-20">
      <SectionReveal>
        <div className="flex flex-col justify-between gap-6 rounded-xl border border-border bg-card px-5 py-8 sm:gap-8 sm:px-6 sm:py-10 md:flex-row md:items-end md:px-10 md:py-12">
          <div className="max-w-xl">
            <p className="type-kicker text-muted-foreground">READY WHEN YOU ARE</p>
            <h2 className="mt-3 text-[clamp(1.75rem,4vw,3.25rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-balance text-foreground sm:mt-4">
              Work quietly. Start in two seconds.
            </h2>
          </div>

          <div className="flex w-full flex-col items-start gap-2.5 sm:w-auto md:items-end">
            <GuestAppLink
              location="closing"
              className="inline-flex h-11 w-full items-center justify-center rounded-md bg-brand px-6 text-sm font-medium text-brand-foreground transition-[transform,opacity] duration-150 hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:w-auto"
            >
              Open Kagelin
            </GuestAppLink>
            <p className="font-mono text-[11px] text-muted-foreground">
              No account required
            </p>
          </div>
        </div>
      </SectionReveal>
    </Section>
  );
}
