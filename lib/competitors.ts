import type { FaqItem } from "@/components/FaqAccordion";

export const LAST_VERIFIED_DATE = "2026-12-26";
export const LAST_VERIFIED_LABEL = "December 26, 2026";
export const HOSTED_CLOUD_PRICING_FOOTNOTE =
  "* Hosted cloud accounts are free today; optional low-cost paid plans (realtime mirroring & background sync) are planned to cover hosting costs. Offline guest mode, local importers, and AGPL-3.0 self-hosting remain free forever.";

export const KAGELIN_CLOUD_PRIVACY_CAVEAT =
  "Honest boundary: to keep reminders, sorting, and sign-in working, Kagelin Cloud still sees schedule dates, priorities, durations, recurrence rules, item counts, and your account email. Optional Google, Outlook, or CalDAV calendar sync also keeps synced items readable on that external provider.";

export const COMPETITOR_SLUGS = [
  "todoist",
  "ticktick",
  "microsoft-to-do",
  "google-tasks",
  "loop-habit-tracker",
  "sunsama",
] as const;

export type CompetitorSlug = (typeof COMPETITOR_SLUGS)[number];

export interface ComparisonRow {
  dimension: string;
  competitor: string;
  kagelin: string;
}

export interface MigrationMapping {
  source: string;
  target: string;
}

export interface MigrationStep {
  step: string;
  title: string;
  body: string;
}

export interface QuickSpec {
  label: string;
  value: string;
}

export interface CompetitorProfile {
  slug: CompetitorSlug;
  name: string;
  shortLabel: string;
  tagline: string;
  website: string;
  category: string;
  lastVerified: string;
  lastVerifiedLabel: string;
  sources: readonly string[];
  meta: {
    title: string;
    description: string;
  };
  hero: {
    kicker: string;
    h1: string;
    tldr: string;
    specs: readonly QuickSpec[];
    subtitle: string;
    primaryCtaLabel: string;
  };
  whySwitch: readonly {
    title: string;
    body: string;
    techSpec: string;
  }[];
  comparisonRows: readonly ComparisonRow[];
  privacyComparison: {
    headline: string;
    summary: string;
    competitorHeading: string;
    competitorPoints: readonly string[];
    kagelinHeading: string;
    kagelinPoints: readonly string[];
    honestCaveat: string;
  };
  whoShouldChoose: {
    kagelinTitle: string;
    kagelinPoints: readonly string[];
    kagelinSummary: string;
    competitorTitle: string;
    competitorPoints: readonly string[];
    competitorSummary: string;
  };
  migration: {
    headline: string;
    summary: string;
    supportsDirectImport: boolean;
    directFormatLabel: string;
    steps: readonly MigrationStep[];
    mappedItems: readonly MigrationMapping[];
    relatedGuide?: {
      href: string;
      label: string;
      description: string;
    };
  };
  faqs: readonly FaqItem[];
}

export const SHIPPED_IMPORTERS = [
  { name: "Todoist", formats: "CSV / ZIP backup" },
  { name: "TickTick", formats: "Backup CSV" },
  { name: "Microsoft To Do", formats: "Ephemeral OAuth, Graph JSON, Outlook CSV" },
  { name: "Google Tasks", formats: "OAuth or Takeout JSON" },
  { name: "Loop Habit Tracker", formats: ".db SQLite backup (sql.js WASM)" },
  { name: "iCalendar", formats: ".ics (RFC 5545)" },
] as const;

