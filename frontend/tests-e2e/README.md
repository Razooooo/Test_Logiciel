# Tests E2E (Playwright) — EasyBooking

12 scénarios fonctionnels automatisés correspondant aux cas **E2E-01 → E2E-12**
du `docs/Plan de test.xlsx`.

## Prérequis

1. **MongoDB** doit tourner (local ou Atlas), connectée via `Back-end/.env`.
2. **Back-end** doit être démarré sur `http://localhost:3001` :
   ```bash
   cd Back-end
   pnpm dev
   ```
3. Les 6 chambres de démo doivent être seedées (fait automatiquement au 1er démarrage,
   ou `pnpm seed`).

Le **frontend** est lancé automatiquement par Playwright via le `webServer` configuré
dans `playwright.config.ts` (il réutilise une instance déjà démarrée si tu as `pnpm dev` ouvert).

## Installation (première fois uniquement)

```bash
cd frontend
pnpm install
pnpm exec playwright install chromium
```

## Lancer les tests

```bash
# tous les tests (headless)
pnpm test:e2e

# mode UI interactif (recommandé pour debug)
pnpm test:e2e:ui

# un seul cas
pnpm exec playwright test e2e-07

# ouvrir le rapport HTML
pnpm test:e2e:report
```

## Correspondance avec le plan de test

| ID Excel | Fichier |
|---|---|
| E2E-01 | `e2e-01.register-success.spec.ts` |
| E2E-02 | `e2e-02.register-errors.spec.ts` |
| E2E-03 | `e2e-03.login-success.spec.ts` |
| E2E-04 | `e2e-04.login-failed.spec.ts` |
| E2E-05 | `e2e-05.session-logout.spec.ts` |
| E2E-06 | `e2e-06.rooms-filters.spec.ts` |
| E2E-07 | `e2e-07.booking-complete.spec.ts` |
| E2E-08 | `e2e-08.booking-cancelled-at-confirmation.spec.ts` |
| E2E-09 | `e2e-09.booking-unavailable.spec.ts` |
| E2E-10 | `e2e-10.history.spec.ts` |
| E2E-11 | `e2e-11.cancel-from-history.spec.ts` |
| E2E-12 | `e2e-12.navigation-guards.spec.ts` |

## Notes

- Les tests créent des utilisateurs avec e-mails uniques (`e2eXX{timestamp}@test.fr`)
  pour éviter les collisions entre runs.
- Les tests tournent en **séquentiel** (`fullyParallel: false`) parce qu'ils partagent
  l'état du back-end / de la base MongoDB.
- Pour un nettoyage complet : supprimer les utilisateurs de test dans la base, ou
  dropper la collection `users` entre deux campagnes.
- L'API est appelée directement (via `request` de Playwright) pour certains setups
  (créer un user, poser une réservation adverse) : plus rapide et plus fiable que
  de passer par l'UI.
