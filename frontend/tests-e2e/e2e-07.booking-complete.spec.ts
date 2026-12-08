import { expect, test } from "@playwright/test"

import {
  apiRegister,
  loginUI,
  makeUser,
  tomorrowISO,
} from "./helpers"

// E2E-07 — Réservation complète
// Étapes : choisir une chambre, J+1 14h-16h, cliquer Réserver, confirmer.
// Attendu : confirmation, succès, visible dans l'historique (section "À venir").
test("E2E-07 — réservation J+1 14h-16h visible dans /bookings", async ({
  page,
  request,
}) => {
  const user = makeUser("e2e07")
  await apiRegister(request, user)
  await loginUI(page, user)

  // Choisir le créneau
  await page.getByLabel("Date").fill(tomorrowISO())
  await page.getByLabel("Début").selectOption("14:00")
  await page.getByLabel("Fin").selectOption("16:00")

  // Première chambre affichée → cliquer Réserver
  await page.getByRole("button", { name: "Réserver" }).first().click()

  const dialog = page.getByRole("dialog", { name: /confirmation/i })
  await expect(dialog).toBeVisible()
  await dialog.getByRole("button", { name: "Confirmer" }).click()

  const status = page.getByRole("status")
  await expect(status).toBeVisible()
  await expect(status).toContainText("14:00")
  await expect(status).toContainText("16:00")

  // Vérifier dans l'historique
  await page.goto("/bookings")
  const upcomingSection = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "À venir" }) })
  await expect(upcomingSection.getByText("14:00 – 16:00")).toBeVisible()
  await expect(upcomingSection.getByText(tomorrowISO())).toBeVisible()
})