export const COMPETITORS: Record<CompetitorSlug, CompetitorProfile> = {
  todoist: {
    slug: "todoist",
    name: "Todoist",
    shortLabel: "Paywall-free, offline-first & E2EE",
    tagline: "Open-source Todoist alternative with no account wall or paywalls",
    website: "todoist.com",
    category: "Task & daily planning",
    lastVerified: LAST_VERIFIED_DATE,
    lastVerifiedLabel: LAST_VERIFIED_LABEL,
    sources: [
      "todoist.com/pricing",
      "todoist.com/security",
      "todoist.com/privacy",
      "todoist.com/integrations/apps/habit-tracker",
    ],
    meta: {
      title: "Todoist Alternative | Kagelin (Offline-First & Open Source)",
      description:
        "Looking for an open-source Todoist alternative? Compare Kagelin vs Todoist: offline guest mode, client-side E2EE, habits, calendar timeblocking, single-container Docker, and local CSV/ZIP import.",
    },
    hero: {
      kicker: "ALTERNATIVE / TODOIST",
      h1: "An open-source Todoist alternative without paywalls or an account wall.",
      tldr: "Todoist is great for team collaboration and fast natural-language capture, but it locks calendar layouts, task durations, and unlimited projects behind Pro ($5/mo yearly). Kagelin gives solo users unlimited projects, habits, 15-minute timeblocking, and a focus timer offline in the browser, with optional on-device encryption and Docker self-hosting.",
      specs: [
        { label: "Local first", value: "Browser IndexedDB (?start=guest)" },
        { label: "Encryption", value: "libsodium XChaCha20-Poly1305" },
        { label: "Self-host", value: "Docker + node:sqlite (~45-80 MB RAM)" },
        { label: "Import", value: "Todoist CSV or ZIP (in-browser)" },
      ],
      subtitle:
        "Drop a Todoist CSV or ZIP backup straight into your browser: projects, priorities, subtasks, and recurring rules stay intact.",
      primaryCtaLabel: "Try Kagelin offline (no account)",
    },
    whySwitch: [
      {
        title: "No paywall on projects, calendar views, or durations",
        body: "Todoist's free Beginner plan limits you to 5 personal projects and holds back Calendar views, Table layouts, task durations, and custom reminders for Pro. Kagelin includes all of those from day one, including Loop-style habits and Pomodoro focus.",
        techSpec:
          "Verified Dec 2026: Todoist Beginner caps at 5 personal projects, 3 filters & 1 calendar; Pro is $5/mo yearly ($7/mo monthly).",
      },
      {
        title: "Try the workspace without creating an account",
        body: "Todoist requires signing up before you can organize tasks. Kagelin opens directly in guest mode so your data lives locally in your browser from the first click.",
        techSpec:
          "Entry: ?start=guest writes directly to client-side IndexedDB with zero server calls.",
      },
      {
        title: "Device-side encryption instead of provider-held cloud keys",
        body: "Todoist encrypts data on its cloud servers, which means Todoist holds the keys and runs analytics cookies and AI sub-processors under its privacy policy. Kagelin lets your device encrypt task titles and notes before sync ever touches a server.",
        techSpec:
          "Todoist: TLS + server-managed cloud encryption, GA/Datadog telemetry, 90d backup retention. Kagelin: libsodium client-side E2EE.",
      },
      {
        title: "Run your own server in one container",
        body: "Todoist is closed-source SaaS with no self-hosted option. Kagelin publishes its full source under AGPL-3.0 and runs in a single Docker container backed by SQLite, alongside two-way CalDAV and WebDAV backups.",
        techSpec:
          "Image: AGPL-3.0 single container (Hono + node:sqlite, ~45-80 MB idle RAM) + CalDAV VEVENT/VTODO.",
      },
    ],
    comparisonRows: [
      {
        dimension: "Pricing & caps",
        competitor:
          "Free Beginner (5 personal projects, 3 filters, 1 calendar); Pro $5/mo yearly or $7/mo monthly; Business $8-$10/user/mo",
        kagelin:
          "Free* & open source (AGPL-3.0): guest mode, importers, and self-hosting stay free; hosted cloud sync is free today*",
      },
      {
        dimension: "Account & offline mode",
        competitor: "Account required; cloud-first with offline cache",
        kagelin:
          "No account required (?start=guest); works offline in browser IndexedDB",
      },
      {
        dimension: "Encryption (E2EE)",
        competitor: "TLS & AES-256 at rest on cloud servers (Todoist holds keys)",
        kagelin:
          "Optional client-side E2EE via libsodium (XChaCha20-Poly1305) before upload",
      },
      {
        dimension: "Privacy & tracking",
        competitor:
          "Google Analytics (90d cookies), Datadog, ad/analytics cookies, AI providers, 90d backup retention after deletion",
        kagelin:
          "Telemetry off by default; zero ads or analytics cookies in the app; content encrypted on-device before sync",
      },
      {
        dimension: "Self-hosting",
        competitor: "Not available (closed-source cloud SaaS)",
        kagelin:
          "Single-container Docker + node:sqlite (~45-80 MB idle RAM) + WebDAV backup",
      },
      {
        dimension: "Calendar & timeblocking",
        competitor: "Calendar layout & task durations require Pro",
        kagelin:
          "Free Year/Month/Week/Day views, proportional timeline, capacity readout, 15-min drag-to-timeblock, Google/Outlook + CalDAV sync",
      },
      {
        dimension: "Habit tracking",
        competitor:
          "Recurring tasks or Habit Tracker add-on (writes streaks inside task descriptions)",
        kagelin:
          "Built-in Yes/No & Measurable habits with exponential scoring and Rest Seasons",
      },
      {
        dimension: "Focus timer",
        competitor: "Not built in (requires third-party integrations)",
        kagelin:
          "Built-in Pomodoro / Deep Work timer with PiP, Wake Lock, and Web Push / ntfy",
      },
      {
        dimension: "Portability & export",
        competitor: "CSV/ZIP templates; automatic daily backups on Pro",
        kagelin:
          "Encrypted ZIP, JSON BackupData v2, Todoist CSV, Loop .db, and .ics anytime",
      },
    ],
    privacyComparison: {
      headline: "Cloud convenience vs. client-side ownership",
      summary:
        "Todoist's security practices are solid for a standard cloud SaaS, but its servers still hold your encryption keys. Kagelin separates the interface from the server so you choose between local-only storage, zero-knowledge content sync, or self-hosting.",
      competitorHeading: "How Todoist handles your data",
      competitorPoints: [
        "Provider-held keys: Data is encrypted in transit (TLS) and at rest on AWS/Azure/GCP, meaning Todoist systems can read task text.",
        "Analytics & cookies: Privacy policy (Aug 27, 2026) discloses Google Analytics (90-day cookies), Datadog diagnostics, and advertising/analytics cookies.",
        "AI & deletion window: Uses third-party AI service providers for AI features (stating no model training) and retains encrypted backups up to 90 days after deletion.",
      ],
      kagelinHeading: "How Kagelin protects your data",
      kagelinPoints: [
        "Guest mode stays local: Tasks, habits, and focus logs stay strictly inside your browser's IndexedDB unless you create a sync account.",
        "On-device libsodium E2EE: When syncing, task titles, notes, habit names, projects, and events are sealed with XChaCha20-Poly1305 using a passphrase Kagelin never receives.",
        "No ad-tech or unsolicited telemetry: Zero ad networks, zero analytics cookies in the app, zero AI features, and opt-in-only anonymized usage counts.",
      ],
      honestCaveat: KAGELIN_CLOUD_PRIVACY_CAVEAT,
    },
    whoShouldChoose: {
      kagelinTitle: "Who Kagelin is best for",
      kagelinPoints: [
        "Solo builders and power users who want tasks, habits, calendar timeblocking, and Pomodoro focus in one tool",
        "People hitting Todoist's 5-project Beginner cap or Pro calendar paywall",
        "Privacy-minded users who want offline IndexedDB storage or client-side libsodium encryption",
        "Self-hosters looking for a lightweight single-container Docker + SQLite workspace",
      ],
      kagelinSummary:
        "Choose Kagelin if you run your own daily system and want zero account walls, zero feature paywalls, and open source code.",
      competitorTitle: "Who should stay on Todoist",
      competitorPoints: [
        "Teams needing shared workspaces, assigned tasks, comments, and admin billing",
        "Users who rely on native iOS/Android/desktop store apps rather than an installable PWA",
        "People heavily using Todoist's AI Ramble voice capture or deep Zapier/Slack/email workflows",
        "Users who prefer Todoist Karma and rich NLP across shared projects",
      ],
      competitorSummary:
        "Stay on Todoist if multi-user collaboration, native mobile/desktop binaries, or team integrations drive your workflow.",
    },
    migration: {
      headline: "Move your Todoist projects in your browser",
      summary:
        "Export a project CSV or full account ZIP backup from Todoist, then drop it directly into Kagelin. Parsing runs locally in your browser with a full preview before anything saves.",
      supportsDirectImport: true,
      directFormatLabel: "Todoist CSV or ZIP backup",
      steps: [
        {
          step: "01",
          title: "Export from Todoist",
          body: "In Todoist, download a full account backup ZIP from Account Settings or export any individual project as CSV.",
        },
        {
          step: "02",
          title: "Open Settings → Import & Export → Todoist in Kagelin",
          body: "Launch Kagelin in guest mode (?start=guest) or your encrypted account and select the Todoist card.",
        },
        {
          step: "03",
          title: "Preview and confirm",
          body: "Review mapped projects, priorities, subtasks, and recurrence rules in the preview dialog before committing.",
        },
      ],
      mappedItems: [
        {
          source: "Projects & sections",
          target: "Kagelin projects (with section context preserved)",
        },
        {
          source: "Priorities (P1-P4)",
          target: "Exact P1-P4 priority levels",
        },
        {
          source: "Subtasks & comments/notes",
          target: "Depth-1 native steps and sanitized task descriptions",
        },
        {
          source: "Dates, deadlines & recurrence",
          target: "Separate do_date / due_date + Strict or Flexible recurrence",
        },
      ],
    },
    faqs: [
      {
        q: "Can I import my Todoist tasks into Kagelin without creating an account?",
        a: "Yes. Click 'Try Kagelin offline', open Settings → Import & Export → Todoist, and drop your Todoist CSV or ZIP backup. Everything parses locally in your browser and stores in IndexedDB.",
      },
      {
        q: "Does Kagelin support Todoist-style recurring tasks and natural-language dates?",
        a: "Yes. Kagelin supports multi-token natural-language quick capture with inline preview chips for tasks, events (>e with duration and recurrence), and habits (>h), and imports both Strict (schedule-anchored) and Flexible (completion-anchored, like Todoist's 'every!') recurrence rules.",
      },
      {
        q: "Does Kagelin charge for calendar views, reminders, or more than 5 projects?",
        a: "No. Unlimited projects, Year/Month/Week/Day calendar views, 15-minute drag-to-timeblock, habits, and reminders are all included free in guest mode and self-hosted Docker. Hosted cloud accounts are free during public beta, with low-cost plans planned once stable to cover server costs.",
      },
      {
        q: "Should teams switch from Todoist to Kagelin?",
        a: "Not right now. Kagelin is built for solo personal productivity and single-owner self-hosting; it does not have shared team workspaces or multi-user task assignment.",
      },
    ],
  },

  ticktick: {
    slug: "ticktick",
    name: "TickTick",
    shortLabel: "Open-source, E2EE & uncapped habits",
    tagline:
      "Open-source TickTick alternative with unlimited habits, E2EE, and Docker self-hosting",
    website: "ticktick.com",
    category: "Tasks, habits, calendar & Pomodoro",
    lastVerified: LAST_VERIFIED_DATE,
    lastVerifiedLabel: LAST_VERIFIED_LABEL,
    sources: [
      "ticktick.com/upgrade",
      "ticktick.com/about/security",
      "ticktick.com/about/privacy",
      "help.ticktick.com",
    ],
    meta: {
      title: "TickTick Alternative | Kagelin (Open Source, E2EE & Self-Hosted)",
      description:
        "Compare Kagelin vs TickTick: uncapped habits with Rest Seasons, 15-minute calendar timeblocking, client-side E2EE, single-container Docker self-hosting, and direct TickTick CSV import.",
    },
    hero: {
      kicker: "ALTERNATIVE / TICKTICK",
      h1: "An open-source TickTick alternative with client-side encryption and no list or habit caps.",
      tldr: "TickTick puts tasks, habits, Pomodoro, and calendars in one place, but limits free users to 9 lists and 5 habits while locking timeline views behind Premium ($49.99/yr) on closed cloud servers. Kagelin gives you that same unified daily workbench under AGPL-3.0 with unlimited habits, Rest Seasons, on-device encryption, and Docker self-hosting.",
      specs: [
        { label: "Local first", value: "Browser IndexedDB (?start=guest)" },
        { label: "Encryption", value: "libsodium E2EE (zero plaintext content)" },
        { label: "Habits", value: "Uncapped + Rest Seasons" },
        { label: "Import", value: "TickTick CSV (RFC 4180 in-browser)" },
      ],
      subtitle:
        "Drop your TickTick backup CSV into Kagelin's in-browser importer: folders, lists, priorities, checklist items, and recurrence carry over locally.",
      primaryCtaLabel: "Try Kagelin offline (no account)",
    },
    whySwitch: [
      {
        title: "No caps on lists, habits, checklists, or calendar views",
        body: "TickTick's free tier stops you at 9 lists, 99 tasks per list, 5 habits, and 19 checklist steps unless you pay $49.99/year for Premium. Kagelin removes all list, task, habit, and calendar view limits.",
        techSpec:
          "Verified Dec 2026: TickTick Free caps at 9 lists, 99 tasks/list, 5 habits, 19 subtasks; Premium is $49.99/yr (ticktick.com/upgrade).",
      },
      {
        title: "On-device encryption instead of server-readable logs and AI",
        body: "TickTick encrypts connections and AWS storage under provider-held keys, collects background location if location reminders are enabled, and uses third-party AI providers on AI features. Kagelin encrypts synced content on your device and includes zero AI tools.",
        techSpec:
          "TickTick (privacy Jul 9, 2026): US AWS servers, no client-side E2EE, 90d deletion backup retention. Kagelin: libsodium XChaCha20-Poly1305.",
      },
      {
        title: "Open guest mode with zero signup friction",
        body: "You can open Kagelin, import your TickTick CSV, and run your day immediately in your browser without creating a cloud account first.",
        techSpec:
          "Local IndexedDB persistence + optional encrypted ZIP or JSON BackupData v2 exports anytime.",
      },
      {
        title: "Auditable AGPL-3.0 code and single-container Docker",
        body: "TickTick is proprietary software that cannot leave its cloud. Kagelin lets you read every line of source code and run the entire backend inside one lightweight Docker container.",
        techSpec:
          "Stack: AGPL-3.0 Next.js + Hono + node:sqlite (~45-80 MB idle RAM) + CalDAV & WebDAV.",
      },
    ],
    comparisonRows: [
      {
        dimension: "Pricing & caps",
        competitor:
          "Free capped (9 lists, 99 tasks/list, 5 habits, 19 checklist items); Premium $49.99/yr (ticktick.com/upgrade)",
        kagelin:
          "Free* & open source (AGPL-3.0): unlimited projects, tasks, habits & calendar views; hosted cloud sync is free today*",
      },
      {
        dimension: "Account & offline mode",
        competitor: "Account required for full cross-device sync",
        kagelin:
          "No account required (?start=guest); full local-first IndexedDB storage",
      },
      {
        dimension: "Encryption (E2EE)",
        competitor:
          "SSL & encryption at rest on US AWS servers (server holds keys)",
        kagelin:
          "Optional client-side libsodium E2EE; Postgres rejects plaintext content on encrypted accounts",
      },
      {
        dimension: "Privacy & data collection",
        competitor:
          "Usage logs, background location (when enabled), third-party AI on AI features, 90d deletion retention",
        kagelin:
          "Telemetry off by default; zero AI tools or location tracking; guest mode stays in browser IndexedDB",
      },
      {
        dimension: "Self-hosting",
        competitor: "Not available (closed-source proprietary service)",
        kagelin:
          "Single-container Docker + node:sqlite (~45-80 MB idle RAM) + WebDAV backup",
      },
      {
        dimension: "Habits & streak forgiveness",
        competitor: "Built-in habits (5 on Free, 299 on Premium)",
        kagelin:
          "Uncapped Yes/No & Measurable habits with Loop exponential math + Rest Seasons",
      },
      {
        dimension: "Calendar & timeblocking",
        competitor: "Full calendar, timeline views & Google sync require Premium",
        kagelin:
          "Free Year/Month/Week/Day views, 15-min drag-to-timeblock, Google/Outlook + CalDAV",
      },
      {
        dimension: "Focus timer",
        competitor: "Built-in Pomodoro & Pomo white noise",
        kagelin:
          "Built-in Pomodoro / Deep Work timer with habit binding, PiP, Wake Lock, and server-anchored sync",
      },
      {
        dimension: "Source license & export",
        competitor: "Proprietary; CSV backup export",
        kagelin:
          "AGPL-3.0; exports encrypted ZIP, JSON, Todoist CSV, Loop .db, and .ics",
      },
    ],
    privacyComparison: {
      headline: "Unified workspace without closed servers or AI telemetry",
      summary:
        "Like most cloud productivity suites, TickTick holds the keys to your stored tasks on US AWS servers. Kagelin replaces server trust with browser-local storage or zero-knowledge content encryption.",
      competitorHeading: "How TickTick handles your data",
      competitorPoints: [
        "Server-readable cloud storage: Uses SSL and encrypted AWS storage, but without client-side zero-knowledge encryption.",
        "Location & AI sub-processors: Privacy policy (Jul 9, 2026) covers location reminders data and third-party AI providers for AI features.",
        "Post-deletion retention: Deleted data can persist in server backups for up to 90 days.",
      ],
      kagelinHeading: "How Kagelin protects your data",
      kagelinPoints: [
        "No account needed to try: Guest mode stores all lists, habits, and timer runs locally inside IndexedDB.",
        "On-device content sealing: Registered accounts encrypt titles, notes, habit names, and calendar titles with libsodium before upload; database mutations bind ciphertext to your account and record.",
        "Zero AI & zero background tracking: No AI pipelines touch your tasks, no location data is collected, and anonymous usage telemetry is off unless you opt in.",
      ],
      honestCaveat: KAGELIN_CLOUD_PRIVACY_CAVEAT,
    },
    whoShouldChoose: {
      kagelinTitle: "Who Kagelin is best for",
      kagelinPoints: [
        "Users who love TickTick's tasks + habits + calendar + Pomodoro combination but want open-source, E2EE ownership",
        "People hitting TickTick's 5-habit or 9-list free limit who do not want another annual subscription",
        "Habit trackers who prefer exponential Loop-style scoring and Rest Seasons over brittle daily streak resets",
        "Self-hosters wanting a single lightweight Docker container with CalDAV and ntfy/Webhook alerts",
      ],
      kagelinSummary:
        "Choose Kagelin if you want TickTick's unified daily workbench without closed servers, subscription caps, or plaintext cloud storage.",
      competitorTitle: "Who should stay on TickTick",
      competitorPoints: [
        "Users who rely on native iOS, Android, Windows, and macOS apps with desktop widgets",
        "People who actively use TickTick's built-in Eisenhower Matrix or AI Assistant / voice capture",
        "Groups sharing lists with up to 29 members inside TickTick Premium",
        "Users who want built-in Pomodoro ambient white noise tracks",
      ],
      competitorSummary:
        "Stay on TickTick if you need native mobile/desktop widgets, shared multi-user lists, or TickTick's Eisenhower Matrix and AI tools.",
    },
    migration: {
      headline: "Import your TickTick CSV backup locally",
      summary:
        "Kagelin's TickTick importer parses multi-line RFC 4180 CSV backups right in your browser, normalizing all-day dates, inverting priority scales cleanly, and keeping folders and subtasks organized.",
      supportsDirectImport: true,
      directFormatLabel: "TickTick backup CSV",
      steps: [
        {
          step: "01",
          title: "Generate a TickTick CSV backup",
          body: "In the TickTick web app, open Settings → Account → Backup & Import and export a CSV backup of your tasks and lists.",
        },
        {
          step: "02",
          title: "Open Settings → Import & Export → TickTick",
          body: "Open Kagelin as a guest (?start=guest) or signed-in user and select the TickTick CSV card.",
        },
        {
          step: "03",
          title: "Choose completed-task handling & commit",
          body: "Preview detected folders, tasks, checklist items, and recurrence rules; toggle completed tasks and confirm.",
        },
      ],
      mappedItems: [
        {
          source: "Folders & lists",
          target: "Kagelin projects formatted cleanly (Folder / List)",
        },
        {
          source: "Priorities (0 / 1 / 3 / 5)",
          target: "Mapped accurately to Kagelin P4-P1 priorities",
        },
        {
          source: "Checklist items & subtasks",
          target: "Native depth-1 task steps (with breadcrumb context for deeper trees)",
        },
        {
          source: "Start / due dates & RRULEs",
          target: "Mapped to do_date / due_date (timezone-safe) + recurring rules",
        },
      ],
    },
    faqs: [
      {
        q: "What is the best open-source alternative to TickTick?",
        a: "Kagelin is an AGPL-3.0 open-source alternative to TickTick that unifies tasks, habits, calendar timeblocking, and a Pomodoro focus timer in one offline-first workspace with optional client-side E2EE and single-container Docker self-hosting.",
      },
      {
        q: "Does Kagelin import TickTick's priorities, checklist items, and recurring tasks?",
        a: "Yes. Kagelin's in-browser TickTick CSV parser maps TickTick's 0/1/3/5 priorities to P4-P1, disambiguates checklist items vs. text notes, converts Start/Due dates without timezone drift, and imports RFC 5545 RRULE recurrences.",
      },
      {
        q: "Does Kagelin cap how many habits or lists I can create?",
        a: "No. Unlike TickTick's free tier (5 habits, 9 lists), Kagelin places no caps on projects, tasks, or habits in guest mode, self-hosted Docker, or hosted cloud accounts (free during public beta, with low-cost plans planned once stable to cover hosting costs).",
      },
      {
        q: "Can I self-host Kagelin as a TickTick replacement?",
        a: "Yes. Kagelin distributes a single-container Docker image backed by SQLite (~45-80 MB idle RAM) with Web Push, ntfy/Webhook notifications, and two-way CalDAV sync.",
      },
    ],
  },

  "microsoft-to-do": {
    slug: "microsoft-to-do",
    name: "Microsoft To Do",
    shortLabel: "June 30, 2027 retirement & E2EE alternative",
    tagline:
      "Private, offline-first Microsoft To Do alternative ahead of the June 30, 2027 retirement",
    website: "to-do.office.com",
    category: "Personal task management",
    lastVerified: LAST_VERIFIED_DATE,
    lastVerifiedLabel: LAST_VERIFIED_LABEL,
    sources: [
      "support.microsoft.com/en-us/planner/to-do-to-planner",
      "microsoft.com/en-us/microsoft-365/planner/microsoft-planner-business-plans-and-pricing",
      "microsoft.com/en-us/privacy/privacystatement",
    ],
    meta: {
      title:
        "Microsoft To Do Alternative (June 30, 2027 Retirement) | Kagelin",
      description:
        "Microsoft To Do retires June 30, 2027 with Planner restricted to enterprise accounts. Compare privacy, encryption, and migrate lists, steps, and due dates into Kagelin in your browser.",
    },
    hero: {
      kicker: "ALTERNATIVE / MICROSOFT TO DO",
      h1: "A private, offline-first Microsoft To Do alternative before the June 30, 2027 retirement.",
      tldr: "All standalone Microsoft To Do apps shut down on June 30, 2027: Microsoft Planner replaces it only for Work/School accounts (without automatic list migration), leaving personal Microsoft accounts with no replacement. Kagelin lets you import your lists in-browser with no account required, and protects your tasks with device-only storage or client-side encryption instead of Microsoft-managed keys.",
      specs: [
        { label: "Sunset date", value: "MS To Do retires Jun 30, 2027" },
        { label: "Privacy", value: "Local IndexedDB + libsodium E2EE" },
        { label: "OAuth hygiene", value: "10-min ephemeral cookie, never saved" },
        { label: "Import formats", value: "OAuth / Graph JSON / Outlook CSV" },
      ],
      subtitle:
        "Bring lists, checklist steps, due dates, and completion history over in two minutes, or follow our dedicated step-by-step migration guide.",
      primaryCtaLabel: "Open Kagelin & import now (no account)",
    },
    whySwitch: [
      {
        title: "Microsoft To Do shuts down June 30, 2027, and Planner skips personal users",
        body: "All standalone To Do apps stop working on June 30, 2027. Microsoft points organizations to Microsoft Planner, a paid enterprise web/Teams tool with no automatic migration, while personal Microsoft 365 accounts get no replacement app.",
        techSpec:
          "Verified Dec 2026: Planner Plan 1 ($10/user/mo), Plan 3 ($30/user/mo) & Copilot ($30/user/mo) billed yearly; Web/Teams only, no Win/Mac offline app.",
      },
      {
        title: "Your tasks belong on your device, not a Microsoft Exchange mailbox",
        body: "Microsoft To Do stores every task inside Exchange Online tied to a mandatory Microsoft account. With Kagelin guest mode, your lists live strictly inside your browser's local database with no Microsoft login required.",
        techSpec:
          "Kagelin guest mode: 100% browser IndexedDB (?start=guest); optional Docker + node:sqlite (~45-80 MB idle RAM).",
      },
      {
        title: "True client-side encryption vs. Microsoft Privacy Statement & admin access",
        body: "Microsoft holds the encryption keys to To Do and Planner data on its servers. Consumer accounts fall under Microsoft's Privacy Statement covering telemetry, personalization, and ad policies, while work accounts expose data to company IT admins; Kagelin encrypts task text on your device before sync.",
        techSpec:
          "MS: Provider-managed keys + Exchange/Entra telemetry & org eDiscovery. Kagelin: libsodium XChaCha20-Poly1305 ciphertext only on server.",
      },
      {
        title: "Ephemeral import without leaving tokens behind",
        body: "If you use Kagelin's one-click Microsoft OAuth importer, it requests read-only task access, pulls your lists, and discards the token immediately instead of holding long-lived refresh tokens.",
        techSpec:
          "Scope: Tasks.Read only, held in a short-lived HttpOnly cookie during fetch and purged; Graph JSON & Outlook CSV need zero OAuth.",
      },
    ],
    comparisonRows: [
      {
        dimension: "Product lifecycle",
        competitor:
          "Retires June 30, 2027 (Planner is Work/School-only; no personal replacement)",
        kagelin: "Active AGPL-3.0 open-source app with portable exports & Docker",
      },
      {
        dimension: "Pricing & account",
        competitor:
          "To Do free (requires MS account); Planner business plans $10-$30/user/mo",
        kagelin:
          "Free* & open source (AGPL-3.0): works offline with no account (?start=guest); hosted cloud sync is free today*",
      },
      {
        dimension: "Encryption (E2EE)",
        competitor:
          "Microsoft-held keys in Exchange Online / M365 (not zero-knowledge E2EE)",
        kagelin:
          "Optional client-side libsodium E2EE before data leaves your device",
      },
      {
        dimension: "Privacy & data collection",
        competitor:
          "Consumer accounts governed by Microsoft Privacy Statement (telemetry, personalization, ads outside docs/mail); work accounts allow org admin/eDiscovery access",
        kagelin:
          "Telemetry off by default; zero ad profiling or behavioral telemetry; task/habit text unreadable by Kagelin servers",
      },
      {
        dimension: "Self-hosting",
        competitor: "Not available (Microsoft cloud only)",
        kagelin: "Single-container Docker + node:sqlite (~45-80 MB idle RAM)",
      },
      {
        dimension: "Lists, steps & daily ritual",
        competitor: "Lists, checklist steps, My Day, importance stars",
        kagelin:
          "Projects, native steps, Today/Day Cut ritual, P1-P4 priorities, Board + List views",
      },
      {
        dimension: "Habits, calendar & focus",
        competitor: "Tasks only (separate from Outlook Calendar)",
        kagelin:
          "Built-in Loop-style habits, 15-min calendar timeblocking, Outlook/Google/CalDAV, Pomodoro",
      },
      {
        dimension: "Data export & exit",
        competitor: "Microsoft exports; no auto-migration into Planner",
        kagelin:
          "Encrypted ZIP, JSON BackupData v2, Todoist CSV, Loop .db, and .ics anytime",
      },
    ],
    privacyComparison: {
      headline: "Why Kagelin is strictly more private than Microsoft To Do",
      summary:
        "\"Free from Microsoft\" still means storing personal reminders inside Exchange Online under Microsoft-managed encryption keys, diagnostic telemetry, and account-wide privacy terms. Kagelin lets you move off Microsoft cloud completely.",
      competitorHeading: "Inside Microsoft To Do & Planner privacy",
      competitorPoints: [
        "Microsoft holds the decryption keys: Tasks live in Exchange Online / Microsoft 365 storage encrypted at rest under server-managed keys, not client-side zero-knowledge encryption.",
        "Telemetry, personalization & ad terms: While Microsoft excludes email and document contents from targeted ads, consumer accounts remain subject to Microsoft's diagnostic telemetry and cross-product personalization policies.",
        "Organization admin visibility: On Work or School accounts, tenant admins can inspect, retain, audit, or eDiscover task items.",
      ],
      kagelinHeading: "Inside Kagelin's privacy architecture",
      kagelinPoints: [
        "Zero-account offline mode: Run purely in browser IndexedDB (?start=guest) so no company, server, or Microsoft account sees your to-do list.",
        "Zero-knowledge content sync: Registered accounts seal titles, notes, steps, and habits locally with libsodium (XChaCha20-Poly1305) under a passphrase never sent to Kagelin.",
        "Transient migration tokens: Ephemeral Microsoft OAuth uses read-only Tasks.Read in a short-lived cookie and deletes it immediately, or use Graph JSON / Outlook CSV completely offline.",
      ],
      honestCaveat: KAGELIN_CLOUD_PRIVACY_CAVEAT,
    },
    whoShouldChoose: {
      kagelinTitle: "Who Kagelin is best for",
      kagelinPoints: [
        "Personal Microsoft To Do and Microsoft 365 Family users who lose their app on June 30, 2027",
        "Wunderlist-era users who want a fast, calm daily list without enterprise Planner overhead",
        "Privacy-conscious users leaving cloud mailboxes for IndexedDB, client-side E2EE, or Docker",
        "People who still want Outlook Calendar sync alongside habits and a Pomodoro timer",
      ],
      kagelinSummary:
        "Choose Kagelin if you want a permanent, private replacement for Microsoft To Do that stays fast offline and never locks you into an enterprise suite.",
      competitorTitle: "Who should stay in the Microsoft ecosystem",
      competitorPoints: [
        "Companies on Microsoft 365 Work or School licenses standardizing on Microsoft Planner",
        "Teams needing corporate project boards wired directly into Microsoft Teams and Entra ID",
        "Users whose main workflow depends on Flagged Emails inside a corporate Exchange tenant",
      ],
      competitorSummary:
        "Stay on Microsoft Planner if your company mandates Microsoft 365 enterprise governance and Teams integration.",
    },
    migration: {
      headline: "Three ways to migrate out of Microsoft To Do",
      summary:
        "Connect briefly with ephemeral read-only OAuth (never saved to a database), or import offline using a Microsoft Graph JSON file or classic Outlook CSV export.",
      supportsDirectImport: true,
      directFormatLabel: "Ephemeral OAuth, Graph JSON, or Outlook CSV",
      relatedGuide: {
        href: "/switch/microsoft-to-do",
        label: "Read the dedicated Microsoft To Do migration guide",
        description:
          "Detailed walkthrough of all three import methods, timezone drift protection, and field mapping.",
      },
      steps: [
        {
          step: "01",
          title: "Open Settings → Import & Export → Microsoft To Do",
          body: "Start in guest mode (?start=guest) or your Kagelin account and pick Microsoft To Do.",
        },
        {
          step: "02",
          title: "Pick OAuth, Graph JSON, or Outlook CSV",
          body: "Connect briefly with read-only Tasks.Read permission, or drop a local Graph JSON or Outlook CSV file completely offline.",
        },
        {
          step: "03",
          title: "Preview and commit with rollback safety",
          body: "Inspect mapped lists, steps, and dates (normalized to UTC midnight to prevent 1-day drift) before importing.",
        },
      ],
      mappedItems: [
        {
          source: "Task lists",
          target: "Kagelin projects (deduplicated on re-import)",
        },
        {
          source: "Checklist steps",
          target: "Native task steps with completion state preserved",
        },
        {
          source: "Due dates & completion history",
          target: "Timezone-safe due dates + Logbook completion history",
        },
        {
          source: "Notes & importance",
          target: "Sanitized task descriptions and P1-P4 priorities",
        },
      ],
    },
    faqs: [
      {
        q: "When is Microsoft To Do shutting down, and what replaces it?",
        a: "Microsoft announced that standalone Microsoft To Do apps across web, Windows, Mac, iOS, and Android retire on June 30, 2027. Work and school accounts are directed toward Microsoft Planner (enterprise/business-only, with Web/Teams experiences, no planned Windows/Mac desktop offline apps, and no automatic list migration), while personal Microsoft accounts (including Microsoft 365 Personal and Family) have no Planner access or direct replacement app.",
      },
      {
        q: "Is Kagelin more private than Microsoft To Do?",
        a: "Yes. Microsoft To Do requires a Microsoft account and stores your tasks inside Exchange Online with Microsoft-held encryption keys. Kagelin works offline in your browser with no account at all, and on synced accounts encrypts your task titles, notes, and lists on-device with libsodium before upload.",
      },
      {
        q: "Does Kagelin store my Microsoft OAuth tokens?",
        a: "No. For Microsoft To Do import, read-only access tokens are held transiently in a short-lived HttpOnly cookie and memory only for the fetch, then purged immediately and never written to database tables. File imports (Graph JSON or Outlook CSV) need zero OAuth.",
      },
      {
        q: "Can Kagelin still sync with my Outlook Calendar?",
        a: "Yes. Registered Kagelin accounts support bidirectional Google Calendar and Microsoft Outlook calendar sync alongside two-way CalDAV (VEVENT/VTODO) and .ics import/export.",
      },
    ],
  },

  "google-tasks": {
    slug: "google-tasks",
    name: "Google Tasks",
    shortLabel: "Standalone app, E2EE & Takeout / OAuth import",
    tagline:
      "Private, open-source Google Tasks alternative with offline guest mode, E2EE, and two-way Google Calendar sync",
    website: "support.google.com/tasks",
    category: "Personal task management",
    lastVerified: LAST_VERIFIED_DATE,
    lastVerifiedLabel: LAST_VERIFIED_LABEL,
    sources: [
      "support.google.com/tasks/answer/7675772",
      "support.google.com/tasks/answer/7675838",
      "support.google.com/tasks/answer/12132599",
      "policies.google.com/privacy",
      "support.google.com/gemini/answer/13594961",
    ],
    meta: {
      title: "Google Tasks Alternative | Kagelin (Private, Offline & Open Source)",
      description:
        "Outgrowing Google Tasks or moving off Google cloud? Compare Kagelin vs Google Tasks: privacy & encryption, standalone PWA, Kanban boards, habits, Pomodoro, and Takeout/OAuth import.",
    },
    hero: {
      kicker: "ALTERNATIVE / GOOGLE TASKS",
      h1: "A private, standalone Google Tasks alternative built as a real workspace.",
      tldr: "Google Tasks is convenient inside Gmail, but it has no standalone web app, lacks priorities or Kanban boards, and stores your lists on Google servers without consumer end-to-end encryption. Kagelin gives you an offline-first workspace with client-side encryption, habits, 15-minute timeblocking, and Pomodoro, while still letting you import Takeout JSON offline or sync Google Calendar.",
      specs: [
        { label: "Workspace", value: "Standalone PWA + Board & List views" },
        { label: "Privacy", value: "No Google Account · libsodium E2EE" },
        { label: "Zero-OAuth option", value: "Offline Google Takeout Tasks.json" },
        { label: "Self-host", value: "Docker + node:sqlite (~45-80 MB RAM)" },
      ],
      subtitle:
        "Import your lists privately via a local Google Takeout Tasks.json file with zero OAuth, or connect read-only Google OAuth when you prefer.",
      primaryCtaLabel: "Try Kagelin offline (no account)",
    },
    whySwitch: [
      {
        title: "A dedicated workspace instead of a cramped Gmail sidebar",
        body: "On desktop web, Google Tasks has no standalone app and lives tucked inside Calendar or the side panel of Gmail, Docs, and Drive. Kagelin runs as a dedicated, installable app with Board and List views, keyboard shortcuts, and quick capture.",
        techSpec:
          "Installable PWA with Board + List layouts, Vim navigation (j/k), and Cmd/Ctrl+K natural-language capture.",
      },
      {
        title: "Your to-dos stay out of Google's account and AI data boundary",
        body: "Google Tasks has no consumer end-to-end encryption: Google holds server keys, links activity to your Google Account ecosystem, and consumer Gemini Connected Apps prompts and retrieved items can face model training or human review depending on settings. Kagelin never touches AI models and encrypts synced text on your device.",
        techSpec:
          "Google Privacy (Dec 10, 2026) & Gemini notice vs. Kagelin local IndexedDB / libsodium XChaCha20-Poly1305 ciphertext.",
      },
      {
        title: "Priorities, flexible recurrence, habits, and focus built in",
        body: "Google Tasks stops subtasks and shared tasks from repeating, blocks moving recurring tasks across lists, and offers no priorities, habit tracker, or timer. Kagelin ships P1-P4 priorities, flexible recurrence, Loop-style habits with Rest Seasons, and Pomodoro focus.",
        techSpec:
          "Verified Dec 2026: Google Tasks limits subtasks & shared tasks from repeating (100k total / 20k open per list caps).",
      },
      {
        title: "Import offline via Takeout without ever granting OAuth",
        body: "Prefer not to link your Google account at all? Export your tasks once from Google Takeout and drop the JSON file directly into Kagelin's browser parser with zero network upload.",
        techSpec:
          "Supports offline Google Takeout Tasks.json in guest mode, or read-only ephemeral OAuth + bidirectional Calendar sync.",
      },
    ],
    comparisonRows: [
      {
        dimension: "Pricing & account",
        competitor: "Free, requires a Google Account (or Workspace)",
        kagelin:
          "Free* & open source (AGPL-3.0): offline guest mode (?start=guest) & self-hosting stay free; hosted cloud sync is free today*",
      },
      {
        dimension: "Web & offline experience",
        competitor:
          "Sidebar inside Google Calendar / Workspace; full offline mainly on mobile",
        kagelin:
          "Standalone offline-first web app & installable PWA backed by IndexedDB",
      },
      {
        dimension: "Encryption (E2EE)",
        competitor:
          "Encrypted in transit & at rest on Google servers (Google holds keys)",
        kagelin:
          "Optional client-side libsodium E2EE; Postgres rejects plaintext content on encrypted accounts",
      },
      {
        dimension: "Privacy & data collection",
        competitor:
          "Google Account activity & cross-service personalization; consumer Gemini/Connected Apps interactions can undergo training/human review; Workspace admin access",
        kagelin:
          "Telemetry off by default; zero ads or analytics cookies in app; zero AI training/human review; guest mode stays in browser IndexedDB",
      },
      {
        dimension: "Self-hosting",
        competitor: "Not available (Google cloud only)",
        kagelin:
          "Single-container Docker + node:sqlite (~45-80 MB idle RAM) + WebDAV backup",
      },
      {
        dimension: "Task depth & priorities",
        competitor:
          "Lists, 1-level subtasks, Starred sort, Deadline (no P1-P4 or Kanban)",
        kagelin:
          "Projects, Kanban Board + List views, P1-P4 priorities, Markdown notes & native steps",
      },
      {
        dimension: "Recurring task limits",
        competitor:
          "Subtasks & shared tasks cannot repeat; recurring tasks cannot switch lists",
        kagelin:
          "Strict (due-anchored) & Flexible (completion-anchored) recurrence across projects",
      },
      {
        dimension: "Calendar, habits & focus",
        competitor:
          "Shows tasks on Google Calendar; no habit tracker or Pomodoro timer",
        kagelin:
          "Proportional timeline, daily capacity, 15-min timeblocking, Google/Outlook/CalDAV sync, habit-bound focus & Pomodoro",
      },
      {
        dimension: "Portability & export",
        competitor: "Google Takeout JSON export",
        kagelin:
          "Encrypted ZIP, JSON BackupData v2, Todoist CSV, Loop .db, and .ics anytime",
      },
    ],
    privacyComparison: {
      headline: "Why Kagelin is strictly more private than Google Tasks",
      summary:
        "Even though Google states it does not use Drive, Gmail, or Workspace content to target ads, your Google Tasks still sit unencrypted-to-Google inside a single Google Account alongside activity logs and AI assistants. Kagelin isolates your task backlog from ad-tech, AI pipelines, and cloud account tracking.",
      competitorHeading: "Inside Google Tasks privacy",
      competitorPoints: [
        "No consumer E2EE: Tasks are encrypted in transit and at rest under Google-held keys (Workspace client-side encryption targets Docs/Gmail/Drive/Meet/Calendar, not Google Tasks).",
        "Account & AI exposure: Consumer activity settings link usage across Google services, and consumer Gemini / Connected Apps prompts, tool calls, and retrieved task actions can be reviewed by humans or used to train models depending on activity settings.",
        "Workspace admin visibility: On Google Workspace accounts, domain administrators govern retention, audit logs, and account access.",
      ],
      kagelinHeading: "Inside Kagelin's privacy architecture",
      kagelinPoints: [
        "Offline Takeout migration: Import Google Takeout Tasks.json locally in your browser without signing into Google or Kagelin.",
        "Client-side libsodium encryption: Synced task titles, notes, subtasks, and habits are encrypted on your device under a passphrase Kagelin never receives.",
        "Zero AI & minimal retention: No generative AI integrations scan your tasks, telemetry is off by default, and Google API imports follow Google's API Services Limited Use rules with transient cookies purged immediately.",
      ],
      honestCaveat: KAGELIN_CLOUD_PRIVACY_CAVEAT,
    },
    whoShouldChoose: {
      kagelinTitle: "Who Kagelin is best for",
      kagelinPoints: [
        "Google Tasks users who want a real standalone workspace with Kanban boards, P1-P4 priorities, and keyboard navigation",
        "De-Googling and privacy-conscious users moving to offline IndexedDB, client-side E2EE, or Docker self-hosting",
        "Users who want tasks, Loop-style habits, 15-minute timeblocking, and Pomodoro in one calm app",
        "People who still want two-way Google Calendar sync without keeping their task backlog inside Google Tasks",
      ],
      kagelinSummary:
        "Choose Kagelin if you have outgrown Google Tasks' sidebar workflow and want genuine privacy alongside optional Google Calendar sync.",
      competitorTitle: "Who should stay on Google Tasks",
      competitorPoints: [
        "Users whose workflow centers on turning Gmail emails, Google Chat messages, and Docs comments into tasks",
        "Google Workspace teams relying on shared Docs task assignments and automatic focus/DND calendar rules",
        "People who only want a tiny checklist inside the Gmail side panel",
      ],
      competitorSummary:
        "Stay on Google Tasks if one-click Gmail, Chat, and Google Docs side-panel capture is your main workflow.",
    },
    migration: {
      headline: "Import Google Tasks via offline Takeout JSON or OAuth",
      summary:
        "Choose full privacy by dropping a Google Takeout Tasks.json file straight into guest mode (zero Google OAuth needed), or pull lists directly with read-only OAuth.",
      supportsDirectImport: true,
      directFormatLabel: "Google Takeout Tasks.json or OAuth",
      steps: [
        {
          step: "01",
          title: "Pick Takeout JSON (offline) or Google OAuth",
          body: "Download Tasks.json from takeout.google.com for zero-OAuth local import, or use your Kagelin account to connect read-only Google Tasks OAuth.",
        },
        {
          step: "02",
          title: "Open Settings → Import & Export → Google Tasks",
          body: "Start in guest mode (?start=guest) or your account and choose Google Takeout or OAuth import.",
        },
        {
          step: "03",
          title: "Preview lists, subtasks & completed history",
          body: "Review mapped lists, subtasks, timezone-safe due dates, and toggle whether to include completed tasks before committing.",
        },
      ],
      mappedItems: [
        {
          source: "Task lists",
          target: "Kagelin projects (with existing project deduplication)",
        },
        {
          source: "Subtasks",
          target: "Native depth-1 steps (deeper trees preserved with breadcrumbs)",
        },
        {
          source: "Due dates & completion state",
          target: "Timezone-safe due dates + Logbook completion timestamps",
        },
        {
          source: "Task notes",
          target: "Preserved in Kagelin task descriptions",
        },
      ],
    },
    faqs: [
      {
        q: "Can I migrate from Google Tasks without giving Kagelin Google OAuth access?",
        a: "Yes. Export your tasks from Google Takeout (takeout.google.com) as Tasks.json and upload the file in Settings → Import & Export → Google Tasks. Everything parses locally in your browser, even in guest mode (?start=guest).",
      },
      {
        q: "Is Kagelin more private than Google Tasks?",
        a: "Yes. Google Tasks stores tasks on Google servers with Google-held encryption keys, ties into your Google Account ecosystem, and exposes consumer Gemini Connected Apps actions to training/review depending on settings. Kagelin runs offline in browser IndexedDB without an account, or encrypts task and habit content client-side with libsodium before cloud sync.",
      },
      {
        q: "Can I still see my Google Calendar events inside Kagelin?",
        a: "Yes. Registered Kagelin accounts support bidirectional Google Calendar sync alongside Microsoft Outlook, two-way CalDAV, and .ics import/export.",
      },
      {
        q: "What does Kagelin add over Google Tasks?",
        a: "Kagelin adds a standalone offline-first workspace, Kanban Board and List views, P1-P4 priorities, Markdown notes, flexible recurring tasks, Loop-style habit tracking with Rest Seasons, a Pomodoro focus timer, optional libsodium E2EE, and single-container Docker self-hosting.",
      },
    ],
  },

  "loop-habit-tracker": {
    slug: "loop-habit-tracker",
    name: "Loop Habit Tracker",
    shortLabel: "Desktop + mobile PWA, tasks/calendar & local .db WASM import",
    tagline:
      "Open-source Loop Habit Tracker companion & alternative with exact score math, Rest Seasons, tasks, calendar, and desktop sync",
    website: "loophabits.org",
    category: "Habit tracking & daily planning",
    lastVerified: LAST_VERIFIED_DATE,
    lastVerifiedLabel: LAST_VERIFIED_LABEL,
    sources: [
      "github.com/iSoron/uhabits",
      "loophabits.org",
      "github.com/Achyuth072/kagelin/blob/main/docs/features.md",
    ],
    meta: {
      title:
        "Loop Habit Tracker Alternative for Desktop & Web | Kagelin (AGPL-3.0)",
      description:
        "Love Loop Habit Tracker on Android but want desktop, iOS/web, cloud sync, tasks, and calendar timeblocking? Compare Kagelin vs Loop with in-browser .db WASM import and exact score math.",
    },
    hero: {
      kicker: "ALTERNATIVE / LOOP HABIT TRACKER",
      h1: "Loop Habit Tracker's score math, now on desktop, web, and next to your tasks.",
      tldr: "Loop Habit Tracker (uhabits) is the gold standard for honest, ad-free Android habit tracking, but it is Android-only with no desktop app, no multi-device sync, and no task or calendar integration. Kagelin (AGPL-3.0) implements Loop's exponential score algorithm, parses your Loop .db backup locally in your browser via sql.js WASM, adds Rest Seasons, and connects habits directly to your calendar and Pomodoro timer.",
      specs: [
        { label: "Platforms", value: "Desktop + Mobile PWA (no Android lock)" },
        { label: "Direct import", value: "Loop .db SQLite via in-browser sql.js WASM" },
        { label: "Score math", value: "Loop exponential score + Rest Seasons" },
        { label: "Sync & self-host", value: "Offline IndexedDB, E2EE Cloud, or Docker" },
      ],
      subtitle:
        "Drop your Loop Habit Tracker .db or CSV backup directly into Kagelin in guest mode: it parses locally in your browser with zero upload, and exports back to Loop .db anytime.",
      primaryCtaLabel: "Try Loop .db import offline",
    },
    whySwitch: [
      {
        title: "Use your habits on desktop, Linux, macOS, Windows, and iOS",
        body: "Loop Habit Tracker only runs natively on Android. Kagelin runs offline in any browser as an installable desktop and mobile PWA, so your habit ledger is always one keystroke away on your laptop as well as your phone.",
        techSpec:
          "Offline-first IndexedDB storage + installable Serwist PWA across desktop, Android, and iOS (FOSS Capacitor Android planned for 1.0).",
      },
      {
        title: "Loop-compatible exponential score math plus Rest Seasons",
        body: "Missing one day should not erase months of consistency. Kagelin keeps Loop's forgiving exponential habit score for both Yes/No and measurable habits, and adds Rest Seasons so you can pause habits during illness or travel without penalizing your score.",
        techSpec:
          "Yes/No + measurable habits, flexible N-in-D frequencies, Rest Seasons, and round-trip Loop .db export.",
      },
      {
        title: "Habits connected to your calendar, tasks, and focus timer",
        body: "Instead of checking off habits in an isolated app, Kagelin lets habits appear as virtual blocks on your daily calendar and bind directly to the focus timer with unit-aware closure.",
        techSpec:
          "Virtual habit calendar blocks, opt-in focus-bound habits, Today bar habits pill, and 15-min drag-to-timeblock.",
      },
      {
        title: "Optional E2EE multi-device sync or 60 MB Docker self-hosting",
        body: "Loop stores everything locally on one Android phone with manual backup files. Kagelin keeps local-only IndexedDB as the default, while giving you optional client-side libsodium E2EE cloud sync, WebDAV backups, or a single-container SQLite Docker server.",
        techSpec:
          "Guest mode (IndexedDB), libsodium XChaCha20-Poly1305 cloud sync, WebDAV backup, or ghcr.io/achyuth072/kagelin:stable.",
      },
    ],
    comparisonRows: [
      {
        dimension: "License & pricing",
        competitor: "Free & open source (GPL-3.0), no ads or trackers",
        kagelin:
          "Free* & open source (AGPL-3.0): offline guest mode, local importers & self-hosting stay free; hosted cloud sync is free today*",
      },
      {
        dimension: "Platforms",
        competitor: "Android native app only (no web, desktop, or iOS)",
        kagelin:
          "Web & installable offline PWA on desktop, Android & iOS (FOSS Capacitor Android & Tauri desktop planned for 1.0)",
      },
      {
        dimension: "Habit scoring & Rest Seasons",
        competitor:
          "Exponential habit score (Yes/No + measurable); no built-in Rest Seasons",
        kagelin:
          "Loop-compatible exponential score (Yes/No + measurable), flexible frequencies & Rest Seasons",
      },
      {
        dimension: "Multi-device sync",
        competitor: "Local device only (manual SQLite/CSV backup export)",
        kagelin:
          "Optional client-side libsodium E2EE cloud sync, WebDAV backup, or single-container Docker self-hosting",
      },
      {
        dimension: "Privacy & offline ownership",
        competitor:
          "100% offline on-device SQLite with zero accounts and zero telemetry",
        kagelin:
          "Offline-first IndexedDB guest mode with zero account required; telemetry off by default; optional E2EE cloud or self-hosted SQLite",
      },
      {
        dimension: "Tasks, calendar & focus",
        competitor: "Habits only (no task manager, calendar, or Pomodoro timer)",
        kagelin:
          "Unified tasks (List + Kanban), proportional calendar timeblocking, virtual habit blocks & focus-bound Pomodoro timer",
      },
      {
        dimension: "Portability & Loop round-trip",
        competitor: "SQLite .db and CSV backup export",
        kagelin:
          "In-browser Loop .db import (sql.js WASM) AND Loop .db export, plus JSON BackupData v2, Markdown & .ics",
      },
    ],
    privacyComparison: {
      headline: "Matching Loop's privacy ethos across desktop and sync",
      summary:
        "Loop Habit Tracker earns deep trust because it is open source, works 100% offline, and never asks for an account. Kagelin preserves that exact local-first baseline in guest mode while adding optional client-side encrypted sync for people who use multiple devices.",
      competitorHeading: "Inside Loop Habit Tracker privacy",
      competitorPoints: [
        "Strictly local on Android: All habit entries live in an on-device SQLite database with no servers, no accounts, and no trackers.",
        "Open source (GPL-3.0): Full source code is publicly auditable on GitHub and distributed on F-Droid.",
        "Manual portability: Moving devices requires exporting and re-importing a .db or CSV backup by hand.",
      ],
      kagelinHeading: "Inside Kagelin's privacy architecture",
      kagelinPoints: [
        "In-browser .db parsing: Your Loop SQLite backup is parsed client-side via sql.js WASM in your browser and never uploaded to a server.",
        "Same zero-account default: Guest mode runs locally in IndexedDB with zero login wall and telemetry disabled by default.",
        "Optional E2EE or self-hosting: When you do want multi-device sync, cloud payloads are encrypted on-device with libsodium, or kept on your own Docker SQLite container.",
      ],
      honestCaveat: KAGELIN_CLOUD_PRIVACY_CAVEAT,
    },
    whoShouldChoose: {
      kagelinTitle: "Who Kagelin is best for",
      kagelinPoints: [
        "Long-time Loop Habit Tracker users who want their exact habit history and score math on desktop, web, or iOS",
        "People who want habits integrated with daily tasks, virtual calendar blocks, and a focus timer instead of a separate app",
        "Users who want Rest Seasons to pause habits when sick or traveling without tanking their habit score",
        "Homelabbers and multi-device users who want E2EE cloud sync or single-container Docker self-hosting",
      ],
      kagelinSummary:
        "Choose Kagelin if you love Loop's scoring and privacy philosophy but need desktop access, multi-device sync, Rest Seasons, and tasks/calendar in one place.",
      competitorTitle: "Who should stay on Loop Habit Tracker",
      competitorPoints: [
        "Android-only users who want a dedicated, ultra-lightweight native habit app with Android home-screen widgets",
        "People who prefer keeping habits strictly separate from their task list and calendar",
        "Users who want a proven F-Droid native Android app today before Kagelin's Capacitor Android shell ships",
      ],
      competitorSummary:
        "Stay on Loop Habit Tracker if you only track habits on Android and rely on native Android widgets today.",
    },
    migration: {
      headline: "Import your Loop .db backup in your browser (nothing uploaded)",
      summary:
        "Kagelin bundles sql.js (WebAssembly SQLite) in the browser so you can drop your Loop Habit Tracker .db file directly into guest mode and keep years of check-ins intact.",
      supportsDirectImport: true,
      directFormatLabel: "Loop .db SQLite or CSV/ZIP",
      steps: [
        {
          step: "01",
          title: "Export a backup from Loop Habit Tracker",
          body: "In Loop on Android, open Settings → Export full backup (.db) or Export as CSV.",
        },
        {
          step: "02",
          title: "Open Settings → Import & Export → Loop Habit Tracker",
          body: "Start Kagelin in guest mode (?start=guest) or your account and drop the .db file into the local importer.",
        },
        {
          step: "03",
          title: "Verify scores & history with zero lock-in",
          body: "Your Yes/No and measurable habits, frequencies, and full check-in history import locally, and you can export back to a Loop .db file anytime.",
        },
      ],
      mappedItems: [
        {
          source: "Yes/No & measurable habits",
          target: "Kagelin boolean & measurable habits with units and targets",
        },
        {
          source: "Historical check-ins & values",
          target: "Full date-stamped habit entries preserving exponential scores",
        },
        {
          source: "Frequency schedules & colors",
          target: "Flexible N-in-D frequencies and Ink & Matte entity colors",
        },
        {
          source: "Round-trip exit path",
          target: "Export back to Loop .db or CSV/JSON anytime",
        },
      ],
    },
    faqs: [
      {
        q: "Does importing my Loop .db file upload my data to Kagelin's servers?",
        a: "No. Kagelin runs sql.js (SQLite compiled to WebAssembly) directly inside your browser. Your .db file is read locally on your device, even in offline guest mode with no account.",
      },
      {
        q: "Will my Loop habit scores match after importing?",
        a: "Yes. Kagelin implements Loop Habit Tracker's exponential habit score algorithm for both Yes/No and measurable habits, so your imported history calculates consistent scores instead of brittle all-or-nothing streaks.",
      },
      {
        q: "Can I export my habits back to Loop Habit Tracker later?",
        a: "Yes. Kagelin includes a Loop .db exporter alongside CSV, JSON BackupData v2, and encrypted ZIP exports, so trying Kagelin never locks your habit history in.",
      },
      {
        q: "Does Kagelin have a native Android app like Loop?",
        a: "Today Kagelin runs as an installable offline PWA on Android (with swipe actions, predictive-back handling, and encrypted Web Push). A blob-free FOSS Capacitor Android wrapper for F-Droid is planned ahead of 1.0.",
      },
    ],
  },

  sunsama: {
    slug: "sunsama",
    name: "Sunsama",
    shortLabel: "Calm daily workbench, free & open source (vs $16-20/mo)",
    tagline:
      "Open-source, offline-first Sunsama alternative with a soft Today limit, Close the Day ritual, 15-min timeblocking, and client-side E2EE",
    website: "sunsama.com",
    category: "Calm daily planning & timeblocking",
    lastVerified: LAST_VERIFIED_DATE,
    lastVerifiedLabel: LAST_VERIFIED_LABEL,
    sources: [
      "sunsama.com/pricing",
      "sunsama.com/privacy",
      "github.com/Achyuth072/kagelin/blob/main/docs/features.md",
    ],
    meta: {
      title: "Sunsama Alternative | Kagelin (Open Source, Offline & Free Core)",
      description:
        "Want Sunsama's calm daily planning, capacity awareness, and shutdown ritual without a $16-20/mo cloud subscription? Compare Kagelin vs Sunsama on pricing, privacy, offline mode, and timeblocking.",
    },
    hero: {
      kicker: "ALTERNATIVE / SUNSAMA",
      h1: "A calm daily planning workbench without a $20/month cloud subscription.",
      tldr: "Sunsama popularized mindful daily planning, realistic workload limits, and evening shutdown rituals, but it costs $16 to $20/month with no free tier, requires a cloud account, and keeps your schedule on proprietary servers without end-to-end encryption. Kagelin (AGPL-3.0) gives you a calm daily workbench (soft Today limit, gentle 3-strike postponement prompt, Log a Win, 3-step Close the Day ritual, meeting-aware capacity, and 15-min timeblocking) offline in your browser with no account required.",
      specs: [
        { label: "Cost", value: "Free* AGPL-3.0 core (vs $16-20/mo)" },
        { label: "Calm rituals", value: "Today Limit, 3-strike prompt & Close the Day" },
        { label: "Capacity", value: "Proportional timeline & meeting-aware readout" },
        { label: "Ownership", value: "Offline IndexedDB, E2EE Cloud, or Docker" },
      ],
      subtitle:
        "Plan realistic days, drag tasks onto 15-minute calendar slots, track habits, and close your day cleanly, with zero subscription lock-in and full offline access.",
      primaryCtaLabel: "Try Kagelin offline (no account)",
    },
    whySwitch: [
      {
        title: "Calm daily planning without a $192-$240/year bill",
        body: "Sunsama has no permanent free tier after its 14-day trial. Kagelin's entire daily planning workbench, offline guest mode, local importers, and single-container Docker self-hosting stay free and open source under AGPL-3.0.",
        techSpec:
          "Verified Dec 2026: Sunsama is paid-only ($16/mo annual or $20/mo monthly) vs. Kagelin AGPL-3.0 free core.",
      },
      {
        title: "Built-in anti-guilt guardrails: Today Limit, 3-strike prompt & Close the Day",
        body: "Instead of letting overdue red badges pile up, Kagelin gives you a soft Today limit, a quiet postponement tally with a gentle 3-strike prompt to rethink or drop stale tasks, quick Log a Win capture, and a 3-step Close the Day ritual.",
        techSpec:
          "Soft Today Limit, Day Parts (Morning/Afternoon/Evening), Log a Win, 3-step Close the Day wizard with undo.",
      },
      {
        title: "Meeting-aware daily capacity plus Loop-style habits and Pomodoro",
        body: "Drag tasks from the collapsible task rail onto 15-minute slots on a proportional calendar timeline with overlap columns and a meeting-aware daily capacity readout, alongside Loop-style habits (with virtual calendar blocks) and a server-anchored Pomodoro timer.",
        techSpec:
          "Google, Outlook & two-way CalDAV sync, proportional timeline with +N popovers, virtual habit blocks & PiP timer.",
      },
      {
        title: "Offline-first with client-side E2EE and self-hosting",
        body: "Sunsama is a proprietary, cloud-dependent workspace without zero-knowledge encryption. Kagelin runs locally in browser IndexedDB without an account, encrypts optional cloud sync client-side with libsodium, or self-hosts in a ~60 MB SQLite Docker container.",
        techSpec:
          "IndexedDB local-first persistence, libsodium XChaCha20-Poly1305 E2EE, or Docker + node:sqlite (~45-80 MB RAM).",
      },
    ],
    comparisonRows: [
      {
        dimension: "Pricing",
        competitor:
          "Paid only: $16/mo billed annually ($192/yr) or $20/mo monthly after 14-day trial (no free tier)",
        kagelin:
          "Free* & open source (AGPL-3.0): offline guest mode, local importers & self-hosting stay free; hosted cloud sync is free today*",
      },
      {
        dimension: "Daily planning & shutdown",
        competitor:
          "Guided morning planning, daily workload targets, and evening shutdown review",
        kagelin:
          "Soft Today limit, 3-strike postponement prompt, Day Parts, Log a Win & 3-step Close the Day ritual",
      },
      {
        dimension: "Calendar timeblocking",
        competitor:
          "Drag-and-drop timeblocking with Google & Outlook calendars",
        kagelin:
          "Proportional timeline, overlap columns (+N popovers), 15-min drag-to-timeblock, meeting-aware capacity & Google/Outlook/CalDAV sync",
      },
      {
        dimension: "Habits & focus timer",
        competitor: "Focus mode & timer; no dedicated habit tracker",
        kagelin:
          "Loop-style habits (Yes/No + measurable + Rest Seasons + virtual calendar blocks) & server-anchored PiP Pomodoro timer",
      },
      {
        dimension: "Offline & account model",
        competitor: "Cloud-first; requires account and active subscription",
        kagelin:
          "Offline-first browser IndexedDB; start in guest mode (?start=guest) with no account",
      },
      {
        dimension: "Privacy & encryption (E2EE)",
        competitor:
          "Proprietary cloud storage; encrypted in transit & at rest (no client-side E2EE)",
        kagelin:
          "Optional client-side libsodium E2EE (Postgres rejects plaintext); telemetry off by default",
      },
      {
        dimension: "Self-hosting & portability",
        competitor: "Cloud only (no self-hosting); JSON export",
        kagelin:
          "Single-container Docker + node:sqlite (~45-80 MB RAM), WebDAV backup, ZIP/JSON/Markdown/Todoist/Loop/.ics export",
      },
    ],
    privacyComparison: {
      headline: "Mindful daily planning without putting your schedule on a rented server",
      summary:
        "Daily planners hold the most personal picture of your life: what you worked on, when you were busy, and what kept slipping. Kagelin lets you keep that daily rhythm locally in IndexedDB, encrypted client-side with libsodium, or on your own Docker server.",
      competitorHeading: "Inside Sunsama privacy",
      competitorPoints: [
        "Cloud-hosted without E2EE: Tasks, calendar blocks, and daily reflections are stored on vendor servers encrypted in transit and at rest, readable by the service.",
        "Account & subscription required: Every workflow requires signing into Sunsama's cloud account and maintaining an active paid plan.",
        "No self-hosting: You cannot run Sunsama on your own server or keep an offline-only local workspace permanently.",
      ],
      kagelinHeading: "Inside Kagelin's privacy architecture",
      kagelinPoints: [
        "Zero-account guest mode: Run the full daily workbench offline in browser IndexedDB without ever creating an account.",
        "Client-side libsodium E2EE: On Kagelin Cloud, task titles, notes, habits, and reflections are encrypted on-device before upload.",
        "Self-hosted option: Deploy a single ~60 MB SQLite container with zero unsolicited outbound telemetry and two-way CalDAV sync.",
      ],
      honestCaveat: KAGELIN_CLOUD_PRIVACY_CAVEAT,
    },
    whoShouldChoose: {
      kagelinTitle: "Who Kagelin is best for",
      kagelinPoints: [
        "Individuals who love Sunsama's calm daily planning and shutdown ritual but cannot justify $192-$240/year",
        "Builders and privacy-conscious users who want offline-first IndexedDB, client-side E2EE, or Docker self-hosting",
        "People who want Loop-style habit tracking and Rest Seasons built into the same daily planner",
        "Users migrating from Todoist, TickTick, Microsoft To Do, or Google Tasks who want direct local importers",
      ],
      kagelinSummary:
        "Choose Kagelin if you want a calm, anti-guilt daily planner with timeblocking, capacity awareness, and Close the Day rituals, without a $20/mo subscription.",
      competitorTitle: "Who should stay on Sunsama",
      competitorPoints: [
        "Teams and managers whose daily planning depends on pulling tasks directly from Jira, Linear, Asana, Notion, Trello, and Slack integrations",
        "Users who want native desktop apps and guided weekly analytics emails out of the box today",
        "People whose company expenses Sunsama specifically for cross-tool work-inbox aggregation",
      ],
      competitorSummary:
        "Stay on Sunsama if pulling work tickets automatically from Jira, Linear, Asana, and Slack into one inbox is your main reason for paying.",
    },
    migration: {
      headline: "Move your tasks and calendars into Kagelin in minutes",
      summary:
        "Connect your existing Google, Outlook, or CalDAV calendar, and bring your task backlog directly from Todoist, TickTick, Microsoft To Do, Google Tasks, or .ics files.",
      supportsDirectImport: true,
      directFormatLabel: "Google / Outlook / CalDAV + 6 local importers",
      steps: [
        {
          step: "01",
          title: "Start locally in guest mode (?start=guest)",
          body: "Open Kagelin with no account required and set your soft Today limit and daily capacity hours in Settings.",
        },
        {
          step: "02",
          title: "Import existing tasks or connect your calendar",
          body: "Use Settings → Import & Export for Todoist, TickTick, MS To Do, Google Tasks, Loop .db, or .ics, and connect Google, Outlook, or CalDAV calendars.",
        },
        {
          step: "03",
          title: "Timeblock and Close the Day",
          body: "Drag tasks from the calendar rail onto 15-minute slots, watch meeting-aware capacity, and run the 3-step Close the Day ritual each evening.",
        },
      ],
      mappedItems: [
        {
          source: "Google, Outlook & CalDAV calendars",
          target: "Proportional timeline with overlap columns & meeting-aware capacity",
        },
        {
          source: "Upstream task apps (Todoist, TickTick, MS To Do, Google Tasks)",
          target: "Direct in-browser importers into Kagelin projects & Today",
        },
        {
          source: "Daily shutdown & workload limits",
          target: "Soft Today Limit, 3-strike postponement prompt, Log a Win & Close the Day",
        },
      ],
    },
    faqs: [
      {
        q: "Does Kagelin have a daily shutdown ritual like Sunsama?",
        a: "Yes. Kagelin includes a 3-step Close the Day ritual (with keyboard navigation and undo), plus a soft Today limit, a quiet 3-strike postponement prompt for tasks that keep rolling over, and Log a Win for unplanned work you completed.",
      },
      {
        q: "Why is Kagelin free when Sunsama costs $16 to $20 per month?",
        a: "Kagelin is an AGPL-3.0 open-source, local-first project. Because guest mode runs in your browser's IndexedDB and self-hosting runs on your own Docker container, the core app costs nothing to host. Optional low-cost paid plans are only planned for hosted server-cost features like realtime cross-device mirroring and background sync.",
      },
      {
        q: "Does Kagelin pull tasks from Jira, Asana, Linear, or Slack like Sunsama?",
        a: "No. Kagelin focuses on personal, private planning rather than enterprise team-tool integrations. If pulling tickets from Jira, Linear, Asana, and Slack is essential to your workflow, Sunsama is a better fit.",
      },
      {
        q: "Does Kagelin support timeblocking and meeting-aware capacity?",
        a: "Yes. You can drag tasks from a collapsible rail onto 15-minute slots on a proportional timeline, sync Google, Outlook, or two-way CalDAV calendars, and see a meeting-aware daily capacity readout.",
      },
    ],
  },
};

export function isCompetitorSlug(value: string): value is CompetitorSlug {
  return (COMPETITOR_SLUGS as readonly string[]).includes(value);
}

export function getCompetitorBySlug(slug: string): CompetitorProfile | null {
  if (!isCompetitorSlug(slug)) return null;
  return COMPETITORS[slug];
}

export function buildFaqJsonLd(faqs: readonly FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}
