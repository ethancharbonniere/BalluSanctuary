import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { login, signup } from "./actions";

export default async function ConnexionPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { error, message } = await searchParams;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/profil");

  return (
    <div className="wrap">
      <section className="section-first" style={{ maxWidth: 420 }}>
        <p className="eyebrow">Votre compte</p>
        <h1>Connexion</h1>
        <p className="lead">
          Un compte Ballu&rsquo;s Sanctuary pour retrouver votre progression sur
          chacun de vos jeux.
        </p>

        {message === "compte-cree" ? (
          <p className="notice ok">
            Compte créé. Vérifiez votre boîte mail pour confirmer l&rsquo;adresse,
            puis connectez-vous.
          </p>
        ) : null}
        {error ? <p className="notice err">{error}</p> : null}

        <form className="authform">
          <label>
            Email
            <input type="email" name="email" required autoComplete="email" />
          </label>
          <label>
            Mot de passe
            <input
              type="password"
              name="password"
              required
              minLength={6}
              autoComplete="current-password"
            />
          </label>
          <div className="authbtns">
            <button formAction={login} className="btn primary">
              Se connecter
            </button>
            <button formAction={signup} className="btn">
              Créer un compte
            </button>
          </div>
        </form>

        <p className="muted" style={{ marginTop: 18, fontSize: 13 }}>
          En continuant, vous acceptez que vos données de profil soient stockées
          pour suivre votre progression. <Link href="/">Retour à l&rsquo;accueil</Link>
        </p>
      </section>
    </div>
  );
}
