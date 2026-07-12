import Link from "next/link";
import { GAMES } from "@/lib/games";

export default function ProfilePage() {
  return (
    <div className="wrap">
      <section className="section-first">
        <p className="eyebrow">Votre compte</p>
        <h1>Profil</h1>
        <p className="lead">
          Un compte Ballu&rsquo;s Sanctuary, une progression suivie sur chacun de
          vos jeux. La connexion sera branchée ici (Auth.js / Clerk / Supabase).
        </p>
      </section>

      <section>
        <h2>Progression par jeu</h2>
        <div className="grid">
          {GAMES.map((game) => (
            <Link key={game.slug} className="card" href={`/profil/${game.slug}`}>
              <h3>{game.name}</h3>
              <p>Roster, objectifs et compos adaptées à vos investissements.</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
