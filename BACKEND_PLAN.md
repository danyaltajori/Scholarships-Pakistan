# Scholarships Pakistan — Backend Architecture Plan

**Status: PLANNED ONLY — nothing in this document is implemented, deployed, or tested.**
**Date:** 7 December 2026 · **Version:** v1.1 Final QA, Phase 5
**Site:** https://danyaltajori.github.io/Scholarships-Pakistan/ (static GitHub Pages site + Firebase Auth/Firestore, Spark free plan)

This plan exists because the site's next features cannot be built safely in
client-side JavaScript. No admin panel, owner inbox, email/SMS reminder, or
server-side statistic is simulated anywhere on the live site, and none will
be until the infrastructure below exists.

## 1. What is planned vs implemented vs tested

| Feature | Status |
|---|---|
| Secure admin panel | **Planned** — not implemented, not tested |
| Admin owner inbox for user reports | **Planned** — not implemented, not tested |
| Email reminders (deadline alerts) | **Planned** — not implemented, not tested |
| SMS reminders | **Planned** — not implemented, not tested |
| Server-side statistics | **Planned** — not implemented, not tested |
| Scheduled deadline alerts | **Planned** — not implemented, not tested |
| Firebase Auth (Google + email/password) | Implemented (client SDK) — live sign-in not tested from sandbox |
| Firestore per-user data (`users/{uid}/…`) | Implemented (client SDK) — unauthenticated access tested live: denied (403) |
| `firestore.rules` covering all 8 subcollections | Written, in repo (`firestore.rules`) — **NOT deployed**; owner must publish it in the Firebase console |

Today, reports of incorrect information are saved under the reporting
student's own account and the student is asked to email them to
danyaltajori@gmail.com as well — the owner has **no inbox** to read them.
That is stated on the site (About → "For the site owner", Privacy Policy).

## 2. Principles (non-negotiable)

1. **No privileged operation in client-side JavaScript.** The browser code
   must never decide who is an admin, never read another user's data, and
   never hold a service-account key, API secret, or SMTP credential.
2. **Admin identity lives server-side only.** Admin status is a Firebase
   Auth **custom claim** (`admin: true`) set by a trusted server process
   (or by the project owner in the Firebase console / Admin SDK), never by
   a field a user can write. There must be **no `isAdmin` / `role` field in
   any user-writable Firestore document** — the current code has none, and
   none may be added.
3. **Validate every request server-side.** Re-check authentication,
   authorisation, data types, lengths and ownership in the function, even
   if the client already checked them. Never trust a uid, timestamp, or
   status value sent by the client.
4. **Secrets stay in the server environment.** All third-party keys
   (email/SMS providers) live in Cloud Functions config / Secret Manager,
   never in the repo, never in the site's JavaScript, never in `index.html`.
5. **Least privilege.** The admin can read reports and publish corrections;
   the admin cannot browse students' saved scholarships, tracker notes, or
   profiles. Student data stays under `users/{uid}/…` with the existing
   uid-equality rules.
6. **No silent migration or deletion.** Any future data migration must be
   reviewed, backed up, and announced; user records are never deleted by
   an automated job.

## 3. Recommended infrastructure

- **Cloud Functions for Firebase (2nd gen, Node.js)** on the existing
  project `scholarships-pakistan`. This requires upgrading from the Spark
  (free) plan to the **Blaze (pay-as-you-go)** plan, because outbound
  network calls (email/SMS providers) are blocked on Spark. Blaze has a
  free monthly allowance; typical use here (a few hundred emails a month)
  should stay inside or near it, but the owner must check current pricing
  before enabling it — costs are not promised here.
- **Firebase Admin SDK** inside the functions only (service account).
- **Firestore** as the data store, with the `firestore.rules` already in
  the repo published first (owner action, Firebase console → Firestore →
  Rules → Publish).
- **Cloud Scheduler** (built into Firebase scheduled functions) for
  deadline alerts and statistics aggregation.
- No new database, no new hosting, no new auth provider.

## 4. Feature designs

### 4.1 Secure admin panel
- A separate, minimal admin page (not part of the public site, or a
  hidden route that renders nothing without a valid admin claim).
- Sign-in with the owner's Google account; the function checks
  `request.auth.token.admin === true` (custom claim) on **every** call.
- Admin actions are callable Cloud Functions, not direct Firestore writes:
  `listReports`, `markReportReviewed`, `publishCorrection`.
- `publishCorrection` writes only to a `corrections` queue / the public
  directory data after validation; it never writes into `users/{uid}/…`.
- Audit log: every admin action writes an append-only entry
  (`adminAudit/{timestamp}`) with admin uid, action, and target id.

