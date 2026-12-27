# Lunery

Application web au style iOS pour organiser une soirée à thème : thème, invitations, tâches, budget, bilan.
Projet de portfolio de Kévin. Interface et textes en français, avec tutoiement.

## Commandes

- `npm run dev` : développement sur http://localhost:3000 (base embarquée, rien à installer)
- `npm run check` : lint, types et tests. **À lancer avant de dire qu'une tâche est finie.**
- `npm run test:e2e` : parcours complets dans un navigateur (`CHROME_PATH` pour utiliser un Chrome installé)
- `npm run db:generate -- --name <nom>` : crée une migration après un changement de `src/db/schema.ts`
- `npm run format`

## Organisation

- `src/domain/` : règles métier. TypeScript pur, sans React, ni base, ni Next.
- `src/db/` : schéma Drizzle et connexion.
- `src/server/` : lecture, écriture et actions serveur.
- `src/components/device/` : téléphone, panneaux, transitions.
- `src/components/event/` : écran d'une soirée.
- `src/app/` : routes. Pages courtes, qui délèguent aux composants.

## Comment une modification circule

1. Un composant appelle `run({ type: 'task.save', … })` (`useActions`).
2. `domain/reducer.ts` met l'écran à jour tout de suite.
3. `server/actions.ts` valide avec `domain/mutations.ts`, puis `server/apply.ts` écrit en base.
4. En cas d'échec, un message s'affiche et les données du serveur sont rechargées.

Pour ajouter une modification, toucher dans l'ordre : `mutations.ts`, `reducer.ts`, `apply.ts`, un test, puis l'écran.

## Règles

- **Accès :** toute écriture vérifie que la soirée appartient à l'espace du visiteur (`apply.ts`). Un test d'intégration couvre chaque nouveau cas.
- **Invités :** la page `/i/[token]` ne lit que les colonnes de `PublicParty`. Jamais de budget, de tâches ni d'autres réponses.
- **Argent :** toujours en centimes entiers. Affichage par `formatMoney`.
- **Dates :** chaînes `AAAA-MM-JJ`. Passer par `domain/dates.ts`, jamais par `toLocaleDateString` (décalage serveur/navigateur).
- **Migrations :** ne jamais modifier une migration existante, en créer une nouvelle.
- **Contenus externes :** lecteur officiel, chargé après un geste de l'utilisateur. Ne jamais copier les images ou vidéos de TikTok, Instagram ou Pinterest. Une nouvelle plateforme s'ajoute dans `embeds.ts` et dans la CSP de `next.config.ts`.
- **Santé :** pas de champ « allergies ».

## Design

- Fond presque noir, accent violet, ambre pour « hésite », rouge pour les retards et les suppressions. Variables en haut de `globals.css`.
- Pas de lune, pas de dessin plat, pas d'emoji dans l'interface.
- Glissement entre onglets, poussée vers un détail, retour inverse. Respecter `prefers-reduced-motion`.
- Zones tactiles de 44 px minimum. Tester à 360 px de large.
- Une action par balayage existe aussi dans le panneau ouvert au toucher.

## Méthode

- Une branche et une PR par fonctionnalité, à partir d'une fiche de `docs/taches.md`.
- Proposer un plan court avant de coder. S'il touche au schéma ou à la sécurité, attendre l'accord de Kévin.
- Ne pas ajouter de dépendance sans expliquer pourquoi.
