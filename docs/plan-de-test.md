# Plan de test – EasyBooking

## 1. Objectif et périmètre
Vérifier que l'application EasyBooking (API Express/TypeScript + interface React) répond aux exigences : inscription, connexion, consultation des chambres, réservation sur créneau, historique et annulation.

## 2. Stratégie – 4 types de tests (≥ 10 cas chacun)

| Type | Objectif | Outils | Cas | Fichier |
|---|---|---|---|---|
| Unitaires | Valider la logique pure (mots de passe, e-mails, créneaux, chevauchements) | Jest | 20 | `test/unit.test.ts` |
| Intégration | Valider routes, middlewares et contrôleurs via HTTP (modèles Mongoose remplacés par des faux en mémoire) | Jest + Supertest | 19 | `test/integration.test.ts` |
| Sécurité | Injection NoSQL/XSS, JWT, contrôle d'accès, fuite de données, limitation de débit | Jest + Supertest | 19 | `test/security.test.ts` |
| Performance | Temps de réponse, charge, concurrence, mémoire (couche applicative) | Jest + Supertest | 11 | `test/performance.test.ts` |

## 3. Environnement
Node.js ≥ 22, faux modèles Mongoose en mémoire (aucun serveur MongoDB requis), horloge figée (`2030-06-10T09:00`) via les faux timers Jest pour des résultats déterministes, bcrypt réel (coût 10).

## 4. Exigences couvertes

| Exigence du sujet | Cas de test |
|---|---|
| Créer un compte (validation e-mail / mot de passe, retour réussite/erreur) | UT-01→08, IT-01→04, SEC-18 |
| Connexion, vérification des identifiants, session | IT-05→07, SEC-01/02/08→10/13/15 |
| Liste des chambres + filtres | IT-08→10, SEC-03/04 |
| Réservation sur créneau, vérification de disponibilité, mise à jour du statut | UT-11→20, IT-11→14, IT-16/17, PERF-07 |
| Historique et annulation | IT-15, IT-18, SEC-11 |
| Qualités non fonctionnelles | SEC-05→07/12/14/16/17/19, PERF-01→11 |

## 5. Critères d'acceptation
- 100 % des tests passent.
- Couverture de lignes ≥ 85 % sur `src/` (hors modèles mockés, config, serveur et docs).
- Aucune vulnérabilité des cas SEC ; p95 des lectures < 50 ms.

## 6. Tests manuels de l'interface (à exécuter dans le navigateur)

| ID | Scénario | Résultat attendu |
|---|---|---|
| UI-01 | S'inscrire avec un mot de passe faible | Message d'erreur sous le formulaire, aucun appel API |
| UI-02 | S'inscrire correctement | Message de succès + lien vers la connexion |
| UI-03 | Se connecter avec de mauvais identifiants | Message « E-mail ou mot de passe incorrect. » |
| UI-04 | Se connecter, recharger la page | La session est conservée |
| UI-05 | Filtrer par capacité et équipement | Liste mise à jour |
| UI-06 | Réserver, confirmer dans la fenêtre | Message de succès, la chambre devient « Occupée » sur le créneau |
| UI-07 | Annuler une réservation | Elle passe dans l'historique, le créneau est libéré |
| UI-08 | Se déconnecter | Retour à la page de connexion, routes protégées inaccessibles |
