import { expect, test } from "@playwright/test"

import { apiRegister, loginUI, makeUser } from "./helpers"

// E2E-06 — Liste et filtres
// Étapes : capacité ≥ 8, cocher "projecteur", retirer les filtres.
// Attendu : la liste se met à jour, le reset revient aux 6 chambres de démo.
test("E2E-06 — filtres capacité + équipement mettent la liste à jour, reset → 6 chambres", async ({
  page,
  request,
}) => {
  const user = makeUser("e2e06")
  await apiRegister(request, user)
  await loginUI(page, user)

  // Attendre le chargement initial (6 chambres de démo)
  const cards = page.locator("main .grid > div")
  await expect(cards).toHaveCount(6, { timeout: 10_000 })

  // Filtrer par capacité ≥ 8
  await page.getByLabel("Capacité minimale").fill("8")
  await expect(cards).toHaveCount(3)

  // Ajouter équipement projecteur
  await page.getByRole("checkbox", { name: "projecteur" }).check()
  // Avec capacité 8 et projecteur : Gamma(12), Delta(20), Omega(30)
  await expect(cards).toHaveCount(3)
  await expect(page.getByText("Salle Gamma")).toBeVisible()
  await expect(page.getByText("Salle Delta")).toBeVisible()
  await expect(page.getByText("Salle Omega")).toBeVisible()

  // Reset des filtres
  await page.getByLabel("Capacité minimale").fill("")
  await page.getByRole("checkbox", { name: "projecteur" }).uncheck()
  await expect(cards).toHaveCount(6)
})
