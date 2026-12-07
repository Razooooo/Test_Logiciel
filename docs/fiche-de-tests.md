# Fiche de tests – exécution

Exécution automatisée (Jest) – **69/69 tests réussis**. Journal brut : `docs/preuves/execution-tests.txt`.

Commande : `cd Back-end && pnpm test` · couverture : `pnpm coverage`.

> Captures d'écran demandées par le sujet : lancer `pnpm test` dans le terminal VS Code, capturer la sortie et la déposer dans `docs/preuves/`.


## Tests unitaires (`Back-end/test/unit.test.ts`) – 20 cas

| ID | Cas de test | Résultat | Durée |
|---|---|---|---|
| UT-01 | mot de passe valide accepté | ✅ Réussi | 1 ms |
| UT-02 | mot de passe trop court refusé | ✅ Réussi | 0 ms |
| UT-03 | mot de passe sans majuscule refusé | ✅ Réussi | 0 ms |
| UT-04 | mot de passe sans chiffre refusé | ✅ Réussi | 0 ms |
| UT-05 | mot de passe non textuel (objet) refusé | ✅ Réussi | 1 ms |
| UT-06 | e-mail valide accepté | ✅ Réussi | 0 ms |
| UT-07 | e-mail mal formé ou non textuel refusé | ✅ Réussi | 0 ms |
| UT-08 | nom d'utilisateur avec caractères interdits refusé | ✅ Réussi | 0 ms |
| UT-09 | toMinutes convertit HH:MM | ✅ Réussi | 1 ms |
| UT-10 | isRealDate refuse le 30 février | ✅ Réussi | 5 ms |
| UT-11 | overlaps détecte un chevauchement partiel | ✅ Réussi | 1 ms |
| UT-12 | overlaps tolère des créneaux jointifs | ✅ Réussi | 0 ms |
| UT-13 | overlaps détecte l'inclusion | ✅ Réussi | 0 ms |
| UT-14 | créneau valide accepté | ✅ Réussi | 1 ms |
| UT-15 | fin avant début refusée | ✅ Réussi | 0 ms |
| UT-16 | créneau hors horaires d'ouverture refusé | ✅ Réussi | 0 ms |
| UT-17 | créneau dans le passé refusé | ✅ Réussi | 1 ms |
| UT-18 | durée supérieure à 4 h refusée | ✅ Réussi | 0 ms |
| UT-19 | créneau non aligné sur 30 min refusé | ✅ Réussi | 0 ms |
| UT-20 | heure mal formée refusée | ✅ Réussi | 1 ms |

## Tests d'intégration (`Back-end/test/integration.test.ts`) – 19 cas

| ID | Cas de test | Résultat | Durée |
|---|---|---|---|
| IT-01 | inscription réussie (201 + message) | ✅ Réussi | 78 ms |
| IT-02 | inscription avec e-mail déjà utilisé (409) | ✅ Réussi | 66 ms |
| IT-03 | inscription avec mot de passe faible (400) | ✅ Réussi | 1 ms |
| IT-04 | e-mail normalisé (majuscules) : connexion possible en minuscules | ✅ Réussi | 124 ms |
| IT-05 | connexion réussie renvoie un token | ✅ Réussi | 122 ms |
| IT-06 | connexion avec mauvais mot de passe (401) | ✅ Réussi | 121 ms |
| IT-07 | /auth/me restitue l'utilisateur de la session | ✅ Réussi | 120 ms |
| IT-08 | liste des 6 chambres | ✅ Réussi | 116 ms |
| IT-09 | filtre par capacité minimale | ✅ Réussi | 119 ms |
| IT-10 | filtre par équipement | ✅ Réussi | 116 ms |
| IT-11 | réservation confirmée (201) puis visible dans l'historique | ✅ Réussi | 119 ms |
| IT-12 | double réservation d'un créneau qui se chevauche refusée (409) | ✅ Réussi | 118 ms |
| IT-13 | créneaux jointifs acceptés sur la même chambre | ✅ Réussi | 118 ms |
| IT-14 | la disponibilité est mise à jour après réservation | ✅ Réussi | 117 ms |
| IT-15 | annulation d'une réservation libère le créneau | ✅ Réussi | 113 ms |
| IT-16 | chambre inexistante (404) | ✅ Réussi | 111 ms |
| IT-17 | réservation dans le passé refusée (400) | ✅ Réussi | 115 ms |
| IT-18 | chaque utilisateur ne voit que ses propres réservations | ✅ Réussi | 222 ms |
| IT-19 | route inconnue (404 JSON) | ✅ Réussi | 1 ms |

