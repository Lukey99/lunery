# Prochaines tâches

Une fiche = une branche = une PR. Dans l'ordre conseillé.

## 1. Mise en ligne

Créer la base Neon, déployer sur Vercel, vérifier une invitation depuis un vrai téléphone.

- [ ] `DATABASE_URL` configurée, migrations passées
- [ ] Une réponse envoyée en 4G arrive chez l'organisateur
- [ ] Le lien de la démo est dans le README

## 2. Nettoyage automatique

Supprimer les espaces d'essai inactifs et les réponses d'invités trop anciennes.

- [ ] Date de dernière visite enregistrée sur chaque espace
- [ ] Tâche planifiée quotidienne, protégée par un secret
- [ ] Espaces sans visite depuis 90 jours supprimés
- [ ] Réponses effacées 6 mois après la soirée
- [ ] Test d'intégration avec des dates simulées

## 3. Comptes

Retrouver ses soirées sur un autre appareil, en gardant l'essai sans compte.

- [ ] Connexion par lien reçu par e-mail, sans mot de passe
- [ ] L'espace d'essai est rattaché au compte à la première connexion
- [ ] Export et suppression du compte

## 4. Co-organisation réelle

Aujourd'hui, un organisateur n'est qu'un prénom. Dépend de la fiche 3.

- [ ] Invitation d'un co-organisateur par lien
- [ ] Seul le créateur peut supprimer la soirée ou retirer quelqu'un
- [ ] Chaque droit est couvert par un test

## 5. Vraies inspirations

- [ ] 6 à 10 contenus choisis à la main par thème, à la place des scènes 3D répétées
- [ ] Liens courts (`vm.tiktok.com`, `pin.it`) convertis en lien complet côté serveur
- [ ] Message clair quand un contenu a été supprimé
- [ ] Lecteurs TikTok, Instagram et Pinterest vérifiés avec de vrais liens

## 6. Partage

- [ ] QR code dans le panneau « Inviter »
- [ ] Aperçu de l'invitation dans les messageries (image Open Graph)
- [ ] Ajout au calendrier (fichier `.ics`)
