# SAEG MARKET OPS (PWA)

Application mobile-first PWA pour la gestion opérationnelle des Marchés Éphémères SAEG (mode hors ligne, modules interactifs, stockage local).

## Stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS + design tokens SAEG (`/styles/tokens.css`)
- Dexie (IndexedDB) + localStorage (session/paramètres)
- Zustand (state)
- React Hook Form + Zod
- Framer Motion
- jsPDF (export PDF simple)
- Recharts (mini chart mock)
- Vitest + Playwright (smoke)
- API routes Next.js (sync/admin) + backend mock mémoire (fallback)
- Schéma Supabase prêt (migration SQL fournie)

## Branding / Assets

- Les visuels Stitch ont été intégrés depuis:
  - `/Users/monsieurpitty/Downloads/stitch_guide_terrain_cover_screen.zip`
- Icônes PWA `192/512` générées en placeholder depuis un visuel Stitch.
- Logo SAEG:
  - composant visuel placeholder intégré (`/Users/monsieurpitty/saeg-market-ops/components/ui/saeg-logo.tsx`)
  - fichier de remplacement prévu: `/Users/monsieurpitty/saeg-market-ops/public/images/saeg-logo-placeholder.svg`

Si vous fournissez le logo SAEG en `PNG`/`SVG` local, il suffit de remplacer ce fichier et/ou d’ajuster `SaegLogo`.

## Fonctionnalités couvertes

- Splash + redirection session locale
- Auth mock (RBAC services): `ADMIN`, `SUPERVISEUR`, `QHSE`, `LOGISTIQUE`, `VENTES`, `SECURITE`, `STAFF`
- Dashboard (10 modules, recherche, sync simulée)
- RBAC central (`/lib/rbac.ts`) + guard `/unauthorized`
- Workflow immuable unifié (DRAFT -> SUBMITTED -> LOCKED) avec versioning local
- Modèle `records` unifié dans Dexie (migration v1 -> v2)
- Sync offline -> backend (API Next `/api/sync/push`, `/api/sync/pull`) avec fallback mock mémoire
- Reprise auto sync au login (si online) + bouton header "Synchroniser"
- Dashboard admin global `/admin/global` (KPIs, filtres, détails, export CSV)
- Modules interactifs:
  - Installation Marché
  - QHSE étendue (multi-sections, criticité, items bloquants, observation section, workflow)
  - Logistique (timeline statuts + workflow)
  - Charte Vendeurs (acceptation + export PDF résumé)
  - Sécurité & Incidents (déclaration + historique + contacts + workflow)
  - Parcours Client
  - Avis Client (note, commentaires, consentement contact, remerciement, derniers avis)
  - Contacts d’urgence
  - Planning (toggle étapes + workflow)
  - Paramètres (nom/date/lieu/marketId/modules/thème + template QHSE admin)
  - Rapport Fin de Journée (saisie manuelle ventes/visiteurs + workflow + historique + chart + PDF)
- Offline:
  - service worker (`/public/sw.js`)
  - manifest (`/public/manifest.webmanifest`)
  - écran `/offline`
  - données Dexie/localStorage conservées après refresh

## Installation

```bash
cd /Users/monsieurpitty/saeg-market-ops
npm install
cp .env.example .env.local
```

## Variables d’environnement (option Supabase)

Le projet fonctionne sans backend configuré (mode mock mémoire via API Next).  
Si vous préparez Supabase, renseignez:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

## Backend / Sync

- Endpoints:
  - `POST /api/sync/push`
  - `GET /api/sync/pull`
  - `GET /api/admin/global`
- Mode par défaut si env Supabase absentes:
  - backend mock mémoire (utile pour smoke/local)
- Si backend non configuré:
  - l’app reste offline-first, la sync continue de fonctionner en mode mock / local

## Supabase (schéma / migrations)

- Migration SQL fournie:
  - `/Users/monsieurpitty/saeg-market-ops/supabase/migrations/0001_saeg_market_ops.sql`

Exemple de workflow Supabase (CLI):

```bash
supabase start
supabase db reset
```

## Lancement (dev)

```bash
cd /Users/monsieurpitty/saeg-market-ops
npm install
npm run dev
```

## Build & start

```bash
npm run build
npm run start
```

## Déploiement Netlify (présentation)

### Important (démo)

- Le projet fonctionne sur Netlify.
- **Mais** le backend fallback actuel (`/api/sync/*`, `/api/admin/global`) est un **mock mémoire**:
  - sur Netlify (fonctions serverless), cette mémoire **n’est pas persistante**
  - donc la sync/admin “centralisée” peut être partielle/volatile entre invocations
- Pour une démo fiable multi-appareils / centralisée:
  - brancher Supabase (recommandé) avec les variables env + migration SQL fournie

### Option recommandée (rapide) : déploiement via Git

1. Créer un repo GitHub/GitLab et pousser le projet
2. Sur Netlify: `Add new site` -> `Import an existing project`
3. Connecter le repo et choisir le dossier racine (ce projet)
4. Build settings (Netlify détecte Next.js automatiquement):
   - Build command: `npm run build`
   - Publish directory: **laisser vide** (auto Next.js runtime)
5. Variables d’environnement:
   - aucune obligatoire pour la démo locale/offline + backend mock
   - optionnel (Supabase) : voir `.env.example`
6. Déployer

### Option Netlify CLI (si tu préfères)

```bash
npm i -g netlify-cli
cd /Users/monsieurpitty/saeg-market-ops
netlify login
netlify init
netlify deploy --build
netlify deploy --build --prod
```

### Vérifications après déploiement

- `/` (splash)
- `/auth`
- `/dashboard`
- `/modules/qhse`
- `/admin/global` (avec rôle `ADMIN` ou `SUPERVISEUR`)
- installation PWA Android (Chrome > Ajouter à l’écran d’accueil)

### Présentation à ton supérieur (recommandation pratique)

- Démo solo sur un appareil: OK (offline-first + Dexie local)
- Démo “sync centralisée / admin multi-appareils”: brancher Supabase avant la présentation

## Tests

### Unit (Vitest)

```bash
npm run test:unit
```

### Smoke E2E (Playwright)

```bash
npm run test:smoke
```

Note: Playwright nécessite les navigateurs installés (`npx playwright install`) si ce n’est pas déjà fait.

## RBAC & Workflow (résumé)

- Rôles:
  - `ADMIN`, `SUPERVISEUR`, `QHSE`, `LOGISTIQUE`, `VENTES`, `SECURITE`, `STAFF`
- Actions:
  - `createDraft`, `editDraft`, `submit`, `lock`, `createVersion`, `viewAdminDashboard`, `manageSettings`
- Workflow:
  - `DRAFT` (modifiable)
  - `SUBMITTED` (lecture seule)
  - `LOCKED` (lecture seule définitive)
  - correction = nouvelle version (`version + 1`)

## Arborescence principale

- `app/` routes App Router
- `components/` UI, layout, modules, providers
- `lib/` stores, Dexie, repositories, mocks, utilitaires
- `lib/rbac.ts` permissions centralisées
- `lib/sync-client.ts` sync client + retry
- `public/` manifest, SW, icons, images Stitch
- `app/api/` endpoints sync/admin (fallback mock)
- `supabase/migrations/` schéma SQL
- `styles/tokens.css` design system SAEG

## Remarques

- Tout l’UI est en français.
- Les champs photo utilisent un placeholder (nom de fichier) pour rester simples côté client.
- La sync backend est disponible via API Next en mode mock mémoire par défaut (sans Supabase).
- Les records de saisie sont unifiés dans Dexie (`records`) et migrés proprement depuis les anciennes tables.
