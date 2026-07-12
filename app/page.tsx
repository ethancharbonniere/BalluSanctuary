import Link from "next/link";
import { GAMES } from "@/lib/games";

export default function HomePage() {
  return (
    <div className="wrap">
      <section className="section-first">
        <p className="eyebrow">Le sanctuaire</p>
        <h1>Un endroit, tous vos jeux.</h1>
        <p className="lead">
          Guides, compositions et outils, jeu par jeu. On commence par AFK Arena
          et ses modes compétitifs — le reste suit la même structure.
        </p>
      </section>

      <section>
        <h2>Nouveautés</h2>
        <div className="grid">
          <div className="card">
            <span className="tag">Mise en place</span>
            <h3>La base du site</h3>
            <p>
              Coquille multi-jeux, mapping des héros et construction des icônes
              depuis le CDN — les fondations sont posées.
            </p>
          </div>
          <Link className="card" href="/afk-arena">
            <span className="tag">AFK Arena</span>
            <h3>Espace AFK Arena ouvert</h3>
            <p>Modes NC et Cursed Realm, guides à venir, profil de progression.</p>
          </Link>
        </div>
      </section>

      <section>
        <h2>Jeux</h2>
        <div className="grid">
          {GAMES.map((game) => (
            <Link key={game.slug} className="card" href={`/${game.slug}`}>
              <span className={`tag ${game.status === "soon" ? "soon" : ""}`}>
                {game.status === "live" ? "Disponible" : "Bientôt"}
              </span>
              <h3>{game.name}</h3>
              <p>{game.tagline}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
