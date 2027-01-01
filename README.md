# Sparse Computation

An editorial, dependency-free multi-page website for
[sparsecomputation.ai](https://sparsecomputation.ai), built for GitHub Pages.

## Pages

- `index.html` — Landing page (full-bleed hero, practice & briefing band,
  transformation pillars, governance anchor, conversion band, atmospheric footer)
- `capabilities.html` — AI-Native Outcomes, Data & AI Transformation, Digital
  Transformation, and engagement models
- `outcomes.html` — Representative engagement archetypes & outcome framing
- `governance.html` — Enterprise security, residency, evaluation, and ownership
- `approach.html` — Operating principles & delivery philosophy
- `contact.html` — Direct inquiry page with static-friendly form handling
- `privacy.html` — GDPR privacy and cookie notice

## SEO, Security & EU Privacy

- `robots.txt`, `sitemap.xml`, and RFC 9116 `.well-known/security.txt` are included at the site root.
- Structured data (`application/ld+json`) and Open Graph / Twitter Card tags are included across all pages.
- **Self-hosted fonts (`assets/fonts/`):** `Inter` and `Newsreader` (`latin` + `latin-ext`) are served locally with zero third-party font requests.
- **Strict prior opt-in GA4 (`G-S7384015SX`):** Zero requests are made to Google Analytics unless the visitor explicitly clicks **Accept**; declining revokes consent and clears `_ga*` cookies.
- **OWASP Hardening:** Strict `<meta http-equiv="Content-Security-Policy">` (no `'unsafe-inline'` in `script-src`, hCaptcha origins scoped strictly to pages with forms), `Referrer-Policy: strict-origin-when-cross-origin`, zero `innerHTML` DOM sinks in `script.js`, and `rel="noopener noreferrer"` on external links.

## Preview locally

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>.

## Live Form Delivery & Bot Protection (Web3Forms + hCaptcha)

Both the Executive Briefing modal (`index.html`) and Contact form
(`contact.html`) submit directly via JSON POST to
`https://api.web3forms.com/submit` (delivering inquiries straight to
`ivan@sparsecomputation.ai`), protected by Web3Forms' server-side `botcheck`
honeypot and lazy-loaded **hCaptcha** (free-tier Web3Forms sitekey, loaded
explicitly only on `contact.html` or when the briefing modal is opened), with
a graceful `hello@sparsecomputation.ai` fallback if the network is unavailable.
Enable **hCaptcha** in the Web3Forms dashboard (`app.web3forms.com`) to enforce
server-side verification on all submissions.

## Publish with GitHub Pages

This folder is the root of `sparse-computation-ai/sparse-computation-ai.github.io`:

1. Push to `main`.
2. In **Settings → Pages**, publish from `main` branch and `/ (root)`.
3. Custom domain is configured via `CNAME` (`sparsecomputation.ai`).

## Before Launch

- Confirm `hello@sparsecomputation.ai` receives mail (or update email links).
- Optional: self-host `Newsreader` and `Inter` WOFF2 font files under `/assets/fonts/`
  if you want zero third-party font requests.
- Optional: re-add `<meta name="robots" content="noindex, nofollow" />` if the
  site should stay unindexed before public launch.
