import { expect, test } from "@playwright/test"

import { makeUser } from "./helpers"

// E2E-01 — Inscription réussie
// Étapes : remplir les 3 champs valides, cliquer sur "Créer mon compte".
// Attendu : message de réussite + lien vers la connexion.
test("E2E-01 — inscription réussie affiche le message de succès et un lien vers /login", async ({
  page,
}) => {
  const user = makeUser("e2e01")

  await page.goto("/register")

  await page.getByLabel("Nom d'utilisateur").fill(user.username)
  await page.getByLabel("E-mail").fill(user.email)
  await page.getByLabel("Mot de passe").fill(user.password)

  await page.getByRole("button", { name: "Créer mon compte" }).click()

  const status = page.getByRole("status")
  await expect(status).toBeVisible()
  await expect(status).toContainText(/succ|créé/i)

  const loginLink = status.getByRole("link", { name: "Se connecter" })
  await expect(loginLink).toHaveAttribute("href", "/login")
})
