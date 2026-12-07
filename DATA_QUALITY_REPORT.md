# Scholarships Pakistan — Internal Data Quality Report

**INTERNAL DEVELOPMENT REPORT — not a public page and not an admin
dashboard. Do not publish it as a site feature.**
**Date:** 7 December 2026 · **Checked by:** Final QA Phase 5 (jsdom audit of
the live file + the Phase 1 verification trail)
**Records audited:** 28 (18 abroad + 10 Pakistan) · **File:**
`index.html`, live commit `198fc26d`, MD5 `bfe19997…`

## 1. Summary

| Check | Result |
|---|---|
| Total records | 28 |
| Duplicate ids / names | **0 / 0** |
| Expired opportunities still marked open | **0** |
| Records with no official URL | **0** (all 28 have `url` + `apply`) |
| Records with no eligibility text | **0** |
| Records with no funding info | **0** |
| Records with `lastVerified` | 28/28 — all **7 Dec 2026** |
| Records with `lastUpdated` | **5/28** (see §5) |
| Fake / placeholder deadlines (`2027-12-31` etc.) | **0** |
| Records with a null deadline | 6 — all honest rolling/varies cases (§2) |

## 2. Missing deadlines (6 records, all honest — none invented)

| Record | Deadline | Kind | Status | Note |
|---|---|---|---|---|
| DAAD — EPOS & Research Grants | null | varies | Closed | Deadlines vary by course; PhD portal closed 31 Aug 2026. No single date exists. |
| HEC Need-Based Scholarships | null | rolling | Rolling | Awarded per semester through the university; no central date. |
| Diya Pakistan Scholarship | null | rolling | Not verified | Rolling per third-party guides; official page blocked by robot challenge. |
| Papa Jani (Parwaaz) | null | rolling | Rolling | Official page: "Applications Open All Year". |
| Pakistan Bait-ul-Mal (IFA) | null | rolling | Not verified | Rolling, paper form via institution; official site DNS failure at check time. |
| BISP Scholarships for Undergraduates | null | varies | Closed | Portal currently closed; no new round announced by HEC. |

No record carries a fabricated deadline. The status engine now supports a
first-class "Deadline Unknown" state (added Phase 1); no record needs it
today.

## 3. Unverified records (3 — marked NOT VERIFIED on the site)

| Record | Why unverified | What the site shows |
|---|---|---|
| Diya Pakistan | Official page blocked by robot/security challenge (checked twice, 6–7 Dec 2026). Rolling / ≥60% / 20–30-day review corroborated by third-party guides only. | NOT VERIFIED badge + verifyNote. |
| CM Punjab Honhaar | Official portal unreachable (DNS/connection failure). Phase-IV closed 19 Nov 2026 (extended from 9 Nov) corroborated by Punjab Education Department announcement + university pages. | NOT VERIFIED badge + verifyNote. **Caution:** the stored deadline 2027-11-09 is an *estimate* for the next cycle based on the 2026 dates, not an announced date. The visible label is honest ("watch PHEC for the next phase"), but the stored date should be replaced the moment PHEC announces the next phase. |
| Pakistan Bait-ul-Mal | pbm.gov.pk DNS failure at check time. Rolling, income below Rs 74,000/month, paper form, up to Rs 150,000/year corroborated by university + guide sources. | NOT VERIFIED badge + verifyNote; Forms page linked. |

## 4. Corroborated-only records (not directly read from the official page)

| Record | Status | Basis |
|---|---|---|
| Chevening | 2027-28 cycle closed 6 Oct 2026, 11:00 UTC; next cycle "expected around August 2027 (not announced yet)". | Chevening's own timeline + unanimous third parties; the live apply page states no status. Label softened in Phase 1. |
| PEEF | Inter/BS 15 Dec 2026; Master's 30 Dec 2026 (KP merged districts). | HED KP newspaper ad INF(P) 5547/26 (Daily Aaj, 16 Nov 2026). peef.org.pk returned only a 9-month-old cached homepage; HED page only a cookie banner. |
| HEC USEP | Deadline 31 Dec 2026 + CGPA 2.5. | HEC's 3 Dec 2026 announcement as reported in the press. The official USEP page itself gives **no CGPA number and no deadline** — only "strong academic performance". The site therefore treats CGPA 2.5–2.99 as **Possibly Eligible, never Eligible**, with the uncertainty explained and linked. The record's `deadlineKind` is "verified" because the deadline is HEC-announced; strictly, "corroborated" would be the more precise label — flagged here, not changed, because the visible label already carries the "HEC announcement, 3 Dec 2026" attribution. |
| GKS (Global Korea Scholarship) | Expected February 2027. | The stored apply URL is still the **February 2026** notice on the embassy site. The 2027 call URL must replace it when published; the visible label says "Expected February 2027 (2026 window: 12–25 Feb)" and is honest about that. |

