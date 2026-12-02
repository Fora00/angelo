import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import { seoFields } from "@factory/common/content";

/**
 * Astro 7: the legacy collections API is gone. Every collection needs a
 * `loader`, config lives here, and `render()` is imported from `astro:content`
 * rather than called on the entry. See DECISIONS.md.
 */

/**
 * A game's accent colours, light and dark.
 *
 * Both are required rather than derived. A single set applied to `--accent`
 * would override the design system's dark-mode block too, so a game themed for
 * white paper would keep its dark-on-dark button when the viewer prefers dark.
 * See `GameTheme.astro` for how these are scoped.
 */
const themeColors = z.object({
  /** Buttons, links. Must carry `contrast` text at 4.5:1. */
  accent: z.string(),
  accentHover: z.string(),
  /** Tinted background for ghost buttons and quiet blocks. */
  accentMuted: z.string(),
  /** Text colour that sits ON `accent`. */
  accentContrast: z.string(),
});

const games = defineCollection({
  loader: glob({ base: "./src/content/games", pattern: "**/*.md" }),
  // Function form so `image()` is available: it resolves the path relative to
  // the Markdown file and hands back typed `ImageMetadata`, which is what
  // `astro:assets` needs to optimise and to emit width/height.
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** One line from the game's own materials. Rendered as the page lead. */
      tagline: z.string(),
      /** Box art. Drives the card, the page header and the OG image. */
      cover: image(),
      coverAlt: z.string(),
      /** Sort order on /giochi/. Lower first. */
      order: z.number().default(100),
      status: z.enum(["published", "in-sviluppo"]).default("published"),

      players: z.object({ min: z.number().int(), max: z.number().int() }),
      playTimeMinutes: z.object({ min: z.number().int(), max: z.number().int() }).optional(),
      ageFrom: z.number().int().optional(),
      designers: z.array(z.string()).default([]),
      /** Languages the printed game ships in, as written on the box: "Italiano". */
      languages: z.array(z.string()).default([]),
      /** What is in the box, one line each: "200 carte". */
      components: z.array(z.string()).default([]),
      /**
       * One illustration beside the details (cards, components). Frontmatter,
       * not a Markdown image: Markdown emits the original at full width with no
       * srcset — 119 KB for SketchINK's cards, over the page budget on its own.
       */
      artwork: z.object({ src: image(), alt: z.string() }).optional(),

      /** Scoped colour override — the game's own identity inside the studio's. */
      theme: z.object({ light: themeColors, dark: themeColors }),

      /**
       * Off-site pages for this game — a Gamefound campaign, a BoardGameGeek
       * entry, a shop. `sameAs: true` also advertises the link in the game's
       * JSON-LD, which is what ties the three listings to one game.
       */
      links: z
        .array(
          z.object({
            label: z.string().min(1),
            url: z.url(),
            sameAs: z.boolean().default(true),
          }),
        )
        .default([]),

      /**
       * Rules and tools: the learn-to-play guide, rulebook PDFs, score apps.
       * `href` is either a root-relative path on this site (`url()` adds the
       * base) or an absolute URL, rendered as an off-site link with `note`
       * saying where it goes ("PDF su Google Drive") — the live site's Drive
       * links gave no warning.
       */
      resources: z
        .array(
          z.object({
            label: z.string(),
            href: z.union([z.string().startsWith("/"), z.url()]),
            note: z.string().optional(),
          }),
        )
        .default([]),

      /**
       * The game's factions. Kept on the game rather than in its own
       * collection until a second game needs the same shape — rule of two.
       * Rendered in order, crest alternating right / left (Angelo's notes).
       */
      factions: z
        .array(
          z.object({
            name: z.string(),
            /** The in-world crest, e.g. Rubelia for the Rubisciame. */
            crest: z.string(),
            logo: image(),
            /** The family's text, verbatim. Paragraphs separated by a blank line. */
            text: z.string(),
          }),
        )
        .default([]),

      /**
       * Closing call to action under the families, and the way into the game's
       * world: "Ora tocca a te!" plus a button to the world page.
       */
      outro: z
        .object({
          title: z.string(),
          text: z.string(),
          /** The line above the button. */
          question: z.string().optional(),
          /** Root-relative path, without the base: `url()` adds it. */
          link: z.object({ label: z.string(), path: z.string().startsWith("/") }),
        })
        .optional(),

      ...seoFields.shape,
    }),
});

