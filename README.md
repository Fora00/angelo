# purpleinkgames.com

Sito di Purple Ink Games — casa editrice indipendente di giochi da tavolo
(Crystal Echoes, SketchINK).

Static site: **Astro 7 + Tailwind CSS 4**, zero client JS, built from the website
factory: shared SEO, i18n and JSON-LD come from `@factory/common`, tokens from
`@factory/design-system` (both in `vendor/`, written by `pnpm sync angelo` in the
factory — never edit them here).

## Commands (pnpm only)

| Command | Action |
| --- | --- |
| `pnpm install` | Install dependencies |
| `pnpm dev` | Dev server |
| `pnpm check` | Type-check (`astro check` + the vendored packages) |
| `pnpm build` | Production build to `site/dist/` |
| `pnpm budget` | First-visit weight of each page against 100 KB, after a build |
| `pnpm a11y` | WCAG AA gate (pa11y) over every built page, light and dark |
| `pnpm vendor:check` | Fails if `vendor/` was edited by hand |

## Structure

- `site/src/site.config.ts` — the single source for name, domain, locales, links (feeds `<Seo>`, JSON-LD, robots, sitemap)
- `site/src/content/games/` — one Markdown entry per game; `/giochi/<slug>/` is built from it
- `site/src/components/GameTheme.astro` — each game's palette, scoped to its own page
- `site/src/pages/og/` — 1200×630 link-preview images, composed at build time
- `vendor/scripts/budget.mjs` — the 100 KB check over every built page (from the factory)

## Contapunti

Rifatti come pagine del sito al posto delle app Godot web (82 MB Crystal Echoes,
42 MB SketchINK), con la grafica delle app originali. Sono, con il banner dei
cookie, l'unica parte del sito con JavaScript (`plan/DECISIONS.md`, 2026-12-02).

| Pagina | Cosa fa |
| --- | --- |
| `/giochi/sketchink/contapunti/` | 2–6 giocatori, obiettivo 30 punti Inchiostro, partita salvata sul dispositivo |
| `/giochi/crystal-echoes/contapunti/` | Segnapunti: due Comunità per giocatore, vale la più bassa, spareggi del regolamento |
| `/giochi/crystal-echoes/contapunti/comunita/` | Calcolatore: griglia 4×4, le 31 carte, abilità calcolate (scelte al massimo) |

- Logica: `site/src/lib/crystal-echoes/` (`cards.ts`, `score.ts`, `ranking.ts`),
  `site/src/lib/sketchink/scorer.ts`; interfaccia in `site/src/scripts/`.
- **PWA**: ogni app ha manifest e service worker nel proprio percorso
  (`site/src/lib/apps.ts`, `…/contapunti/manifest.webmanifest.ts`, `sw.js.ts`), icone in
  `site/public/giochi/*/contapunti/icons/`. Si installano e funzionano offline.
- Dati delle carte: `plan/carte-crystal-echoes.md` (estratti dall'app live).
- Test: `cd site && pnpm test`. Interfaccia solo in italiano (anche su `/en/`).
- Da fare: confrontarli con l'app Godot in una partita vera (Angelo).

## Inglese

`/en/…` per 32 pagine: le rotte bilingui sono in `site/src/pages/[...lang]/`, i testi
inglesi in `site/src/content/en/` (solo le parole; immagini e dati restano nei file
italiani, `site/src/lib/l10n.ts`). Privacy, Termini e contapunti solo in italiano
(`ITALIAN_ONLY` in `site/src/lib/locale.ts`). Fonte: l'inglese di Angelo, `plan/live-en/`.
