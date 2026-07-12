/**
 * Mapping of AFK Arena units (heroes) from the CDN's `unit.json`.
 *
 * `unit.json` is the source of truth that turns the raw numeric ids we'll get
 * from the leaderboard dump — and the ids we recognise from a hero box — into
 * names, factions, classes and skins. It's fetched from the CDN, so new heroes
 * appear automatically as Lilith ships them.
 */

import { CDN_BASE } from "./cdn";

export const UNITS_JSON_URL = `${CDN_BASE}/unit.json`;

export const FACTIONS = [
  "Lightbearer",
  "Mauler",
  "Wilder",
  "Graveborn",
  "Celestial",
  "Hypogean",
  "Dimensional",
] as const;
export type Faction = (typeof FACTIONS)[number];

export const HERO_CLASSES = ["Warrior", "Mage", "Ranger", "Tank", "Support"] as const;
export type HeroClass = string;

/** Starting rarity of a hero (before ascension). */
export type Rarity = "common" | "rare" | "elite" | "legendary" | "ascended" | string;

export interface UnitSkin {
  id: number;
  name: string;
}

/** Shape of a single entry in unit.json, exactly as served by the CDN. */
export interface RawUnit {
  id: number;
  codeName: string;
  names: { en: string; [locale: string]: string };
  rarity: Rarity;
  faction: string;
  class: string;
  job: string;
  mainRole: string;
  secondRole: string;
  isAwakened: boolean;
  skins: UnitSkin[];
}

/** Normalised unit used across the app — flat `name`, typed faction. */
export interface Unit {
  id: number;
  codeName: string;
  name: string;
  faction: Faction | string;
  heroClass: string;
  job: string;
  rarity: Rarity;
  mainRole: string;
  secondRole: string;
  isAwakened: boolean;
  skins: UnitSkin[];
  /** Localised name lookup preserved from the source. */
  names: Record<string, string>;
}

export interface UnitIndex {
  /** All units, ascending by id. */
  all: Unit[];
  /** Fast lookup by numeric id. */
  byId: Map<number, Unit>;
  /** Fast lookup by lowercased English name. */
  byName: Map<string, Unit>;
  /** Units grouped by faction. */
  byFaction: Map<string, Unit[]>;
}

function normalise(raw: RawUnit): Unit {
  return {
    id: raw.id,
    codeName: raw.codeName,
    name: raw.names?.en ?? raw.codeName,
    faction: raw.faction,
    heroClass: raw.class,
    job: raw.job,
    rarity: raw.rarity,
    mainRole: raw.mainRole,
    secondRole: raw.secondRole,
    isAwakened: raw.isAwakened,
    skins: raw.skins ?? [],
    names: raw.names ?? {},
  };
}

/** Build lookup indexes from the raw `unit.json` object (id-keyed map). */
export function buildUnitIndex(raw: Record<string, RawUnit>): UnitIndex {
  const all = Object.values(raw)
    .map(normalise)
    .sort((a, b) => a.id - b.id);

  const byId = new Map<number, Unit>();
  const byName = new Map<string, Unit>();
  const byFaction = new Map<string, Unit[]>();

  for (const unit of all) {
    byId.set(unit.id, unit);
    byName.set(unit.name.toLowerCase(), unit);
    const list = byFaction.get(unit.faction) ?? [];
    list.push(unit);
    byFaction.set(unit.faction, list);
  }

  return { all, byId, byName, byFaction };
}

/** Fetch and index `unit.json` from the CDN (use at build time or cache it). */
export async function fetchUnitIndex(
  fetchImpl: typeof fetch = fetch,
): Promise<UnitIndex> {
  const res = await fetchImpl(UNITS_JSON_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch unit.json: ${res.status} ${res.statusText}`);
  }
  const raw = (await res.json()) as Record<string, RawUnit>;
  return buildUnitIndex(raw);
}
