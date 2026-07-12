/**
 * Registry of games hosted on Ballu's Sanctuary.
 *
 * The whole site is a shell around this list: navigation, routing and the
 * per-game profile all read from here. Adding a second game later means adding
 * one entry — not touching auth, layout or the profile system.
 */

export interface GameMode {
  slug: string;
  name: string;
  /** Short blurb shown on the game landing page. */
  summary: string;
}

export interface Game {
  slug: string;
  name: string;
  /** One-line tagline for cards and the home hub. */
  tagline: string;
  /** Whether the game space is live or still being built. */
  status: "live" | "soon";
  /** Modes that will get guides and, later, tools. */
  modes: GameMode[];
}

export const GAMES: Game[] = [
  {
    slug: "afk-arena",
    name: "AFK Arena",
    tagline: "Guides, comps et outils pour les modes compétitifs.",
    status: "live",
    modes: [
      {
        slug: "nightmare-corridor",
        name: "Nightmare Corridor",
        summary: "Cycle hebdomadaire, mardi 14h → lundi 14h.",
      },
      {
        slug: "cursed-realm",
        name: "Cursed Realm",
        summary: "Cycle hebdomadaire, mardi 14h → lundi 14h.",
      },
      {
        slug: "treasure-scramble",
        name: "Treasure Scramble",
        summary: "À venir.",
      },
    ],
  },
];

export function getGame(slug: string): Game | undefined {
  return GAMES.find((g) => g.slug === slug);
}

export function getMode(gameSlug: string, modeSlug: string): GameMode | undefined {
  return getGame(gameSlug)?.modes.find((m) => m.slug === modeSlug);
}
