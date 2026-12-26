import Link from "next/link";
import { FaqAccordion } from "@/components/FaqAccordion";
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
  HOSTED_CLOUD_PRICING_FOOTNOTE,
  SHIPPED_IMPORTERS,
  buildFaqJsonLd,
  type CompetitorProfile,
} from "@/lib/competitors";

export function AlternativeComparisonPage({
  profile,
}: {
  profile: CompetitorProfile;
}) {
  const faqJsonLd = buildFaqJsonLd(profile.faqs);
  const otherCompetitors = COMPETITOR_SLUGS.filter(
    (slug) => slug !== profile.slug,
  ).map((slug) => COMPETITORS[slug]);

  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <SiteHeader />

      <main>
        {/* Hero */}
        <Section className="pt-12 pb-12 md:pt-20 md:pb-16">
          <div className="max-w-3xl">
            <nav
              aria-label="Breadcrumb"
              className="mb-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground"
            >
              <Link
                href="/alternatives"
                className="transition-colors hover:text-foreground"
              >
                Alternatives
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-brand-text">{profile.name}</span>
            </nav>

            <p className="type-kicker text-brand-text">{profile.hero.kicker}</p>
            <h1 className="mt-4 text-[clamp(2rem,4.6vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-balance text-foreground">
              {profile.hero.h1}
            </h1>

            <div className="mt-6 rounded-lg border border-border bg-card p-5 sm:p-6">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-brand-text">
                TL;DR
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground sm:text-base">
                {profile.hero.tldr}
              </p>
              <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
                {profile.hero.specs.map((spec) => (
                  <div key={spec.label}>
                    <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
                      {spec.label}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-foreground">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {profile.hero.subtitle}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <GuestAppLink
                location={`alt_${profile.slug}_hero`}
                className="transition-seijaku inline-flex h-11 items-center justify-center rounded-md bg-brand px-5 text-sm font-medium text-brand-foreground shadow-sm shadow-brand/10 hover:opacity-95 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:h-10"
              >
                {profile.hero.primaryCtaLabel}
              </GuestAppLink>
              {profile.migration.relatedGuide ? (
                <Link
                  href={profile.migration.relatedGuide.href}
                  className="inline-flex h-11 items-center justify-center rounded-md border border-border-strong bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:h-10"
                >
                  {profile.migration.relatedGuide.label}
                </Link>
              ) : (
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center rounded-md border border-border-strong bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:h-10"
                >
                  Inspect source on GitHub
                </a>
              )}
            </div>

            <p className="mt-4 font-mono text-xs tracking-[0.03em] text-muted-foreground">
              Last verified: {profile.lastVerifiedLabel} · Offline-first
              IndexedDB · AGPL-3.0
            </p>
          </div>
        </Section>

        {/* 01 / Why people look for an alternative */}
        <Section className="border-t border-border py-12 md:py-16">
          <div className="max-w-4xl">
            <p className="type-kicker text-brand-text">
              01 / WHY PEOPLE SWITCH
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-foreground md:text-3xl">
              Why people look for a {profile.name} alternative.
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {profile.whySwitch.map((item) => (
                <div
                  key={item.title}
                  className="flex flex-col justify-between rounded-lg border border-border bg-card p-5"
                >
                  <div>
                    <h3 className="text-base font-semibold leading-snug text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                  <p className="mt-4 border-t border-border pt-3 text-xs leading-relaxed text-foreground">
                    <span className="font-mono font-medium uppercase tracking-[0.08em] text-brand-text">
                      Spec:{" "}
                    </span>
                    <span className="font-mono text-muted-foreground">
                      {item.techSpec}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Section>

        {/* 02 / Honest, at-a-glance comparison table */}
        <Section className="border-t border-border py-12 md:py-16">
          <div className="max-w-4xl">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="type-kicker text-brand-text">
                  02 / AT-A-GLANCE COMPARISON
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-foreground md:text-3xl">
                  Kagelin vs. {profile.name}
                </h2>
              </div>
              <p className="font-mono text-xs font-medium text-muted-foreground">
                Facts verified {profile.lastVerifiedLabel}
              </p>
            </div>

            <div className="mt-6 overflow-x-auto rounded-lg border border-border bg-card">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead className="border-b border-border bg-secondary font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                  <tr>
                    <th className="w-[24%] px-4 py-3 font-medium">Dimension</th>
                    <th className="w-[38%] px-4 py-3 font-medium">
                      {profile.name}
                    </th>
                    <th className="w-[38%] px-4 py-3 font-medium text-foreground">
                      Kagelin
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {profile.comparisonRows.map((row) => (
                    <tr key={row.dimension} className="align-top">
                      <td className="px-4 py-3.5 font-medium text-foreground">
                        {row.dimension}
                      </td>
                      <td className="px-4 py-3.5 leading-relaxed text-muted-foreground">
                        {row.competitor}
                      </td>
                      <td className="px-4 py-3.5 leading-relaxed text-foreground">
                        {row.kagelin}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 space-y-2 border-l-2 border-border-strong pl-4 text-sm leading-relaxed">
              <p className="text-foreground">{HOSTED_CLOUD_PRICING_FOOTNOTE}</p>
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">
                  Sources checked ({profile.lastVerified}):
                </span>{" "}
                {profile.sources.join(" · ")}. Pricing and tiers can change over
                time.
              </p>
            </div>

            {/* Privacy & encryption plain-English + technical breakdown */}
            <div className="mt-8 rounded-lg border border-border bg-card p-5 sm:p-6">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-brand-text">
                PRIVACY &amp; ENCRYPTION BREAKDOWN
              </p>
              <h3 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-foreground">
                {profile.privacyComparison.headline}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground">
                {profile.privacyComparison.summary}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-border bg-secondary p-4 sm:p-5">
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.1em] text-foreground">
                    {profile.privacyComparison.competitorHeading}
                  </p>
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-foreground">
                    {profile.privacyComparison.competitorPoints.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <MinusIcon className="mt-0.5 shrink-0 text-muted-foreground" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-border-strong border-l-2 border-l-brand bg-background p-4 sm:p-5">
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.1em] text-brand-text">
                    {profile.privacyComparison.kagelinHeading}
                  </p>
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-foreground">
                    {profile.privacyComparison.kagelinPoints.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <CheckIcon className="mt-0.5 shrink-0 text-brand-text" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="mt-5 border-t border-border pt-4 text-sm leading-relaxed text-foreground">
                <strong className="font-medium text-foreground">
                  Honest boundary:
                </strong>{" "}
                {profile.privacyComparison.honestCaveat.replace(
                  /^Honest boundary:\s*/i,
                  "",
                )}{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-brand-text underline decoration-border-strong underline-offset-4 transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </Section>

        {/* 03 / Who Kagelin is best for vs. who should stay */}
        <Section className="border-t border-border py-12 md:py-16">
          <div className="max-w-4xl">
            <p className="type-kicker text-brand-text">03 / FIT &amp; TRADEOFFS</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-foreground md:text-3xl">
              Who should switch, and who should stay.
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-border-strong border-l-2 border-l-brand bg-card p-6">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-brand-text">
                  SWITCH TO KAGELIN
                </p>
                <h3 className="mt-2 text-lg font-semibold text-foreground">
                  {profile.whoShouldChoose.kagelinTitle}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-foreground">
                  {profile.whoShouldChoose.kagelinPoints.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckIcon className="mt-0.5 shrink-0 text-brand-text" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
                  {profile.whoShouldChoose.kagelinSummary}
                </p>
              </div>

              <div className="rounded-lg border border-border bg-card p-6">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  STAY ON {profile.name.toUpperCase()}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-foreground">
                  {profile.whoShouldChoose.competitorTitle}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                  {profile.whoShouldChoose.competitorPoints.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <MinusIcon className="mt-0.5 shrink-0 text-muted-foreground" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
                  {profile.whoShouldChoose.competitorSummary}
                </p>
              </div>
            </div>
          </div>
        </Section>

        {/* 04 / Direct in-browser migration path */}
        <Section className="border-t border-border py-12 md:py-16">
          <div className="max-w-4xl">
            <p className="type-kicker text-brand-text">
              04 / IN-BROWSER MIGRATION
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-foreground md:text-3xl">
              {profile.migration.headline}
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {profile.migration.summary}
            </p>

            {profile.migration.relatedGuide ? (
              <div className="mt-6 flex flex-col gap-3 rounded-lg border border-border-strong border-l-2 border-l-brand bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {profile.migration.relatedGuide.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {profile.migration.relatedGuide.description}
                  </p>
                </div>
                <Link
                  href={profile.migration.relatedGuide.href}
                  className="inline-flex h-11 shrink-0 items-center justify-center rounded-md border border-border-strong bg-background px-4 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:h-9"
                >
                  Open migration guide
                </Link>
              </div>
            ) : (
              <>
                <div className="mt-8 space-y-4">
                  {profile.migration.steps.map((step) => (
                    <div
                      key={step.step}
                      className="rounded-lg border border-border bg-card p-5 sm:p-6"
                    >
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-xs font-medium text-brand-text">
                          {step.step}
                        </span>
                        <h3 className="text-base font-semibold text-foreground">
                          {step.title}
                        </h3>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {step.body}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 overflow-x-auto rounded-lg border border-border bg-card">
                  <table className="w-full min-w-[460px] text-left text-sm">
                    <thead className="border-b border-border bg-secondary font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3 font-medium">{profile.name}</th>
                        <th className="px-4 py-3 font-medium text-foreground">
                          Kagelin
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {profile.migration.mappedItems.map((item) => (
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
              </>
            )}

            <div className="mt-8 rounded-lg border border-border bg-secondary p-5">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                SHIPPED IN-BROWSER IMPORTERS
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                All six importers run locally in Kagelin&rsquo;s{" "}
                <strong className="font-medium text-foreground">
                  Settings → Import &amp; Export
                </strong>{" "}
                dialog, even in guest mode:
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {SHIPPED_IMPORTERS.map((imp) => (
                  <div
                    key={imp.name}
                    className="rounded-md border border-border bg-card px-3 py-2"
                  >
                    <p className="text-xs font-medium text-foreground">
                      {imp.name}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                      {imp.formats}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Section>

        {/* 05 / FAQ (paired with FAQPage JSON-LD) */}
        <Section className="border-t border-border py-12 md:py-16">
          <div className="max-w-3xl">
            <p className="type-kicker text-brand-text">
              05 / FREQUENTLY ASKED QUESTIONS
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-foreground md:text-3xl">
              Questions about switching from {profile.name}.
            </h2>
            <div className="mt-4">
              <FaqAccordion items={profile.faqs} />
            </div>
          </div>
        </Section>

        {/* Cross-links + Closing CTA */}
        <Section className="border-t border-border py-12 md:py-16">
          <div className="max-w-4xl">
            <div className="flex flex-col justify-between gap-6 rounded-lg border border-border bg-card px-5 py-8 sm:px-8 sm:py-10 md:flex-row md:items-end">
              <div className="max-w-xl">
                <p className="type-kicker text-muted-foreground">
                  READY WHEN YOU ARE
                </p>
                <h2 className="mt-3 text-2xl font-semibold leading-[1.12] tracking-[-0.03em] text-foreground md:text-3xl">
                  Try Kagelin offline before creating an account.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Import your data locally into browser IndexedDB, or inspect
                  the AGPL-3.0 source and Docker setup on GitHub.
                </p>
              </div>
              <div className="flex w-full flex-col items-start gap-2 sm:w-auto md:items-end">
                <GuestAppLink
                  location={`alt_${profile.slug}_closing`}
                  className="transition-seijaku inline-flex h-11 w-full items-center justify-center rounded-md bg-brand px-6 text-sm font-medium text-brand-foreground shadow-sm shadow-brand/10 hover:opacity-95 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:w-auto"
                >
                  Open Kagelin (guest mode)
                </GuestAppLink>
                <p className="font-mono text-[11px] text-muted-foreground">
                  No account required · Export anytime
                </p>
              </div>
            </div>

            <div className="mt-10">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                OTHER COMPARISONS
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {otherCompetitors.map((other) => (
                  <Link
                    key={other.slug}
                    href={`/alternatives/${other.slug}`}
                    className="rounded-lg border border-border bg-card p-4 transition-colors hover:border-border-strong hover:bg-accent focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
                  >
                    <p className="text-sm font-medium text-foreground">
                      {other.name} alternative
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {other.shortLabel}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Section>
      </main>

      <SiteFooter />
    </div>
  );
}

function CheckIcon({ className }: { className?: string }) {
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
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function MinusIcon({ className }: { className?: string }) {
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
      <path d="M5 12h14" />
    </svg>
  );
}
