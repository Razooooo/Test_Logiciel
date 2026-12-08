import { expect, test } from "@playwright/test"

import {
  apiLogin,
  apiRegister,
  createBooking,
  getFirstRoomId,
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
  const roomId = await getFirstRoomId(request, session.token)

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

  // Toutes les chambres doivent être à nouveau réservables
  const firstCard = page.locator("main .grid > div").first()
  await expect(firstCard.getByText(/disponible/i)).toBeVisible()
})
