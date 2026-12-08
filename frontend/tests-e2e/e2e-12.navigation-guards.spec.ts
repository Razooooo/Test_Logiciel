import { expect, test } from "@playwright/test"

import { apiRegister, loginUI, makeUser } from "./helpers"

// E2E-12 — Navigation / accès non connecté
// Étapes : sans session, essayer /rooms puis /bookings. Puis une fois connecté,
// vérifier les liens du menu.
// Attendu : redirection vers /login quand non connecté ; liens de menu corrects.
test("E2E-12 — les routes protégées redirigent vers /login, les liens du menu pointent au bon endroit", async ({
  page,
  request,
}) => {
  // Sans session : s'assurer qu'aucun token ne traîne
  await page.goto("/login")
  await page.evaluate(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
  })

  await page.goto("/rooms")
  await expect(page).toHaveURL(/\/login$/)

  await page.goto("/bookings")
  await expect(page).toHaveURL(/\/login$/)

  // Après connexion : liens du menu
  const user = makeUser("e2e12")
  await apiRegister(request, user)
  await loginUI(page, user)

  const chambres = page.getByRole("link", { name: /chambres/i })
  const mesReservations = page.getByRole("link", { name: /mes réservations/i })

  await expect(chambres).toHaveAttribute("href", "/rooms")
  await expect(mesReservations).toHaveAttribute("href", "/bookings")

  await mesReservations.click()
  await expect(page).toHaveURL(/\/bookings$/)

  await chambres.click()
  await expect(page).toHaveURL(/\/rooms$/)
})
