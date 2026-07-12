import Link from "next/link";
import { notFound } from "next/navigation";
import { getGame } from "@/lib/games";
import { HeroIcon } from "@/components/HeroIcon";
import type { HeroInvestment } from "@/lib/afkarena";

/**
 * Demo icons built purely from investment data through the CDN URL builder.
 * Same call the comp browser and the recognised-roster view will use.
 */
const DEMO: { investment: HeroInvestment; label: string }[] = [
  { investment: { unitId: 9, ascension: "e" }, label: "Brutus · Elite" },
  { investment: { unitId: 9, ascension: "a", si: 20, furniture: 9 }, label: "Brutus · A · SI20 F9" },
  { investment: { unitId: 9, ascension: "a5", si: 30, furniture: 9, engraving: 80 }, label: "Brutus · A5 max" },
  { investment: { unitId: 20, ascension: "a5", si: 30, furniture: 36, engraving: 60 }, label: "Belinda · A5" },
  { investment: { unitId: 5, ascension: "a3", si: 20, furniture: 9 }, label: "Nemora · A3" },
];

export default function AfkArenaPage() {
  const game = getGame("afk-arena");
  if (!game) notFound();

  return (
    <div className="wrap">
      <p className="breadcrumb">
        <Link href="/">Accueil</Link> / {game.name}
      </p>

      <section className="section-first">
        <p className="eyebrow">AFK Arena · Classic</p>
        <h1>{game.name}</h1>
        <p className="lead">{game.tagline}</p>
      </section>

      <section>
        <h2>Modes</h2>
        <div className="grid">
          {game.modes.map((mode) => (
            <Link
              key={mode.slug}
              className="card"
              href={`/afk-arena/guides/${mode.slug}`}
            >
              <h3>{mode.name}</h3>
              <p>{mode.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2>Icônes depuis le CDN</h2>
        <p className="muted">
          Chaque vignette est construite à partir de son investissement (héros,
          ascension, SI, meubles, gravures) et servie directement par le CDN —
          aucune image hébergée. C&rsquo;est la brique qui affichera les comps et
          le roster reconnu.
        </p>
        <div className="iconstrip">
          {DEMO.map((d) => (
            <HeroIcon key={d.label} investment={d.investment} label={d.label} />
          ))}
        </div>
      </section>
    </div>
  );
}
