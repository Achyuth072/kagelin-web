import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ReadingProgressBar } from "@/components/MotionPrimitives";
import { GuestAppLink } from "@/components/GuestAppLink";
import { APP_URL, APP_VERSION } from "@/lib/site";

export { APP_URL };
export const GITHUB_URL =
  process.env.NEXT_PUBLIC_GITHUB_URL ?? "https://github.com/Achyuth072/kagelin";

export function Section({
  children,
  className = "",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={`mx-auto w-full max-w-6xl px-5 md:px-8 ${className}`}
    >
      {children}
    </section>
  );
}

export function GitHubIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58 0-.29-.01-1.04-.02-2.05-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.95 0-1.31.47-2.39 1.24-3.23-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.05.14 3 .4 2.29-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.92 1.23 3.23 0 4.62-2.81 5.64-5.49 5.94.43.37.82 1.1.82 2.22 0 1.6-.02 2.9-.02 3.29 0 .32.22.7.83.58A12.01 12.01 0 0 0 24 12.5C24 5.87 18.63.5 12 .5z" />
    </svg>
  );
}

export function KofiIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M11.351 2.715c-2.7 0-4.986.025-6.83.26C2.078 3.285 0 5.154 0 8.61c0 3.506.182 6.13 1.585 8.493 1.584 2.701 4.233 4.182 7.662 4.182h.83c4.209 0 6.494-2.234 7.637-4a9.5 9.5 0 0 0 1.091-2.338C21.792 14.688 24 12.22 24 9.208v-.415c0-3.247-2.13-5.507-5.792-5.87-1.558-.156-2.65-.208-6.857-.208m0 1.947c4.208 0 5.09.052 6.571.182 2.624.311 4.13 1.584 4.13 4v.39c0 2.156-1.792 3.844-3.87 3.844h-.935l-.156.649c-.208 1.013-.597 1.818-1.039 2.546-.909 1.428-2.545 3.064-5.922 3.064h-.805c-2.571 0-4.831-.883-6.078-3.195-1.01-2-1.298-4.155-1.298-7.506 0-2.181.857-3.402 3.012-3.714 1.533-.233 3.559-.26 6.39-.26m6.547 2.287c-.416 0-.65.234-.65.546v2.935c0 .311.234.545.65.545 1.324 0 2.051-.754 2.051-2s-.727-2.026-2.052-2.026m-10.39.182c-1.818 0-3.013 1.48-3.013 3.142 0 1.533.858 2.857 1.949 3.897.727.701 1.87 1.429 2.649 1.896a1.47 1.47 0 0 0 1.507 0c.78-.467 1.922-1.195 2.623-1.896 1.117-1.039 1.974-2.364 1.974-3.897 0-1.662-1.247-3.142-3.039-3.142-1.065 0-1.792.545-2.338 1.298-.493-.753-1.246-1.298-2.312-1.298" />
    </svg>
  );
}

export function GitHubIconLink() {
  return (
    <a
      href={GITHUB_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Kagelin on GitHub"
      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors duration-200 hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
    >
      <GitHubIcon />
    </a>
  );
}

const NAV_LINKS = [
  { label: "Workbench", href: "/#workbench" },
  { label: "Ownership", href: "/#ownership" },
  { label: "Waitlist", href: "/#waitlist" },
  { label: "FAQ", href: "/#faq" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-5 md:h-[72px] md:gap-4 md:px-8">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-md focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
          >
            <Image
              src="/kagelin-icon.png"
              alt="Kagelin"
              width={28}
              height={28}
              className="h-7 w-7 rounded-md"
            />
            <span className="text-base font-semibold tracking-tight text-foreground">
              Kagelin
            </span>
          </Link>
          {APP_VERSION ? (
            <span className="hidden rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[11px] leading-none tabular-nums text-muted-foreground sm:inline-block">
              {APP_VERSION}
            </span>
          ) : null}
        </div>

        <nav
          aria-label="Primary"
          className="flex items-center gap-2 sm:gap-2.5"
        >
          <div className="mr-1.5 hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <ThemeToggle />
          <GitHubIconLink />
          <GuestAppLink
            location="header"
            className="inline-flex h-9 items-center rounded-md border border-border-strong bg-card px-3 text-xs font-medium whitespace-nowrap text-foreground transition-[color,background-color,transform] duration-150 hover:bg-accent active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:px-4 sm:text-sm md:h-10"
          >
            Open app
          </GuestAppLink>
        </nav>
      </div>
      <ReadingProgressBar />
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background py-12">
      <Section>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <Image
                src="/kagelin-icon.png"
                alt="Kagelin"
                width={24}
                height={24}
                loading="eager"
                className="h-6 w-6 shrink-0 rounded-md"
              />
              <span className="text-[15px] font-semibold tracking-tight text-foreground">
                Kagelin
              </span>
              <span className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[11px] leading-none text-muted-foreground">
                AGPL-3.0
              </span>
            </div>
            <p className="type-micro mt-2.5 font-mono text-muted-foreground">
              Work quietly. Own everything.
            </p>
            <p className="type-micro mt-2 max-w-sm leading-relaxed text-muted-foreground">
              We only use your email to send launch invites. You can ask us to
              delete it anytime.
            </p>
          </div>
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-4"
          >
            <Link
              href="/privacy"
              className="type-ui text-muted-foreground transition-colors duration-200 hover:text-foreground"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="type-ui text-muted-foreground transition-colors duration-200 hover:text-foreground"
            >
              Terms
            </Link>
            <GuestAppLink
              location="footer"
              className="type-ui text-muted-foreground transition-colors duration-200 hover:text-foreground"
            >
              Open app
            </GuestAppLink>
            <GitHubIconLink />
          </nav>
        </div>
      </Section>
    </footer>
  );
}
