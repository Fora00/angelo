# angelo — read this first

The site of **Purple Ink Games**, Angelo Tappa's independent board-game studio
(Crystal Echoes, SketchINK). The studio's real site is still the WordPress one
at **purpleinkgames.com**; this one is built alongside it as a **noindex preview**
(GitHub Pages, `.github/workflows/deploy.yml`), and Angelo then decides between
keeping WordPress (he edits it himself) and this site. It does not claim the real
domain until he does. Plan: `plan/ROADMAP.md`. No repo and no deploy yet. A standalone repo built from the
**website factory**: everything needed to install, check and build is inside
this folder.

| Folder | What |
|---|---|
| `site/` | The Astro site (package `angelo`). Games are a content collection in `src/content/games/`; per-game palettes in `src/components/GameTheme.astro`. |
| `vendor/` | **Copied from the factory by `pnpm sync angelo` — never edit here.** `@factory/common`, `@factory/design-system`, `tsconfig.base.json`, the factory's CONVENTIONS and DECISIONS. |
| `ispiration/` | Material supplied by Angelo (`Testo sito.docx`, box art, logos, photos). Read-only reference: copy into `site/src/assets/` to use one. |
| `sito-attuale/` | Snapshot of the live WordPress site (2026-12-01): every page's HTML and every image's original. Read-only, git-ignored — see its README. |
| `scripts/` | `precommit.sh` (the git hook). The a11y gate is the factory's `vendor/scripts/a11y.mjs`. |
| `plan/` | This project's memory between sessions (git-ignored): BRIEF, ROADMAP, RESUME, DECISIONS. |

## At the start of every session

1. Read `plan/ROADMAP.md` (the header is the current state), then `plan/RESUME.md` and `plan/BRIEF.md`.
2. Read `vendor/plan/CONVENTIONS.md` before writing code — the factory's rules apply here too.
3. Run `pnpm vendor:check`: if `vendor/` was edited by hand, stop and say so.

## Commands

`pnpm install` · `pnpm dev` · `pnpm check` · `pnpm build` · `pnpm budget` (100 KB first visit, zero JS) ·
`pnpm a11y [--only light|dark]` · `pnpm responsive [--shots <dir>]` · `pnpm vendor:check`.
Preview build as CI does it: `cd site && SITE_BASE=/x/ SITE_ORIGIN=https://fora00.github.io PUBLIC_DEMO=1 pnpm build`,
then `pnpm budget --base /x/` and `pnpm a11y --base /x/`. Every internal path goes through
`url()` (`site/src/lib/path.ts`); rebuild with plain `pnpm build` afterwards.
pnpm only, never npm/yarn. The pre-commit hook runs vendor check, check, build, budget and a11y.

## Shared code

A change to `vendor/` is a change to the factory: make it in the factory repo
(`common/` or `design-system/`), then run `pnpm sync angelo` there and `pnpm install`
here if a package.json changed. An edit made directly in `vendor/` is reported as
drift and blocks the next sync.

## At the end of every session

1. Prepend a session block to `plan/RESUME.md` (same template, newest first, max **5** blocks; older ones collapse into `## Archive`).
2. Update the three-line header of `plan/ROADMAP.md`.
3. A choice a future session might reverse → append to `plan/DECISIONS.md`.

## Never

- Edit `vendor/` (see above) or anything under `ispiration/` or `sito-attuale/`.
- Run `git`, create a repo, push or deploy without the user saying so.
- Point the site at purpleinkgames.com (default origin, canonical) or drop `PUBLIC_DEMO`
  before Angelo has chosen this site over WordPress.
- Add client JS without an explicit request: the site ships zero JS and `pnpm budget` enforces 100 KB.
- Put "Knights Creations" on the site: it is the studio's superseded name (`plan/DECISIONS.md`).
