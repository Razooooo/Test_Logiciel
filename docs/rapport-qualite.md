# Rapport de synthèse qualité – EasyBooking

## Résultats
| Indicateur | Valeur |
|---|---|
| Tests automatisés | **69 / 69 réussis** (20 unitaires, 19 intégration, 19 sécurité, 11 performance) |
| Couverture (lignes, hors modèles/config/serveur/docs) | 87,1 % · instructions 86,2 % · branches 82,9 % · fonctions 90,3 % |
| Compilation TypeScript | Back-end (`strict`) et frontend sans erreur ; build Vite OK |
| Durée de la suite | ≈ 8 s |

## Périmètre réel des tests
Les modèles Mongoose sont remplacés par des faux modèles en mémoire (même API : `find`, `findOne`, `findById`, `exists`, `save`, tri, `populate`…). Les tests vérifient donc les routes, middlewares, validations et contrôleurs, **mais pas** les vraies requêtes MongoDB (schémas, index, opérateurs). Les mesures de performance portent sur la couche applicative et n'incluent pas la latence de MongoDB.
L'interface React n'a pas de tests automatisés : elle est couverte par les 8 scénarios manuels UI-01 à UI-08 du plan de test.

## Sécurité
Points vérifiés : injection NoSQL neutralisée (entrées exigées en chaînes, opérateurs de la query string non interprétés), mots de passe hachés avec bcrypt, JWT HS256 (signature falsifiée, algorithme `none` et token expiré refusés), contrôle de propriété des réservations (pas d'IDOR, réponse 404), mass assignment ignoré, message de connexion identique pour e-mail inconnu / mot de passe faux, en-têtes Helmet, limitation des tentatives de connexion (429), corps limité à 10 ko (413), JSON invalide (400), identifiants mal formés (400), aucune trace de pile exposée.

## Performance (couche applicative)
Lectures p95 < 50 ms sur 200 appels, 100 requêtes concurrentes < 3 s, 300 réservations créées en moins de 10 s, historique de 300 réservations < 200 ms, 50 réservations simultanées sur des créneaux distincts toutes acceptées, pas de fuite mémoire notable sur 1000 requêtes.

## Limites connues et pistes d'amélioration
1. **Course critique sur la double réservation** : la vérification de disponibilité puis l'insertion ne sont pas atomiques. Deux requêtes simultanées sur le même créneau pourraient toutes deux être acceptées. Solution : stocker des créneaux de 30 min avec un index unique `(room, date, slot)` partiel sur `status: "active"`. Non testé ici (nécessite un vrai MongoDB).
2. Tests d'intégration sur un vrai MongoDB (`mongodb-memory-server`) non réalisés dans l'environnement de développement de ce livrable (téléchargement du binaire impossible).
3. Le token JWT est stocké dans `localStorage` : un cookie `HttpOnly` serait plus résistant au XSS ; pas de révocation côté serveur à la déconnexion (durée de vie 7 jours).
4. Pas de tests automatisés de l'interface (Vitest + Testing Library ou Playwright à ajouter).
5. Pas de rôle administrateur pour gérer les chambres (hors périmètre du sujet).

## Conclusion
Toutes les fonctionnalités demandées sont implémentées ; les critères d'acceptation du plan de test sont atteints, avec les réserves ci-dessus (modèles simulés, concurrence non garantie).
