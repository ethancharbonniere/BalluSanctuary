# Ballu's Sanctuary

Coquille multi-jeux (guides, comps, outils) démarrant par **AFK Arena Classic**.
Ce dépôt contient la base du site, le mapping des héros et la construction des
icônes depuis le CDN.

## Démarrer

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000. La page `/afk-arena` affiche des icônes de
héros construites en direct depuis le CDN — c'est la preuve que le mapping et la
construction fonctionnent de bout en bout.

## Structure

```
app/
  layout.tsx                 coquille + navigation + polices
  page.tsx                   Accueil (hub : nouveautés + jeux)
  afk-arena/
    page.tsx                 landing du jeu (modes + démo CDN)
    guides/
      page.tsx               index des guides
      [slug]/page.tsx        guide individuel (route prête)
  profil/
    page.tsx                 profil global (multi-jeux, à sécuriser par login)
    afk-arena/page.tsx       progression AFK Arena (cible du roster reconnu)
components/
  HeroIcon.tsx               vignette héros construite via le CDN
lib/
  games.ts                   registre des jeux (extensibilité)
  afkarena/
    cdn.ts                   construction des URLs d'icônes (framed / base / pet)
    units.ts                 mapping unit.json -> unités typées + lookups
    index.ts                 barrel d'export
```

## Les deux briques livrées

### Mapping (`lib/afkarena/units.ts`)

`unit.json` du CDN est la source de vérité. `buildUnitIndex()` en fait des
lookups par id, par nom et par faction. `fetchUnitIndex()` le récupère (à cacher
au build). Ce mapping traduira les ids bruts du dump de leaderboard — et les ids
reconnus depuis une hero box — en noms/factions/skins.

### Construction (`lib/afkarena/cdn.ts`)

`framedIconUrl({ unitId, ascension, si, furniture, engraving, skinId })` bâtit
l'URL de la vignette exacte (ordre des suffixes respecté, valeurs validées).
Validé contre les exemples officiels du CDN. Aussi : `baseIconUrl`,
`collectionIconUrl` (pets), `framedPetIconUrl`.

## Ensuite

- Auth + persistance du roster (Postgres).
- Pipeline de reconnaissance de hero box : les captures fournies montrent une
  grille 5 colonnes, écran « Heroes », triée par faction. Point clé repéré : la
  vignette de la grille donne héros + faction + ascension (étoiles/cadre) + level,
  mais **pas** les valeurs exactes SI/meubles/gravures — celles-ci demandent
  l'écran de détail du héros. À intégrer dans la stratégie de reconnaissance.

Projet communautaire, non affilié à Lilith Games.

## Comptes + base de données (Supabase)

L'auth et la persistance passent par Supabase (Postgres + Auth + Storage).

### Mise en place

1. Créer un projet sur supabase.com (gratuit).
2. Dans SQL Editor, exécuter le contenu de `supabase/schema.sql`
   (tables profiles / game_profiles / roster_entries + RLS).
3. Récupérer l'URL et la clé anon dans Project Settings -> API.
4. Local : copier `.env.local.example` en `.env.local` et renseigner
   `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Vercel : ajouter ces deux variables dans Settings -> Environment Variables,
   puis redéployer.
6. Pour tester vite sans email : Authentication -> Providers -> Email,
   désactiver « Confirm email » (à réactiver plus tard).

### Ce qui est branché

- `/connexion` : inscription et connexion par email + mot de passe.
- Session rafraîchie via `middleware.ts` (helper `lib/supabase/middleware.ts`).
- `/profil` et `/profil/afk-arena` : protégés, redirigent vers `/connexion`.
- Pseudo enregistré dans `profiles` (preuve de persistance de bout en bout).
- Clients Supabase : `lib/supabase/client.ts` (navigateur),
  `lib/supabase/server.ts` (Server Components / actions).

La table `roster_entries` est prête pour la prochaine pipeline (reconnaissance
de hero box).
