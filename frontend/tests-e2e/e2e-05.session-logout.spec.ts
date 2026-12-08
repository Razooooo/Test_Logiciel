import { expect, test } from "@playwright/test"

import { apiRegister, loginUI, makeUser } from "./helpers"

// E2E-05 — Session persistée puis déconnexion
// Étapes : se connecter, rafraîchir, rouvrir l'onglet (nouvelle page même contexte),
// se déconnecter, essayer de revenir sur /rooms.
// Attendu : la session survit au refresh et à l'ouverture d'un nouvel onglet ;
// après logout, retour à /login et /rooms protégée.
test("E2E-05 — la session est conservée, la déconnexion renvoie vers /login", async ({
  page,
  context,
  request,
}) => {
  const user = makeUser("e2e05")
  await apiRegister(request, user)
  await loginUI(page, user)

  // Rafraîchir : toujours connecté
  await page.reload()
  await expect(page).toHaveURL(/\/rooms$/)
  await expect(page.getByText(user.username)).toBeVisible()

  // Nouvel onglet : toujours connecté (localStorage partagé dans le même contexte)
  const secondTab = await context.newPage()
  await secondTab.goto("/rooms")
  await expect(secondTab).toHaveURL(/\/rooms$/)
  await secondTab.close()

  // Déconnexion
  await page.getByRole("button", { name: /déconnexion/i }).click()
  await expect(page).toHaveURL(/\/login$/)

  // /rooms devient inaccessible
  await page.goto("/rooms")
  await expect(page).toHaveURL(/\/login$/)
})
