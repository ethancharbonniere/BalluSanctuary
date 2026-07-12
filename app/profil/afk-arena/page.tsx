import Link from "next/link";
import { notFound } from "next/navigation";
import { getGame } from "@/lib/games";

export default function AfkArenaProfilePage() {
  const game = getGame("afk-arena");
  if (!game) notFound();

  return (
    <div className="wrap">
      <p className="breadcrumb">
        <Link href="/">Accueil</Link> / <Link href="/profil">Profil</Link> /{" "}
        {game.name}
      </p>

      <section className="section-first">
        <p className="eyebrow">Profil · {game.name}</p>
        <h1>Mon roster</h1>
        <p className="lead">
          Ici s&rsquo;affichera votre boîte de héros. Elle sera remplie par le
          scan de captures d&rsquo;écran (prochaine pipeline), puis corrigeable à
          la main. Chaque héros devient une ligne de roster (héros, ascension,
          SI, meubles, gravures).
        </p>
      </section>

      <section>
        <p className="muted">
          Aucun héros pour l&rsquo;instant. Le bouton d&rsquo;import de captures
          arrivera avec la reconnaissance de hero box.
        </p>
      </section>
    </div>
  );
}
