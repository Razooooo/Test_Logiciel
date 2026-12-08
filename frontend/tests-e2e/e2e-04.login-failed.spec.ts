import { expect, test } from "@playwright/test"

import { apiRegister, makeUser } from "./helpers"

// E2E-04 — Connexion refusée
// Étapes : utilisateur existant avec mauvais mot de passe.
// Attendu : message d'erreur affiché, reste sur /login.
test("E2E-04 — mauvais mot de passe affiche une erreur et reste sur /login", async ({
  page,
  request,
}) => {
  const user = makeUser("e2e04")
  await apiRegister(request, user)

  await page.goto("/login")
  await page.getByLabel("E-mail").fill(user.email)
  await page.getByLabel("Mot de passe").fill("MauvaisMdp9!")
  await page.getByRole("button", { name: "Se connecter" }).click()

  const alert = page.getByRole("alert")
  await expect(alert).toBeVisible()
  await expect(alert).toContainText(/identifiants|incorrect|invalid/i)
  await expect(page).toHaveURL(/\/login$/)
})
