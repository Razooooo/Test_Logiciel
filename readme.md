# EasyBooking

![CI](https://github.com/Razooooo/Test_Logiciel/actions/workflows/ci.yml/badge.svg)

Application web de gestion des réservations de chambres — **TypeScript, React, Node.js, Express, MongoDB**.

```
EasyBooking/
├── Back-end/   API Express 5 + Mongoose + tests Jest
│   └── src/    config · controllers · docs · middlewares · models · routes · utils
├── frontend/   React + Vite + Tailwind (composants façon shadcn)
└── docs/       plan de test, fiche de tests, rapport qualité
```

## Prérequis
- Node.js ≥ 22 (pnpm ou npm)
- Une base MongoDB : locale (`mongodb://127.0.0.1:27017/easybooking`) ou MongoDB Atlas

## Lancer le projet
```bash
# Terminal 1 – API (http://localhost:3001)
cd Back-end
cp .env.example .env      # Windows : copy .env.example .env  → renseigner MONGO_URI et JWT_SECRET
pnpm install              # ou npm install
pnpm dev

# Terminal 2 – interface (http://localhost:5173)
cd frontend
pnpm install
pnpm dev
```
Au premier lancement, 6 chambres de démonstration sont ajoutées automatiquement (`pnpm seed` pour le faire à la main).
Le frontend appelle l'API à l'adresse `VITE_API_URL` (par défaut `http://localhost:3001`, voir `frontend/src/exemple.env`).

## Tests
```bash
cd Back-end
pnpm test              # 69 tests
pnpm test:unit | test:integration | test:security | test:perf
pnpm coverage
```
Les tests remplacent les modèles Mongoose par des faux modèles en mémoire (`test/helpers.ts`) : ils s'exécutent sans serveur MongoDB.

## API
Documentation interactive Swagger : **http://localhost:3001/api-docs**. Authentification par `Authorization: Bearer <token>`. Réponses de la forme `{ success, message, data }`.

| Méthode | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | non | `{username,email,password}` → 201 / 400 / 409 (e-mail déjà pris) |
| POST | `/api/auth/login` | non | `{email,password}` → `{token, data}` / 401 / 429 |
| GET | `/api/auth/me` | oui | Utilisateur de la session |
| GET | `/api/rooms` | oui | Filtres `minCapacity`, `equipment=wifi,visio` ; avec `date`+`start`+`end`, chaque chambre porte `available` |
| GET | `/api/rooms/:id` | oui | Détail d'une chambre |
| POST | `/api/bookings` | oui | `{roomId,date,start,end}` → 201 / 400 / 404 / 409 |
| GET | `/api/bookings` | oui | Réservations de l'utilisateur |
| DELETE | `/api/bookings/:id` | oui | Annule la réservation (propriétaire uniquement) |

**Règles de réservation** : de 8h à 20h, créneaux de 30 min, 4 h maximum, dans le futur, pas de chevauchement sur une même chambre (créneaux jointifs acceptés). La disponibilité se déduit des réservations actives : confirmer une réservation rend la chambre indisponible sur ce créneau, l'annuler la libère.
**Mot de passe** : 8 caractères minimum, avec majuscule, minuscule et chiffre.

## Livrables
`docs/plan-de-test.md` · `docs/fiche-de-tests.md` (+ `docs/preuves/`) · `Back-end/test/` · `docs/rapport-qualite.md`
