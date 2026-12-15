# Kagelin — Privacy Policy

*Last updated: 2026-12-15.* **Not legal advice.** A plain-language description of how Kagelin
handles your data.

---

## 1. Who we are

Kagelin ("**we**," "**us**," "**our**") is a task, habit, and focus-management application,
operated by Achyuth S, operating as **Kagelin**, based in India, reachable at
[privacy@kagelin.app](mailto:privacy@kagelin.app). This policy explains what personal data
Kagelin collects, why, and what rights you have over it, whether you're in India, the EU,
California, or anywhere else.

Kagelin is currently in **open public beta**. Both guest mode and free cloud accounts are open to
everyone. This policy applies to our hosted service at [app.kagelin.app](https://app.kagelin.app)
and [kagelin.app](https://kagelin.app); **self-hosted instances** (run via Docker or from source)
store data on your own infrastructure, make zero unsolicited outbound requests to us, and are
governed by whoever operates that instance. This policy will be updated as features (billing,
native apps) ship; check the "last updated" date above.

## 2. Guest Mode: the default is zero collection

If you use Kagelin without creating an account, **we never receive your task, habit, focus, or
calendar data.** Tasks, habits, focus sessions, calendar events, and settings are stored only in
your browser's local storage, on your device. The one exception is anonymous usage telemetry, which is off by default
and only sends anything if you explicitly opt in (see Section 5). Switching to an account moves
your local data to our servers, at which point the rest of this policy applies.

## 3. What we collect (registered accounts)

| Category | What | Why | Optional? |
|---|---|---|---|
| Account | Email address (sign-in via magic link, password, or OAuth — Google, GitHub, or GitLab — via Supabase Auth); a hashed password, if you set one; display name, timezone, notification preferences | Sign-in, personalization | Email required; the rest optional |
| App content | Tasks, projects, habits, focus session logs, calendar events you create | Core functionality | N/A (this is the product) |
| Calendar sync | Google/Outlook OAuth refresh tokens (AES-GCM) and CalDAV server URLs, usernames, and passwords/app-specific passwords (AES-256-GCM), all encrypted at rest under a server-held key accessible only to backend service-role code (never the client or database viewer); calendar IDs and sync metadata | Two-way calendar (`VEVENT`) and bound-project task (`VTODO`) sync | Optional; only if you connect a calendar or CalDAV server |
| Google Tasks import | Read-only Google Tasks lists and task entries (titles, notes/descriptions, due dates, completion state, subtask hierarchy). Uses an ephemeral, transient access token held in a short-lived cookie that is deleted immediately upon fetching tasks; no refresh token is stored | One-time task import into Kagelin | Optional; only if you connect Google Tasks |
| Microsoft To Do import | Read-only Microsoft To Do task lists and task entries (titles, notes/body content, due dates, completion state, checklist steps, importance). Uses an ephemeral, transient access token held in a short-lived cookie that is deleted immediately upon fetching tasks; no refresh token is stored | One-time task import into Kagelin | Optional; only if you connect Microsoft To Do |
| File imports | Task lists and habits you import from Todoist (CSV/ZIP), TickTick (CSV), Loop (`.db`), or iCalendar (`.ics`): titles, notes, dates, completion state, and list structure. Parsed entirely in your browser; the original file is never uploaded to Kagelin | One-time migration into Kagelin | Optional; only if you import a file |
| Cloud backup | WebDAV server URL, username, password: **held in memory only for your session; never written to a database or browser storage; cleared on page reload** | One-time backup upload/download to a server you control (e.g. Nextcloud) | Optional |
| Push notifications | Push subscription endpoint and encryption keys | Reminder delivery | Optional |
| Technical | IP address (transient, used in memory for rate limiting); local error diagnostics and device details stored on your device (not sent to us unless you export a bundle) | Abuse prevention, reliability | Automatic, minimal |

We do not collect: phone number, physical address, government ID, payment/financial information
(no billing exists yet), or social-media profile data (no "Sign in with Facebook/Twitter").

### What "encrypted" means for a registered account

Registered accounts must set a content passphrase. This is client-side, zero-knowledge
encryption — end-to-end encryption (E2EE) for content stored with Kagelin: your device encrypts
those content fields before they reach us, and our servers hold only ciphertext for them.

The passphrase encrypts the content fields you write: task titles and descriptions; habit names,
descriptions, and check-in questions; project and label names; calendar event titles,
descriptions, locations, categories, and metadata; external calendar names and usernames;
imported habit file names and contents; and habit check-in notes. Kagelin cannot read those
fields. Neither your passphrase nor your recovery code is ever sent to us.

It does not cover:

- **Schedule and timing.** Dates, priorities, durations, completion state, recurrence, and how
  often you show up stay readable, because reminders, sorting, sync, and analytics need them.
- **Account identity.** That an account exists, its email address, and how many items it holds
  are never covered. That's how an account works at all. `auth.users` (your email and account
  identity) is managed by our authentication provider, Supabase, and is out of our reach to
  encrypt.
- **Calendar sync.** Events synced from Google or Outlook, and events (`VEVENT`) or
  bound-project tasks (`VTODO`) synced over CalDAV, stay readable (plaintext) at those providers.
  Kagelin stores its copy encrypted at rest, but the encryption guarantee only covers data at rest
  on Kagelin's servers, not what the provider already sees. Additionally, because browsers cannot
  reach most CalDAV hosts directly over CORS, Kagelin proxies CalDAV HTTP requests on demand
  through our backend; CalDAV-synced items therefore pass through our proxy in plaintext in
  transit during sync (the proxy does not log ICS bodies, headers, or credentials).
- **Calendar credentials (OAuth & CalDAV).** Google/Outlook refresh tokens (AES-GCM) and CalDAV
  usernames and passwords (AES-256-GCM) are encrypted at rest under a server-held key, accessible
  only to backend service-role code. This is not E2EE: our backend must decrypt those credentials
  to call the provider or inject `Authorization` headers on your behalf.
- **Google Tasks & Microsoft To Do import.** During the OAuth import, the source data is
  necessarily readable in your browser. Once stored in your account, imported tasks become part
  of your app content and are encrypted under your content passphrase, exactly like tasks
  created manually.
- **File imports.** During import, the file is parsed in your browser and its contents are
  readable there. Once stored, imported tasks and habits are encrypted under your content
  passphrase like anything else you create.
- **Backup exports.** A WebDAV backup or a downloaded backup file is a plain, readable copy of
  your content. The content passphrase doesn't travel with it, so it's only as protected as
  wherever you store it: a WebDAV server's own login, or your device's own file security.
- **Push notifications.** Payloads may pass through your browser's push service. The app encrypts
  content-bearing notification payloads before queueing them; generic reminders contain only
  counts or item IDs. Delivery metadata (endpoint and timing) is still visible to the push
  service.
- **Telemetry.** Opt-in and content-free; see Section 5.

The app binds ciphertext to the exact place it is stored: your account, and the table, field and
record it belongs to. If someone with access to our database moves a value to another record or
field, the app reports it as unreadable instead of showing it in the wrong place.

**If your key leaks**, you can rotate it in Settings. Kagelin then creates a new key, a new
passphrase and a new recovery code, re-encrypts your content, and signs out your other sessions.
When that finishes, the old key is retired. Backups taken before then keep old-key ciphertext
for up to 30 days (Section 7).

If you lose both your passphrase and your recovery code, we cannot recover your data. There is
no support route that gets it back. Save the recovery code somewhere separate from the
passphrase when you're given it.

### Founding cohort

If you signed up for our earlier early-access waitlist (kagelin.app's homepage) as
part of the founding cohort, we hold that signup (email, cohort, invite/grant timestamps) in the
same database as registered accounts. When you confirm an app account using that same email, we
automatically check it against your waitlist signup and, on a match, apply the founding-cohort
offer to your account (see Section 8 of the [Terms of Service](/terms) for what that offer is).
This check is automatic and internal — the waitlist data isn't shared with any processor beyond
what's already listed in Section 4.

## 4. Who we share data with

We do not sell personal data, and we do not use it for advertising or remarketing. Kagelin has
no ads and no ad-tech integrations. We use these processors to operate the service:

- **Supabase**: database hosting and authentication.
- **Resend**: transactional email for signup confirmation and earlier early-access waitlist
  confirmations, sent from a verified `kagelin.app` domain.
- **Cloudflare (Turnstile)**: bot-prevention challenge on the sign-up, sign-in, and password reset
  forms.
- **Have I Been Pwned (pwnedpasswords.com API)**: checked when you set a password, to warn you
  if it's been exposed in a known breach. Only a 5-character prefix of your password's SHA-1
  hash is sent (k-anonymity); your password and account identity never leave your device for
  this check.
- **Google / Microsoft**: only if you connect a calendar or import from Google Tasks or
  Microsoft To Do, governed by your existing relationship with those providers as well as this
  policy. Kagelin's use and transfer of information received from Google APIs to any other app
  will adhere to the
  [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy),
  including the Limited Use requirements.
- **CalDAV providers**: only if you connect a third-party CalDAV server (such as iCloud, Fastmail,
  or Nextcloud), governed by that provider's own terms and privacy policy.
- **Cloudflare R2**: stores our nightly, GPG-encrypted (AES-256) full database backup, as a
  disaster-recovery backstop. Not accessible without the separately-held encryption passphrase.
- **Vercel**: provides aggregate, cookie-free page-view analytics for the kagelin.app marketing
  site. The app itself does not use Vercel Analytics.

We do not use a third-party error-monitoring or rate-limiting service. Errors are recorded
locally on your device (up to 30 recent records), and rate limits are enforced in memory by our
own server. Nothing is uploaded unless you choose to export a diagnostic bundle.

Each processor is bound by its own terms; we don't share data with anyone beyond what's needed
to run the listed feature.

## 5. Cookies, local storage, and anonymous telemetry

We use browser local storage / IndexedDB to keep the app responsive offline (this is core to how
the PWA works, not a tracking mechanism) and a session cookie for authentication (plus a temporary,
short-lived cookie used solely to complete the Google Tasks or Microsoft To Do OAuth import
handshake, which is deleted immediately upon consumption). We do not use third-party advertising or
analytics cookies (no Google Analytics or similar is integrated). The marketing site uses Vercel
Analytics for aggregate page-view counts; it sets no cookies and does not track you across sites.
The app itself has no analytics beyond the opt-in telemetry below.

### Anonymous usage telemetry (opt-in)

Kagelin can optionally send anonymous product-usage telemetry, off by default for everyone —
Guest Mode and registered accounts alike. You're asked to opt in via an in-app prompt, and can
turn it on or off any time in Settings → Privacy & Data.

If you opt in:

- We generate a random device ID, not tied to your account, email, or authenticated identity, and
  store it in your browser.
- We record only enumerated event types and counts — for example, that a focus session completed
  or a task was created — never task titles, habit names, notes, or any other content.
- Raw events are deleted after 30 days; only aggregate daily counts (like "42 focus sessions
  completed today") are kept longer, for product metrics.
- Your IP address is used in memory, at the moment a request is made, only to rate-limit abuse; it
  is never stored alongside telemetry data.
- Opting out immediately stops all telemetry and discards your device ID.

## 6. Your rights

### If you're in the EU/UK (GDPR)

You have the right to access, correct, delete, restrict, or port your personal data, and to
object to processing. Our legal basis for processing is **contract performance** (running the
account you signed up for) and **legitimate interest** (security, abuse prevention). We don't
currently have a formal EU representative under GDPR Article 27. **This is a known open gap, not
a claimed exemption.** Article 27's "occasional processing" exemption is narrowly interpreted
and generally doesn't cover an ongoing account-based SaaS, so it likely doesn't apply here once
EU users are real. We intend to appoint a representative (a low-cost annual service, not a law
firm) before actively recruiting EU users at scale. You can lodge a complaint with your local
data protection authority regardless.

### If you're in California (CCPA/CPRA)

You have the right to know what personal information we collect, to request deletion, to correct
inaccurate information, and to opt out of "sale" or "sharing" of personal information, which is
moot here since **we do not sell or share personal information** for cross-context behavioral
advertising. We do not discriminate against users who exercise these rights.

### If you're in India (DPDP Act, 2023)

See the dedicated section below. DPDP grants similar access/correction/erasure/grievance rights
and additionally requires a named grievance contact.

### CalOPPA (California)

This policy is posted at kagelin.app/privacy and describes the categories of information collected,
third parties we share with (Section 4), and how to request changes (contact us, Section 12).
We do not currently respond differently to browser "Do Not Track" signals, since we don't run
tracking scripts that would be affected by it.

### Regardless of jurisdiction

Every user, anywhere, can request account and data deletion by contacting us; see Section 7.

## 7. Data retention & deletion

We keep your data as long as your account is active. The in-app "Clear Cloud Data" feature
deletes your tasks, projects, habits, focus logs, and calendar events immediately. It does not
remove content cached on your device; sign out or clear your browser storage to remove that
local copy, and signing out also clears the cached encryption key on that device. **Full account deletion (profile, push subscription, connected-calendar records, stored OAuth
tokens, CalDAV credentials, and the underlying account itself) is currently handled manually during
open beta.** Email
[privacy@kagelin.app](mailto:privacy@kagelin.app) and we will delete all remaining personal data
within **30 days**. *(A self-serve "Delete my account" flow is planned before 1.0.)*

This doesn't reach our nightly encrypted database backups (Section 4): those roll off
automatically **30 days** after the night they were taken, regardless of when you delete your
account or data in between, since they're whole-database snapshots rather than per-account
records. The same applies to a content key rotation (Section 3): backups taken before its
re-encryption finished keep content encrypted under the old key until they roll off.

## 8. India DPDP Act notice & Grievance Officer

Under India's Digital Personal Data Protection Act, 2023 and the DPDP Rules, 2025, we act as a
**Data Fiduciary** and you as a **Data Principal**, regardless of your location. This section
applies in addition to, not instead of, the rest of this policy.

**Grievance Officer:** Achyuth S, [privacy@kagelin.app](mailto:privacy@kagelin.app). Per the
DPDP Rules, 2025, we will resolve grievances within **7 days** of receipt; this is a mandated
timeline for every data fiduciary, not a target we've chosen.

**Cross-border transfer:** your data may be processed on servers outside India (our processors'
infrastructure). The DPDP Act permits this except to countries specifically restricted by the
Indian government; none currently apply to our processors.

**Consent withdrawal:** disconnect optional features (calendar sync, push notifications, WebDAV)
any time in Settings; email us to withdraw consent to processing entirely (equivalent to account
deletion, Section 7).

**Government and legal requests:** for a registered account, the content passphrase means we
have nothing readable to hand over in response to a legal request, court order, or compulsion
order. We can supply account metadata (email, timestamps, item counts, schedule data), but not
task, habit, or event content, because we cannot read it either. This applies regardless of which
jurisdiction's authority is asking.

## 9. Children's privacy

Kagelin requires users to be at least 18 years old (see Terms of Service, Section 3). This
single threshold covers DPDP's definition of a child (under 18, requiring verifiable parental
consent, a flow Kagelin doesn't support), COPPA's under-13 threshold, and GDPR's 13-to-16
age-of-digital-consent range. There is no age-verification step beyond the account-creation
acknowledgment. If you believe someone under 18 has an account, contact us and we'll delete it.

## 10. Security

### Content encryption

Registered accounts must set a content passphrase; there is no skip. Before content leaves your
device, the app encrypts it with libsodium's XChaCha20-Poly1305. The passphrase is processed with
Argon2id (64 MiB memory, 3 iterations, 1 lane) and a random salt to derive a wrapping key; that
key wraps a random 32-byte master key. A recovery code wraps the same master key independently.
Neither the passphrase nor the recovery code is sent to us. We store ciphertext plus the salts
and wrapped keys needed to unlock it on your device.

Encrypted fields are task titles and descriptions; habit names, descriptions, and questions;
project and label names; calendar event titles, descriptions, locations, categories, and
metadata; external calendar names and usernames; imported habit file names and raw contents; and
habit check-in notes.

The app binds ciphertext to your user ID and the exact table, column, and row it belongs to
(AEAD associated data). Moving a value to another row or field makes it unreadable rather than
displaying it in the wrong place.

### What encryption does not cover

- **Schedule metadata.** Dates, priorities, durations, completion, recurrence, and item counts
  remain readable so reminders, sorting, sync, and analytics work.
- **Account identity.** Your email address and the existence of your account are managed by
  Supabase Auth and are not encrypted by Kagelin.
- **Calendar providers.** Events and tasks you sync with Google, Outlook, or a CalDAV server are
  visible to those providers; Kagelin stores its copy encrypted at rest. CalDAV requests are
  proxied on demand by our backend because of browser CORS limits, so CalDAV-synced items also
  pass through our proxy in plaintext in transit (never logged).
- **Calendar credentials (OAuth & CalDAV).** Google/Outlook refresh tokens (AES-GCM) and CalDAV
  usernames and passwords (AES-256-GCM) are encrypted at rest under a server-held key and
  accessible only to backend service-role code. This is not E2EE; the backend must decrypt them to
  call the provider.
- **WebDAV credentials.** Held in memory only for the session, sent per request through our
  proxy, and never written to a database or browser storage.
- **Backups and exports.** WebDAV backups and downloaded backup files are plain copies of your
  content; they are only as protected as the storage you choose.
- **Push notifications.** Payloads may pass through your browser's push service. Content-bearing
  payloads are encrypted before queueing; generic reminders contain only counts or item IDs.
  Delivery metadata (endpoint and timing) is still visible to the push service.
- **Telemetry.** Opt-in and content-free (Section 5).

### Access, integrity, and operations

- Row-level security scopes normal app access to your account. As the operator, we retain
  administrative access to the database for operations, debugging, and support. Content is
  ciphertext; we can see metadata and ciphertext, not plaintext content.
- Server-side backstops reject plaintext writes to encrypted fields after migration and reject
  writes under retired keys after re-sealing.
- Key rotation creates a new master key, passphrase, and recovery code, re-encrypts content, and
  signs out your other sessions. Backups taken before rotation keep old-key ciphertext until
  they age out (30 days).
- Calendar OAuth tokens (AES-GCM) and CalDAV credentials (AES-256-GCM) use random 12-byte IVs
  and a server-held key; both tables have no client-facing row-level-security policies (`REVOKE ALL`
  from `anon` and `authenticated`). The CalDAV proxy enforces HTTPS-only SSRF guards, strict
  path-prefix checks, and does not log ICS bodies, headers, or credentials.
- Transport uses HTTPS, and production sends HSTS. The app sets a restrictive content security
  policy, frame denial, and nosniff headers. Turnstile protects sign-up, sign-in, and password reset
  forms. HIBP password checks use k-anonymity.
- Rate limits are enforced in memory per server instance; there is no third-party rate-limit
  store. Local error diagnostics are capped at 30 records and scrubbed; nothing is uploaded
  unless you export a bundle.
- On lock or sign-out, the app purges the cached master key, persisted query cache, and displayed
  notifications. Optional auto-lock clears the key after inactivity.
- Nightly database backups are GPG-encrypted with AES-256 before upload to Cloudflare R2 and
  retained for 30 days.

No system is perfectly secure. A compromised device, browser extension, or unlocked session can
expose content while it is decrypted; we cannot guarantee absolute security.

## 11. Changes to this policy

We'll update the date at the top and, for material changes, notify registered users by email.

## 12. Contact

For privacy questions, data requests, or grievances under any jurisdiction above, contact
[privacy@kagelin.app](mailto:privacy@kagelin.app).
