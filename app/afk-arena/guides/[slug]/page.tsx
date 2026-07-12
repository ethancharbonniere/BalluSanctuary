import Link from "next/link";
import { notFound } from "next/navigation";
import { getGame, getMode } from "@/lib/games";

export function generateStaticParams() {
  return (getGame("afk-arena")?.modes ?? []).map((m) => ({ slug: m.slug }));
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mode = getMode("afk-arena", slug);
  if (!mode) notFound();

  return (
    <div className="wrap">
      <p className="breadcrumb">
        <Link href="/">Accueil</Link> / <Link href="/afk-arena">AFK Arena</Link> /{" "}
        <Link href="/afk-arena/guides">Guides</Link> / {mode.name}
      </p>

      <section className="section-first">
        <p className="eyebrow">Guide</p>
        <h1>{mode.name}</h1>
        <p className="lead">{mode.summary}</p>
      </section>

      <section>
        <p className="muted">
          Contenu du guide à venir. Cette page rendra du MDX (ou du contenu
          stocké en base) ; la structure de route est en place.
        </p>
      </section>
    </div>
  );
}