/**
 * The creatures of Crystalvale, one page each under
 * `/giochi/crystal-echoes/crystalvale/<id>/`. Their own collection rather than
 * frontmatter on the game: sixteen long texts, and each gets its own URL so
 * every page carries only one illustration (DECISIONS 2026-12-01). Text is the
 * live `/le-creature-di-crystalvale/` page; quotes are Markdown blockquotes,
 * where Angelo placed them.
 */
const creatures = defineCollection({
  loader: glob({ base: "./src/content/creatures", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Order on the Crystalvale page, as on the live site. */
      order: z.number(),
      image: image(),
      imageAlt: z.string(),
      summary: seoFields.shape.summary,
    }),
});

/**
 * Angelo's development diary of Crystal Echoes, one chapter per entry under
 * `/giochi/crystal-echoes/diario-di-sviluppo/<id>/`. The text is the live
 * `/diario-di-sviluppo/` verbatim, split into chapters along his own headings so
 * each page carries a handful of its 31 images (100 KB budget). Blocks in
 * frontmatter rather than a Markdown body: images must go through `image()` and
 * `<Image>` (a Markdown image ships at full size with no srcset).
 */
const diary = defineCollection({
  loader: glob({ base: "./src/content/diario", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number(),
      summary: seoFields.shape.summary,
      blocks: z.array(
        z.discriminatedUnion("type", [
          /** A paragraph. `[text](href)` makes a link; `/…` hrefs are on this site. */
          z.object({ type: z.literal("p"), text: z.string() }),
          /** One of Angelo's section headings, inside a chapter. */
          z.object({ type: z.literal("h"), text: z.string() }),
          z.object({ type: z.literal("ul"), items: z.array(z.string()) }),
          z.object({ type: z.literal("quote"), lines: z.array(z.string()) }),
          z.object({ type: z.literal("img"), src: image(), alt: z.string() }),
          /** Several portrait images side by side (the four finished cards). */
          z.object({
            type: z.literal("gallery"),
            images: z.array(z.object({ src: image(), alt: z.string() })),
          }),
          z.object({
            type: z.literal("links"),
            items: z.array(z.object({ label: z.string(), href: z.string() })),
          }),
        ]),
      ),
    }),
});

/* -- English (DECISIONS 2026-12-02) -------------------------------------------
 * Text only. Each English entry has the id of its Italian twin and overrides only
 * the words; images, colours, numbers and links stay in the Italian file, so the
 * two languages cannot drift apart on facts. Arrays of objects (factions,
 * resources, diary blocks) are matched BY INDEX — lib/l10n.ts refuses a mismatch.
 * Words are Angelo's own English from the live site (plan/live-en/) wherever it
 * exists; anything else is ours and listed in plan/PER-ANGELO.md.
 */
const gamesEn = defineCollection({
  loader: glob({ base: "./src/content/en/games", pattern: "*.md" }),
  schema: z.object({
    title: z.string().optional(),
    tagline: z.string(),
    coverAlt: z.string(),
    summary: seoFields.shape.summary,
    faq: seoFields.shape.faq,
    languages: z.array(z.string()).optional(),
    components: z.array(z.string()).optional(),
    artworkAlt: z.string().optional(),
    resources: z.array(z.object({ label: z.string(), note: z.string().optional() })).optional(),
    factions: z.array(z.object({ name: z.string(), text: z.string() })).optional(),
    outro: z
      .object({ title: z.string(), text: z.string(), question: z.string().optional(), linkLabel: z.string() })
      .optional(),
  }),
});

const creaturesEn = defineCollection({
  loader: glob({ base: "./src/content/en/creatures", pattern: "*.md" }),
  schema: z.object({
    title: z.string().optional(),
    imageAlt: z.string(),
    summary: seoFields.shape.summary,
  }),
});

const diaryEn = defineCollection({
  loader: glob({ base: "./src/content/en/diario", pattern: "*.md" }),
  schema: z.object({
    title: z.string(),
    summary: seoFields.shape.summary,
    blocks: z.array(
      z.discriminatedUnion("type", [
        z.object({ type: z.literal("p"), text: z.string() }),
        z.object({ type: z.literal("h"), text: z.string() }),
        z.object({ type: z.literal("ul"), items: z.array(z.string()) }),
        z.object({ type: z.literal("quote"), lines: z.array(z.string()) }),
        z.object({ type: z.literal("img"), alt: z.string() }),
        z.object({ type: z.literal("gallery"), alts: z.array(z.string()) }),
        z.object({ type: z.literal("links"), labels: z.array(z.string()) }),
      ]),
    ),
  }),
});

export const collections = { games, creatures, diary, gamesEn, creaturesEn, diaryEn };
