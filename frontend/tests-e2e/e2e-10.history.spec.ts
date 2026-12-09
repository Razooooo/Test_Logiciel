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

// E2E-10 — Historique
// Setup : 2 réservations à venir pour un user (1 passée n'est pas créable via API,
// donc on vérifie que les 2 réservations à venir apparaissent avec chambre/date/créneau).
// Attendu : la section "À venir" liste les deux, chaque ligne affiche chambre, date, créneau.
test("E2E-10 — l'historique affiche les réservations à venir avec chambre, date et créneau", async ({
  page,
  request,
}) => {
  const user = makeUser("e2e10")
  await apiRegister(request, user)
  const session = await apiLogin(request, user)
  // Chambre dédiée à ce test (Bêta) pour éviter les collisions avec E2E-07/E2E-09.
  const roomId = await getRoomIdByIndex(request, session.token, 1)

  await createBooking(request, session.token, {
    roomId,
    date: tomorrowISO(),
    start: "09:00",
    end: "10:00",
  })
  await createBooking(request, session.token, {
    roomId,
    date: tomorrowISO(),
    start: "15:00",
    end: "16:00",
  })

  await loginUI(page, user)
  await page.goto("/bookings")

  await expect(
    page.getByRole("heading", { name: "À venir" })
  ).toBeVisible()
  await expect(
    page.getByRole("heading", { name: "Historique" })
  ).toBeVisible()

  const rows = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "À venir" }) })
    .locator("tbody tr")
  await expect(rows).toHaveCount(2)

  // Colonnes chambre / date / créneau
  await expect(rows.first().locator("td")).toHaveCount(5)
  await expect(page.getByText("09:00 – 10:00")).toBeVisible()
  await expect(page.getByText("15:00 – 16:00")).toBeVisible()
})
