/**
 * Construction of AFK Arena asset URLs from the floofpire / afk-mine CDN.
 *
 * The CDN mirrors Lilith's hero, pet and collection art and — crucially — a
 * `framed_unit_icon` set that re-renders each hero exactly as the game shows it,
 * for every combination of ascension, signature item, furniture and engraving.
 * That lets us both DISPLAY comps and MATCH a user's hero box against references
 * without hosting a single image ourselves.
 *
 * Naming convention (from the CDN README):
 *   framed:     <unitId>_<ascension>[_si<si>][_f<furniture>][_e<engraving>][_2x].webp
 *   framed+skin:<unitId>_<ascension>_sk<skinId>[_si..][_f..][_e..][_2x].webp
 *   collection: <collectionId>[_lvl<skill>][_ms<mythicStats>][_cl][_2x].webp
 */

export const CDN_BASE = "https://raw.githubusercontent.com/afk-mine/cdn/main";

/** Ascension tiers, from Common up to Ascended 5-star, with their short codes. */
export const ASCENSIONS = [
  "c", "r", "rp", "e", "ep", "l", "lp", "m", "mp",
  "a", "a1", "a2", "a3", "a4", "a5",
] as const;
export type Ascension = (typeof ASCENSIONS)[number];

/** Investment levels that actually exist as rendered variants on the CDN. */
export const SI_LEVELS = [0, 10, 20, 30] as const;
export type SiLevel = (typeof SI_LEVELS)[number];

export const FURNITURE_LEVELS = [3, 9, 36] as const;
export type FurnitureLevel = (typeof FURNITURE_LEVELS)[number];

export const ENGRAVING_LEVELS = [30, 60, 80] as const;
export type EngravingLevel = (typeof ENGRAVING_LEVELS)[number];

export type IconScale = 1 | 2 | 4;

/** A hero's full investment state — every field optional, matching the CDN. */
export interface HeroInvestment {
  unitId: number;
  ascension: Ascension;
  si?: SiLevel;
  furniture?: FurnitureLevel;
  engraving?: EngravingLevel;
  /** Skin id from unit.json `skins[].id`, e.g. 901 for Brutus "Lone Guardian". */
  skinId?: number;
  /** Upscaled (waifu2x) variant. Only `2` is available for framed icons. */
  x2?: boolean;
}

function assertOneOf<T>(value: T, allowed: readonly T[], label: string): void {
  if (!allowed.includes(value)) {
    throw new Error(
      `Invalid ${label}: ${String(value)}. Allowed: ${allowed.join(", ")}`,
    );
  }
}

/**
 * Build the framed hero icon URL — the in-game tile, reproduced for the exact
 * investment described. This is the workhorse for both display and matching.
 */
export function framedIconUrl(inv: HeroInvestment): string {
  assertOneOf(inv.ascension, ASCENSIONS, "ascension");
  if (inv.si !== undefined) assertOneOf(inv.si, SI_LEVELS, "signature item level");
  if (inv.furniture !== undefined)
    assertOneOf(inv.furniture, FURNITURE_LEVELS, "furniture level");
  if (inv.engraving !== undefined)
    assertOneOf(inv.engraving, ENGRAVING_LEVELS, "engraving level");

  // Order is load-bearing: id, ascension, [sk], [si], [f], [e], [2x].
  let name = `${inv.unitId}_${inv.ascension}`;
  if (inv.skinId !== undefined) name += `_sk${inv.skinId}`;
  if (inv.si !== undefined) name += `_si${inv.si}`;
  if (inv.furniture !== undefined) name += `_f${inv.furniture}`;
  if (inv.engraving !== undefined) name += `_e${inv.engraving}`;
  if (inv.x2) name += `_2x`;

  return `${CDN_BASE}/framed_unit_icon/${name}.webp`;
}

/** Portrait-only hero icon by internal code name (e.g. "Brutus" → LionJugg? no — codeName). */
export function baseIconUrl(
  codeName: string,
  opts: { variant?: "battle" | "basic"; scale?: IconScale } = {},
): string {
  let name = codeName;
  if (opts.variant === "battle") name += "_Battle";
  if (opts.variant === "basic") name += "_basic";
  if (opts.scale === 2) name += "_2x";
  if (opts.scale === 4) name += "_4x";
  return `${CDN_BASE}/unit_icon/${name}.webp`;
}

/** Portrait-only hero icon addressed by numeric unit id. */
export function baseIconUrlById(unitId: number, scale: IconScale = 1): string {
  const suffix = scale === 2 ? "_2x" : scale === 4 ? "_4x" : "";
  return `${CDN_BASE}/unit_icon_by_id/${unitId}${suffix}.webp`;
}

export interface CollectionIconOptions {
  collectionId: number;
  skillLevel?: 1 | 2 | 3;
  mythicStats?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  withClass?: boolean;
  x2?: boolean;
}

/** Collection (pet / artifact) icon with its own investment scheme. */
export function collectionIconUrl(opts: CollectionIconOptions): string {
  let name = `${opts.collectionId}`;
  if (opts.skillLevel !== undefined) name += `_lvl${opts.skillLevel}`;
  if (opts.mythicStats !== undefined) name += `_ms${opts.mythicStats}`;
  if (opts.withClass) name += `_cl`;
  if (opts.x2) name += `_2x`;
  return `${CDN_BASE}/collection_icon/${name}.webp`;
}

/** Framed pet icon (blue/purple frame like in-game). */
export function framedPetIconUrl(
  collectionId: number,
  opts: { lvl18?: boolean; x2?: boolean } = {},
): string {
  let name = `${collectionId}`;
  if (opts.lvl18) name += `_lvl18`;
  if (opts.x2) name += `_2x`;
  return `${CDN_BASE}/framed_unit_icon/${name}.webp`;
}
