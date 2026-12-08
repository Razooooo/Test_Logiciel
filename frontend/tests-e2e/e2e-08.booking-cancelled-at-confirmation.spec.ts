import { expect, test } from "@playwright/test"

import {
  apiRegister,
  loginUI,
  makeUser,
  tomorrowISO,
} from "./helpers"

// E2E-08 — Abandon à la confirmation
// Étapes : cliquer Réserver, puis "Annuler" dans la fenêtre de confirmation.
// Attendu : aucune réservation créée, chambre toujours libre, pas de message succès.
test("E2E-08 — annulation dans la modale ne crée aucune réservation", async ({
  page,
  request,
}) => {
  const user = makeUser("e2e08")
  await apiRegister(request, user)
  await loginUI(page, user)

  await page.getByLabel("Date").fill(tomorrowISO())
  await page.getByLabel("Début").selectOption("09:00")
  await page.getByLabel("Fin").selectOption("10:00")

  await page.getByRole("button", { name: "Réserver" }).first().click()
  const dialog = page.getByRole("dialog", { name: /confirmation/i })
  await expect(dialog).toBeVisible()

  // Cliquer "Annuler" dans la modale
  await dialog.getByRole("button", { name: "Annuler" }).click()
  await expect(dialog).toBeHidden()

  // Aucun message de succès
  await expect(page.getByRole("status")).toHaveCount(0)

  // Vérifier qu'aucune réservation n'a été créée
  await page.goto("/bookings")
  await expect(
    page.getByText(/aucune réservation à venir/i)
  ).toBeVisible()
})
