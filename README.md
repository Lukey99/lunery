# Lunery

Organise une soirée à thème, de la date au dernier invité.

Une application web au style iOS : elle propose un thème, prépare les tâches, suit les réponses et le budget. Les invités répondent depuis un simple lien, sans compte.

![Lunery, le téléphone de l'organisateur et celui d'un invité](docs/apercu.png)

## Essayer en local

Node 22 ou plus. Aucune base à installer : un PostgreSQL embarqué se crée tout seul.

```bash
npm install
npm run dev
```

Ouvre http://localhost:3000. Sur grand écran, deux téléphones s'affichent : réponds sur celui de droite et regarde la place se remplir à gauche.

## Ce que montre le projet

- **Interface instantanée.** Chaque action s'affiche tout de suite, puis le serveur la valide et l'enregistre. Une fonction pure, partagée et testée, décrit le changement.
- **Essai sans compte.** Chaque visiteur reçoit un espace privé, identifié par un cookie `httpOnly`.
- **Invitations sûres.** Lien impossible à deviner, renouvelable, limité en nombre d'envois. Un invité ne reçoit que les informations publiques.
- **Transitions iOS sans bibliothèque.** L'ancien écran est copié juste avant la mise à jour de React, puis animé.
- **Suggestions explicables.** Chaque thème proposé dit pourquoi il convient.

## Technique

Next.js, React, TypeScript strict, PostgreSQL avec Drizzle, Zod, Vitest et Playwright.

| Commande              | Rôle                                          |
| --------------------- | --------------------------------------------- |
| `npm run check`       | Lint, types, tests unitaires et d'intégration |
| `npm run test:e2e`    | Parcours complets dans un navigateur          |
| `npm run db:generate` | Nouvelle migration                            |

## Mettre en ligne

1. Crée une base PostgreSQL, par exemple sur Neon.
2. Importe le dépôt dans Vercel et ajoute la variable `DATABASE_URL`.
3. Déploie : les migrations passent automatiquement avant la construction.

## Limites actuelles

Pas encore de comptes : un espace est lié à un navigateur. Les organisateurs ajoutés sont de simples prénoms. La suite est dans [docs/taches.md](docs/taches.md).

## Crédits

Concept et nom d'origine : Jessica. Conception produit de la version web : Kévin Nguyen, avec Claude pour le code et les visuels 3D. Direction visuelle inspirée de [Space Travel](https://dribbble.com/shots/25967851-Space-Travel-Mobile-app), d'Anastasia Golovko pour Tino.
