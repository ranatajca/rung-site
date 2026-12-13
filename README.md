# rung.wearlab.io

Public site for Rung (operated by NOVAP Peptides LLC), served by GitHub Pages.

- `/privacy` and `/terms` are GENERATED from `~/rung/docs/policies/*.md` by `~/rung/scripts/build-legal.mjs`.
  Do not hand-edit their legal text here; change the source and rebuild. Restyling the template is fine.
- DNS: GoDaddy CNAME `rung` → `ranatajca.github.io`. Nameservers stay at GoDaddy.

## Site structure
- `/` home, `/start` signup, `/billing` card (Stripe Payment Element, setup mode), `/welcome`, `/privacy`, `/terms`, `404.html`.
- `assets/config.js` holds `APP_URL`, `STRIPE_PUBLISHABLE_KEY` and the free-to-start text. While `APP_URL` contains `TBD`,
  `/start`, `/billing` and `/welcome` run in demo mode and send nothing.
- `assets/site.css` styles every page. The legal pages keep their generated `<main>` text unchanged inside
  `<main class="legal"><div class="legal-card">…</div></main>`, with the shared header and footer around it.
  When `build-legal.mjs` regenerates them, give its template the same wrapper, the `/assets/site.css` link and the shared footer.

## Design and motion (Dec 2026 redesign)
- Fonts (Geist, Geist Mono, Instrument Serif; SIL Open Font License, licences in `assets/fonts/`) are served from this site, so no requests go to Google or any other third party.
- `assets/motion.js` runs the hero flow, the live "how it works" cards, the auto-playing example conversations, the rules visuals and the dashboard. It pauses off-screen and shows final states when the visitor has "reduce motion" switched on.
- Every store, shopper and number in the animations is an illustration and is labelled as an example.

## Positioning update (Dec 2026)
- Home sections: hero, How it works (#how), What it does (#plays), How it talks (#talk), Why Rung (#why), Dashboard, Pricing, FAQ.
- `/messaging` is the Messaging Policy. Its wording is copied exactly from the legal source; restyle only, never edit the text.
- `/start` shows the pricing box. Set `FREE_ALLOWANCE` in `assets/config.js` (for example "$100") to show the "Your first … in fees is free." line; leave it empty to hide it. `/billing` uses the same value unless the backend sends its own text.
