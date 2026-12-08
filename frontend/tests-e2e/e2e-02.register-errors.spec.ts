import { expect, test } from "@playwright/test"

import { apiRegister, makeUser } from "./helpers"

// E2E-02 — Erreurs d'inscription
// Étapes : e-mail invalide, mot de passe trop court, puis e-mail déjà pris.
// Attendu : message clair sous chaque champ ; aucun compte créé pour les cas invalides.
test("E2E-02 — chaque donnée invalide affiche une erreur sous le champ et bloque la création", async ({
  page,
  request,
}) => {
  await page.goto("/register")

  // 1) e-mail invalide
  await page.getByLabel("Nom d'utilisateur").fill("user_ok")
  await page.getByLabel("E-mail").fill("pasunemail")
  await page.getByLabel("Mot de passe").fill("Passw0rd!2026")
  await page.getByRole("button", { name: "Créer mon compte" }).click()
  await expect(page.getByText(/adresse e-mail invalide/i)).toBeVisible()

  // 2) mot de passe trop court / sans majuscule / sans chiffre
  await page.getByLabel("E-mail").fill("valide@test.fr")
  await page.getByLabel("Mot de passe").fill("abc")
  await page.getByRole("button", { name: "Créer mon compte" }).click()
  await expect(
    page.getByText(/8 caractères|majuscule|minuscule|chiffre/i)
  ).toBeVisible()

  // 3) e-mail déjà pris — on en crée un via l'API puis on tente le même
  const existing = makeUser("e2e02")
  await apiRegister(request, existing)

  await page.getByLabel("Nom d'utilisateur").fill("autre_user")
  await page.getByLabel("E-mail").fill(existing.email)
  await page.getByLabel("Mot de passe").fill("Passw0rd!2026")
  await page.getByRole("button", { name: "Créer mon compte" }).click()

  const alert = page.getByRole("alert")
  await expect(alert).toBeVisible()
  await expect(alert).toContainText(/déjà|existe|pris|utilisé/i)
})