## Tests de sécurité (`Back-end/test/security.test.ts`) – 19 cas

| ID | Cas de test | Résultat | Durée |
|---|---|---|---|
| SEC-01 | injection NoSQL dans l'e-mail ({"$gt":""}) rejetée avant toute requête en base | ✅ Réussi | 72 ms |
| SEC-02 | injection NoSQL dans le mot de passe ({"$ne":""}) rejetée | ✅ Réussi | 58 ms |
| SEC-03 | opérateurs Mongo dans la query string ignorés (aucun filtre injecté) | ✅ Réussi | 117 ms |
| SEC-04 | injection de type SQL/texte dans les filtres rejetée ou sans effet | ✅ Réussi | 123 ms |
| SEC-05 | le mot de passe est stocké haché (bcrypt), jamais en clair | ✅ Réussi | 59 ms |
| SEC-06 | aucune réponse API n'expose le mot de passe ou son hash | ✅ Réussi | 170 ms |
| SEC-07 | accès sans token refusé (401) sur toutes les routes protégées | ✅ Réussi | 7 ms |
| SEC-08 | token falsifié (mauvaise signature) refusé | ✅ Réussi | 2 ms |
| SEC-09 | token avec algorithme 'none' refusé | ✅ Réussi | 7 ms |
| SEC-10 | token expiré refusé | ✅ Réussi | 2 ms |
| SEC-11 | un utilisateur ne peut pas annuler la réservation d'un autre (IDOR) | ✅ Réussi | 230 ms |
| SEC-12 | mass assignment : un champ user fourni dans le corps est ignoré | ✅ Réussi | 235 ms |
| SEC-13 | message de connexion identique pour e-mail inconnu / mauvais mot de passe | ✅ Réussi | 120 ms |
| SEC-14 | en-têtes Helmet présents, X-Powered-By absent | ✅ Réussi | 2 ms |
| SEC-15 | limitation des tentatives de connexion (429) | ✅ Réussi | 10 ms |
| SEC-16 | corps de requête trop volumineux rejeté (413) | ✅ Réussi | 2 ms |
| SEC-17 | JSON malformé rejeté proprement (400, sans trace de pile) | ✅ Réussi | 2 ms |
| SEC-18 | payload XSS dans le nom d'utilisateur refusé | ✅ Réussi | 2 ms |
| SEC-19 | identifiant mal formé (non ObjectId) rejeté en 400 sans erreur serveur | ✅ Réussi | 117 ms |

## Tests de performance (`Back-end/test/performance.test.ts`) – 11 cas

| ID | Cas de test | Résultat | Durée |
|---|---|---|---|
| PERF-01 | GET /api/health répond en moins de 50 ms | ✅ Réussi | 33 ms |
| PERF-02 | liste des chambres : p95 < 50 ms sur 200 appels | ✅ Réussi | 379 ms |
| PERF-03 | création d'une réservation en moins de 100 ms | ✅ Réussi | 118 ms |
| PERF-04 | 100 requêtes concurrentes sur /api/rooms en moins de 3 s, toutes en 200 | ✅ Réussi | 217 ms |
| PERF-05 | charge : 300 réservations séquentielles en moins de 10 s | ✅ Réussi | 609 ms |
| PERF-06 | historique de 300 réservations chargé en moins de 200 ms | ✅ Réussi | 125 ms |
| PERF-07 | 50 réservations simultanées sur des créneaux distincts : toutes acceptées | ✅ Réussi | 157 ms |
| PERF-08 | disponibilité par créneau avec 300 réservations en moins de 100 ms | ✅ Réussi | 112 ms |
| PERF-09 | inscription (bcrypt coût 10) en moins de 1 s | ✅ Réussi | 54 ms |
| PERF-10 | connexion (bcrypt coût 10) en moins de 1 s | ✅ Réussi | 112 ms |
| PERF-11 | pas de fuite mémoire notable : 1000 requêtes < 50 Mo de heap | ✅ Réussi | 1012 ms |