### 4.2 Admin owner inbox for reports
- Today reports are written by the client to `users/{uid}/reports/{ts}`
  (write-only; no read path). With a backend, a callable function
  `submitReport` validates the report (field name, scholarship id,
  message length, no personal data beyond the reporter's uid) and copies
  it to a server-side collection `reports/{id}` that only the admin claim
  can read.
- The admin panel lists unread reports, marks them reviewed, and links
  each report to the scholarship it concerns. The student still sees
  their own copy under their own uid.
- **Do not** expose reports publicly and **do not** email report contents
  to any address other than the owner's.

### 4.3 Email reminders
- Opt-in only, per user, stored as `users/{uid}/notifications/prefs`
  (already exists client-side; the function must re-read it server-side).
- Transactional provider via the function (e.g. SendGrid or the Firebase
  Trigger Email extension). The provider key lives in Secret Manager.
- A scheduled function runs daily (Asia/Karachi morning) and, for each
  user with reminders on, finds saved/tracked scholarships closing in
  30/15/7/3 days and sends **one digest email per user per day at most**.
- Every send is recorded (`users/{uid}/notifications/sent/{id}`) so a
  retry or a second run cannot double-send. Unsubscribe link in every
  email; unsubscribing sets the pref off.
- Content: scholarship name, deadline (PKT), official apply link. No
  profile data, no notes, no other user's data in any email.

### 4.4 SMS reminders
- Same trigger as email, only for users who explicitly opt in with a
  verified phone number. Provider (e.g. Twilio) called from the function
  only; the number is stored under the user's own document and never
  logged.
- Costed per message by the provider — the owner must confirm the budget
  before enabling; SMS is the most expensive item in this plan and is
  optional. Email first, SMS only if the owner funds it.

### 4.5 Server-side statistics
- A scheduled function aggregates **counts only** (total users, saves per
  scholarship, tracker-stage counts, most-searched terms) into a public
  read-only document, e.g. `publicStats/current`.
- Never aggregate or publish anything that identifies a student: no
  names, emails, uids, notes, CGPA, age, province, or free-text content.
  Counts below a small threshold (e.g. fewer than 5) must not be
  published per scholarship, so an individual cannot be inferred.
- The site reads `publicStats/current` and displays it; if the document
  is absent, the site shows nothing rather than a fabricated number.

### 4.6 Scheduled deadline alerts
- Same daily scheduled function as 4.3. It computes deadlines from the
  same central status logic the site uses (verified/expected/varies/
  rolling/unknown), in Asia/Karachi, and creates in-app notifications
  (already rendered client-side) plus email where opted in.
- A deadline change in the directory data must flow through the same
  function on the next run — no separate hard-coded deadline list.

## 5. Security rules changes required (with the backend)

The `firestore.rules` in the repo already covers all 8 user
subcollections with `request.auth.uid == userId`. With an admin, add:

- A `reports` top-level collection: `allow read: if request.auth != null
  && request.auth.token.admin == true; allow create: if <validated by
  function only — clients write via the callable function, not directly>;`
  (prefer function-only writes; direct client writes to `reports` stay
  denied).
- A `publicStats/current` document: `allow read: if true; allow write:
  if false;` (only the Admin SDK / functions can write it).
- An `adminAudit` collection: admin-read-only, function-written.
- Keep the deny-all fallback. Publish rules only after testing them
  with the Firebase emulator / rules playground against a test account
  and an admin-claim account — never test rules by editing them live
  against real user data.

## 6. Rollout order (when the owner approves)

1. Owner publishes `firestore.rules` from the repo in the Firebase console
   and confirms dashboard cloud sync on a second device.
2. Upgrade the Firebase project to Blaze; set a billing budget alert.
3. Set the admin custom claim for the owner's account (Admin SDK script
   run once by the owner, or console).
4. Deploy `submitReport` + admin read functions; build the minimal admin
   page; test with a test student account and the admin account.
5. Deploy the daily scheduled function with **email only**, opt-in only,
   one digest per user per day, send-logging on.
6. Deploy server-side statistics aggregation; display only when the
   public document exists.
7. SMS only after a separate cost decision by the owner.
8. At every step: test, then deploy, then verify live, keeping the
   previous working version as the rollback.

## 7. What this plan deliberately does not include

- No in-app account deletion yet (today: email the owner; the owner
  deletes the Auth account + Firestore data in the console). A
  `requestAccountDeletion` function can be added later; it must delete
  Auth + all `users/{uid}/…` documents and confirm by email.
- No payment handling, no ads management, no user-to-user messaging.
- No migration of the directory into Firestore — the directory stays
  inline HTML until a separate decision is made; moving it would need
  its own plan (public read rules, admin-only writes, cache behaviour).

## 8. Feedback & Rating — spam controls (implemented 8 Dec 2026)

Anonymous feedback (top-level `feedback` collection) is live on the site
with these controls, and no backend:

- Firestore rules validate every create: exactly five fields, rating in
  [1..5], category in the six-value enum, message 10–1000 chars, recommend
  boolean, createdAt timestamp. Reads are owner-UID-only.
- Client-side: hidden honeypot field, 5-second minimum between first
  seeing the form and submitting, one submission per browser per 24 hours
  (localStorage — per browser, not per person).
- No average rating is published on the public site; the owner-only
  dashboard shows totals only from real documents.

NOT implemented (still needs Cloud Functions): server-side rate limiting,
CAPTCHA / App Check, cross-browser duplicate detection, and abuse
reporting on feedback. Until those exist, the rules validation is the
real defence; the client-side controls only slow casual abuse.