## 5. Verification metadata coverage (Task 18)

Every record supports: `id`, `name`, `institution` (provider),
`url` (official source), `apply` (application instructions + URL),
`deadline`, `deadlineKind`, `funding` + `fundingType`, `eligibility`,
`lastVerified`, and verification status (`notVerified` flag + `verifyNote`
where applicable). Coverage is 28/28 for all of these.

**Gap — `lastUpdated`: only 5/28 records carry it.** The field was
introduced in Final QA Phase 5 and set to `7 Dec 2026` only for the five
records whose content was actually edited in Final QA Phase 1
(USEP, BISP, MEXT, Chevening, PEEF). The other 23 records have no
`lastUpdated` because no edit date is genuinely known for them — the date
was **not** back-filled, because that would be fabrication. Rule going
forward: set `lastUpdated` to the edit date whenever a record's content is
next changed, and never copy `lastVerified` into it (verification and
editing are different events).

Other metadata notes:
- `addedDate` exists on 2 records only (HEC Balochistan & FATA Batch-V,
  2026-12-06; USEP, 2026-12-07) — correct, because only those two have a
  confirmed added date. Never invent one for the other 26.
- `openingDate` exists on 2 records only (Türkiye Burslari 2027-01-10,
  Australia Awards 2027-02-01) — both verified against official sources.
- `deadlineKind` distribution: verified 9, expected 12, varies 3,
  rolling 4. Status distribution (7 Dec 2026, PKT): closing 5, open 6,
  upcoming 3, closed 9, rolling 2, not verified 3 — open now 13.

## 6. Incomplete eligibility criteria (qualitative)

No record lacks eligibility text, but these are inherently partial and the
site says so where it matters:
- **Erasmus Mundus, DAAD, Eiffel:** eligibility and deadlines vary by
  programme/course/institution; the site directs the student to the
  official catalogue or nominating institution instead of giving one
  number. Correct approach — do not collapse them into a single rule.
- **USEP CGPA:** unconfirmed (see §4). Checker rule is uncertainty-aware
  by design.
- **BISP:** round closed; eligibility applies to the next round when HEC
  announces it.
- **Honhaar / Diya / Bait-ul-Mal:** eligibility text is present, but the
  underlying programme details are unverified (see §3).

## 7. Broken URLs

No broken apply URL was confirmed in the sandbox checks of 6–7 Dec 2026.
Inconclusive from the sandbox (need a real-browser re-check, not a
sandbox fetch): Diya (robot challenge), Honhaar (DNS/connection failure),
PEEF (empty reply), Bait-ul-Mal (empty reply), Chevening (timeout),
MEXT (403). None of these was replaced with a guessed URL; the existing
official URLs were kept and the records marked accordingly.

## 8. Content-accuracy fixes made in this phase (Phase 5)

- Open Graph + Twitter descriptions said "**28 verified scholarships**"
  and the JSON-LD WebSite description said "**Verified scholarships**".
  That overstated the position (3 records NOT VERIFIED, 12 expected
  dates). Changed to "28 scholarships" / "Scholarships for Pakistani
  students" in `index.html` (meta description likewise: "verified
  deadlines" → "deadlines").
- No `og:image` / `twitter:image` exists: there is no raster brand image
  in the repo (the emblem is SVG; social platforms need PNG/JPG). Do not
  add the tags until a real image is uploaded. A 1200×630 OG image made
  from the emblem is the missing asset; the 180×180 Apple Touch Icon PNG
  (already built, awaiting owner upload) is too small for a proper share
  card.
