import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { GAMES } from "@/lib/games";
import { updateDisplayName } from "./actions";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { error, message } = await searchParams;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();

  const displayName = profile?.display_name ?? "";

  return (
    <div className="wrap">
      <section className="section-first">
        <p className="eyebrow">Votre compte</p>
        <h1>Profil</h1>
        <p className="lead">
          Connecté en tant que <strong>{user.email}</strong>. Votre progression
          est suivie ici, jeu par jeu.
        </p>

        {message === "enregistre" ? (
          <p className="notice ok">Pseudo enregistré.</p>
        ) : null}
        {error ? <p className="notice err">{error}</p> : null}

        <form className="authform" style={{ maxWidth: 420, marginTop: 8 }}>
          <label>
            Pseudo affiché
            <input
              type="text"
              name="display_name"
              defaultValue={displayName}
              placeholder="Ballu"
              maxLength={40}
            />
          </label>
          <div className="authbtns">
            <button formAction={updateDisplayName} className="btn primary">
              Enregistrer
            </button>
          </div>
        </form>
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
