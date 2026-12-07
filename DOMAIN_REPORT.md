# Scholarships Pakistan — Custom Domain Recommendation

**Date:** 7 December 2026 · **Status: RECOMMENDATION ONLY — nothing purchased,
nothing configured.** Buying or connecting a domain needs the owner's
explicit decision.
**Current live address:** https://danyaltajori.github.io/Scholarships-Pakistan/
**GitHub Pages hosting stays free either way.**

## 1. Recommendation

**Buy `scholarships-pakistan.com`** — exact match to the site name, the
presenter's pick, and the easiest address to say, share and remember.

| Domain | Availability (who.is, 7 Dec 2026) | Notes |
|---|---|---|
| **scholarships-pakistan.com** | **Available** — no WHOIS record | Recommended. Exact match. |
| scholarshipspakistan.com | Available — no WHOIS record | Fallback: same words, no hyphens, harder to read aloud. |
| pakistan-scholarships.com | Available — no WHOIS record | Fallback: reversed word order, still clear. |

Availability was checked on who.is on 7 Dec 2026; availability can change
at any time, so re-check at the moment of purchase. (Sandbox DNS could not
be used for this — it answers every name, including names that do not
exist.)

## 2. Price (re-checked 7 Dec 2026 — do not use the 6 Dec figures as current)

Prices are as published by the registrars in November–December 2026 and
must be confirmed at checkout; registrars change prices without notice.

| Registrar | `.com` register | `.com` renewal | Transfer in | WHOIS privacy | Notes |
|---|---|---|---|---|---|
| **Porkbun** | **$11.81/yr** | **$11.81/yr** | $11.81 | Free | Flat price every year, ICANN fee included. No first-year trick. Cheapest simple option. |
| Cloudflare Registrar | $11.17/yr | $11.17/yr | $11.17 | Free | Sells at registry cost, no markup; requires a Cloudflare account. |
| Dynadot | ~$11.62/yr | ~$11.62/yr | ~$11.62 | Free | Close second; fees included. |

- **One year at Porkbun: $11.81** (about Rs 3,000–3,500 at current bank
  rates — check the rate at payment time; no exchange rate is promised
  here). Five years: $59.05.
- Porkbun raised `.com` from $11.08 to $11.81 on 1 Nov 2026 after
  Verisign raised the wholesale fee ($10.26 → $10.97). Future wholesale
  rises will pass through the same way at every registrar.
- **Free alternative (not a `.com`):** the GitHub Student Pack gives a
  `.me` domain free for 1 year via Namecheap (`.me` only, not `.com`;
  renews at the normal rate after year one). Only worth it if the owner
  wants to pay nothing for the first year and accepts a `.me` address.
- Do **not** buy from GoDaddy for this: low first-year prices with much
  higher renewals, and paid WHOIS privacy.

## 3. DNS — what connecting it involves (GitHub Pages)

1. Buy the domain at the chosen registrar.
2. In the registrar's DNS settings, point the site at GitHub Pages:
   - Apex (`@`): A records to GitHub Pages' IPs (listed in GitHub's
     Pages documentation — read them at setup time, do not copy IPs from
     memory).
   - `www`: CNAME to `danyaltajori.github.io`.
   - Alternatively, use only the CNAME route if the registrar supports
     apex aliasing (Cloudflare and Porkbun both do).
3. In the repository: Settings → Pages → Custom domain →
   `scholarships-pakistan.com` → Save. GitHub creates a `CNAME` file in
   the repo (a text file — it can be pushed the same way as the other
   site files) and provisions HTTPS automatically (Let's Encrypt).
4. DNS changes take minutes to a few hours to spread; HTTPS provisioning
   can take up to ~24 hours. Until then the github.io address keeps
   working — nothing breaks during the changeover.
5. Decide the `www` question once: redirect `www` → apex or apex →
   `www`, and keep the canonical URL consistent (see §5).

## 4. HTTPS, redirects, and what stays working

- **HTTPS:** automatic and free via GitHub Pages once the custom domain
  is saved and DNS is right. Enforce HTTPS in Pages settings.
- **Redirects:** GitHub Pages automatically redirects the old
  `danyaltajori.github.io/Scholarships-Pakistan/` address to the custom
  domain once it is configured — existing shared links keep working.
- **Hosting:** still free on GitHub Pages; the only cost is the domain
  itself (~$12/year).
- **Site code:** no code change is needed to move — the site is a static
  single file with relative asset paths. Only the canonical URL, sitemap,
  `robots.txt` sitemap line, and JSON-LD `url` should be updated to the
  new domain after the move (a small patch, tested and pushed the same
  way as any other change).

## 5. Analytics and AdSense implications

- **Google Analytics (GA4, G-NXBPN2SKX5):** no change needed. The same
  measurement ID works on the new domain; traffic will simply start
  arriving from the new hostname. Historical data stays in the same
  property. (Optional: add the new domain to the property's data-stream
  settings so the stream lists it.)
- **AdSense — the important one:** AdSense approval is **per domain**.
  The current review (requested 6 Dec 2026 for `danyaltajori.github.io`)
  covers only the github.io address. After moving, the owner must:
  1. Add the new domain as a site in AdSense and verify it (a fresh
     `ads.txt` must be served at the **new domain's root** —
     `https://scholarships-pakistan.com/ads.txt` — with the same
     publisher line `google.com, pub-2904709202122075, DIRECT,
     f08c47fec0942fa0`).
  2. Request a **fresh review** for the new domain (again usually a few
     days, up to 2–4 weeks). Earnings and approval do **not** transfer.
  3. Keep the github.io site verified in AdSense as well, so the old
     address stays eligible during the changeover.
- **AdSense payments profile:** still incomplete (Address Line 1 and
  Town/City empty). The owner must fill those in AdSense before any
  payment, on either domain. No payment details were changed by anyone
  in this project.
- **SEO:** update the canonical URL, sitemap `loc`, and JSON-LD `url` to
  the new domain; keep the old github.io URLs redirecting. Expect a
  short period (days to a couple of weeks) while search engines re-index
  the new address; rankings for a small site like this are not expected
  to be materially affected either way.

## 6. Decision needed from the owner

1. **Name:** `scholarships-pakistan.com` (recommended), or one of the
   fallbacks, or stay on github.io?
2. **Timing:** buy and connect now, buy now and connect later, or stay
   free on github.io?
3. **Title:** keep the site title "Scholarships Pakistan" (recommended —
   it already matches the domain), or change it?

Nothing will be purchased or configured until the owner answers. If the
answer is "buy now", the next steps are: buy at Porkbun ($11.81), add the
DNS records, set the custom domain in the repo's Pages settings, wait for
HTTPS, then patch the canonical/sitemap/JSON-LD URLs and re-verify the
live site.
