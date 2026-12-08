import { expect, test } from "@playwright/test"

import { apiRegister, makeUser } from "./helpers"

// E2E-03 — Connexion réussie
// Étapes : user existant → se connecter.
// Attendu : redirection vers /rooms et nom affiché dans la navbar.
test("E2E-03 — connexion réussie redirige vers /rooms et affiche le nom", async ({
  page,
  request,
}) => {
  const user = makeUser("e2e03")
  await apiRegister(request, user)

  await page.goto("/login")
  await page.getByLabel("E-mail").fill(user.email)
  await page.getByLabel("Mot de passe").fill(user.password)
  await page.getByRole("button", { name: "Se connecter" }).click()

  await expect(page).toHaveURL(/\/rooms$/)
  await expect(page.getByRole("heading", { name: "Chambres" })).toBeVisible()
  await expect(page.getByText(user.username)).toBeVisible()
})
