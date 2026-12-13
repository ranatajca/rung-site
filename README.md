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
