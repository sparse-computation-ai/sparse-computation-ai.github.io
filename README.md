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

## SEO & Analytics

- `robots.txt` and `sitemap.xml` are included at the site root.
- Structured data (`application/ld+json` for `Organization` / `ProfessionalService`, `WebSite`, `Service`, and `BreadcrumbList`) and Open Graph / Twitter Card tags are included across all pages.
- Google Analytics 4 (`G-S7384015SX`) is configured with **Google Consent Mode v2** (`analytics_storage: 'denied'` by default until accepted via the floating cookie banner, with a **Cookie settings** toggle in every footer).

## Preview locally

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>.

## Connecting Live Form Delivery

Both the Executive Briefing modal (`index.html`) and Contact form
(`contact.html`) work immediately in static mode via a graceful pre-filled
`mailto:hello@sparsecomputation.ai` fallback.

To enable automated POST submissions (e.g. Formspree, Web3Forms, or a Cloudflare
Worker with Turnstile), set the `data-endpoint` attribute on:

- `<form class="modal-form" data-briefing-form data-endpoint="https://...">` in `index.html`
- `<form class="contact-form" data-contact-form data-endpoint="https://...">` in `contact.html`

## Publish with GitHub Pages

This folder is the root of `sparse-computation-ai/sparse-computation-ai.github.io`:

1. Push to `main`.
2. In **Settings → Pages**, publish from `main` branch and `/ (root)`.
3. Custom domain is configured via `CNAME` (`sparsecomputation.ai`).

## Before Launch

- Confirm `hello@sparsecomputation.ai` receives mail (or update email links).
- Update the LinkedIn link in the page footers once the Sparse Computation LinkedIn Company Page is created (currently linked to `https://www.linkedin.com/in/ivan-filkovic/`).
- Optional: self-host `Newsreader` and `Inter` WOFF2 font files under `/assets/fonts/`
  if you want zero third-party font requests.
- Optional: re-add `<meta name="robots" content="noindex, nofollow" />` if the
  site should stay unindexed before public launch.
