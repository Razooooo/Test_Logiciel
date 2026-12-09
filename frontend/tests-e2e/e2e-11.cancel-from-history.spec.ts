import { expect, test } from "@playwright/test"

import {
  apiLogin,
  apiRegister,
  createBooking,
  getRoomIdByIndex,
  loginUI,
  makeUser,
  tomorrowISO,
} from "./helpers"

// E2E-11 — Annulation depuis l'historique
// Étapes : cliquer Annuler sur une réservation à venir, confirmer la fenêtre native.
// Attendu : disparaît des "À venir", chambre à nouveau libre.
test("E2E-11 — annuler une réservation la retire des 'à venir' et libère le créneau", async ({
  page,
  request,
}) => {
  const user = makeUser("e2e11")
  await apiRegister(request, user)
  const session = await apiLogin(request, user)
  // Chambre dédiée à ce test (Gamma) pour éviter les collisions.
  const roomId = await getRoomIdByIndex(request, session.token, 2)

  await createBooking(request, session.token, {
    roomId,
    date: tomorrowISO(),
    start: "11:00",
    end: "12:00",
  })

  await loginUI(page, user)

  // Accepter automatiquement la confirmation window.confirm
  page.on("dialog", (dialog) => dialog.accept())

  await page.goto("/bookings")

  const upcoming = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "À venir" }) })

  await expect(upcoming.getByText("11:00 – 12:00")).toBeVisible()
  await upcoming.getByRole("button", { name: "Annuler" }).first().click()

  await expect(
    upcoming.getByText(/aucune réservation à venir/i)
  ).toBeVisible()

  // Vérifier que la chambre est de nouveau libre sur /rooms
  await page.goto("/rooms")
  await page.getByLabel("Date").fill(tomorrowISO())
  await page.getByLabel("Début").selectOption("11:00")
  await page.getByLabel("Fin").selectOption("12:00")

  // La chambre Gamma (index 2) qu'on vient de libérer doit être à nouveau disponible.
  const gammaCard = page.getByTestId("room-card").nth(2)
  await expect(gammaCard.getByText(/disponible/i)).toBeVisible()
  await expect(gammaCard.getByRole("button", { name: "Réserver" })).toBeEnabled()
})
