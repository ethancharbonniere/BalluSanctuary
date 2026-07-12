import type { Metadata } from "next";
import { Cinzel, Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const display = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-display",
});
const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Ballu's Sanctuary",
  description: "Guides, comps et outils pour vos jeux — à commencer par AFK Arena.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${body.variable}`}>
      <body>
        <header className="topbar">
          <div className="wrap">
            <Link href="/" className="brand">
              Ballu&rsquo;s Sanctuary
            </Link>
            <nav className="nav">
              <Link href="/">Accueil</Link>
              <Link href="/afk-arena">AFK Arena</Link>
              <Link href="/afk-arena/guides">Guides</Link>
              <Link href="/profil">Profil</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="footer">
          <div className="wrap">
            Ballu&rsquo;s Sanctuary — projet communautaire non affilié à Lilith Games.
            Icônes via le CDN afk-mine/floofpire.
          </div>
        </footer>
      </body>
    </html>
  );
}
