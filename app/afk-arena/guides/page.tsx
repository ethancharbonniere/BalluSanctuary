import Link from "next/link";
import { getGame } from "@/lib/games";

export default function GuidesIndexPage() {
  const game = getGame("afk-arena");
  const modes = game?.modes ?? [];

  return (
    <div className="wrap">
      <p className="breadcrumb">
        <Link href="/">Accueil</Link> / <Link href="/afk-arena">AFK Arena</Link> /
        Guides
      </p>

      <section className="section-first">
        <p className="eyebrow">AFK Arena</p>
        <h1>Guides</h1>
        <p className="lead">
          Un guide par mode pour commencer. La section est extensible : chaque
          nouveau guide s&rsquo;ajoute sous <code>/afk-arena/guides/[slug]</code>.
        </p>
      </section>

      <section>
        <div className="grid">
          {modes.map((mode) => (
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
    </div>
  );
}
