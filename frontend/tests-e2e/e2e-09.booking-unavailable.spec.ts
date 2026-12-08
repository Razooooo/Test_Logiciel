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

// E2E-09 — Créneau indisponible
// Étapes : un autre user réserve 10h-12h ; user1 tente 10h-12h sur la même chambre.
// Attendu : message "indisponible" / refus explicite, pas de réservation créée.
test("E2E-09 — créneau pris par un autre user affiche un refus", async ({
  page,
  request,
}) => {
  const user2 = makeUser("e2e09b")
  const user1 = makeUser("e2e09a")

  // user2 réserve d'abord
  await apiRegister(request, user2)
  const session2 = await apiLogin(request, user2)
  const roomId = await getFirstRoomId(request, session2.token)
  await createBooking(request, session2.token, {
    roomId,
    date: tomorrowISO(),
    start: "10:00",
    end: "12:00",
  })

  // user1 tente le même créneau
  await apiRegister(request, user1)
  await loginUI(page, user1)

  await page.getByLabel("Date").fill(tomorrowISO())
  await page.getByLabel("Début").selectOption("10:00")
  await page.getByLabel("Fin").selectOption("12:00")

  // La première chambre (= celle réservée) doit être marquée "Occupée"
  // et son bouton Réserver désactivé.
  const firstCard = page.locator("main .grid > div").first()
  await expect(firstCard.getByText(/occupée/i)).toBeVisible()
  await expect(firstCard.getByRole("button", { name: "Réserver" })).toBeDisabled()
})
