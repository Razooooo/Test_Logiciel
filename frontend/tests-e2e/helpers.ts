import { expect, type Page, type APIRequestContext } from "@playwright/test"

export const API_URL =
  process.env.VITE_API_URL ?? "http://localhost:3001"

export const PASSWORD = "Passw0rd!2026"

export type TestUser = {
  username: string
  email: string
  password: string
}

let counter = 0
export function makeUser(prefix = "e2e"): TestUser {
  counter += 1
  const stamp = `${Date.now().toString(36)}${counter}`
  return {
    username: `${prefix}${stamp}`.slice(0, 30),
    email: `${prefix}${stamp}@test.fr`,
    password: PASSWORD,
  }
}

export async function apiRegister(
  request: APIRequestContext,
  user: TestUser
): Promise<void> {
  const response = await request.post(`${API_URL}/api/auth/register`, {
    data: user,
  })
  if (!response.ok() && response.status() !== 409) {
    throw new Error(
      `Registration failed (${response.status()}): ${await response.text()}`
    )
  }
}

export async function apiLogin(
  request: APIRequestContext,
  user: TestUser
): Promise<{ token: string; data: { id: string; username: string; email: string } }> {
  const response = await request.post(`${API_URL}/api/auth/login`, {
    data: { email: user.email, password: user.password },
  })
  if (!response.ok()) {
    throw new Error(
      `Login failed (${response.status()}): ${await response.text()}`
    )
  }
  const body = await response.json()
  return { token: body.token, data: body.data }
}

export async function seedSession(
  page: Page,
  request: APIRequestContext,
  user: TestUser
): Promise<void> {
  await apiRegister(request, user)
  const { token, data } = await apiLogin(request, user)

  await page.addInitScript(
    ([t, u]) => {
      window.localStorage.setItem("token", t as string)
      window.localStorage.setItem("auth-user", u as string)
    },
    [token, JSON.stringify(data)]
  )
}

export async function loginUI(page: Page, user: TestUser): Promise<void> {
  await page.goto("/login")
  await page.getByLabel("E-mail").fill(user.email)
  await page.getByLabel("Mot de passe").fill(user.password)
  await page.getByRole("button", { name: "Se connecter" }).click()
  await expect(page).toHaveURL(/\/rooms$/)
}

export function tomorrowISO(): string {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000)
  return date.toISOString().slice(0, 10)
}

export async function createBooking(
  request: APIRequestContext,
  token: string,
  payload: { roomId: string; date: string; start: string; end: string }
): Promise<{ id: string }> {
  const response = await request.post(`${API_URL}/api/bookings`, {
    headers: { Authorization: `Bearer ${token}` },
    data: payload,
  })
  if (!response.ok()) {
    throw new Error(
      `Booking failed (${response.status()}): ${await response.text()}`
    )
  }
  const body = await response.json()
  return body.data
}

export async function getRoomIds(
  request: APIRequestContext,
  token: string
): Promise<string[]> {
  const response = await request.get(`${API_URL}/api/rooms`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const body = await response.json()
  return body.data.map((room: { id: string }) => room.id)
}

export async function getFirstRoomId(
  request: APIRequestContext,
  token: string
): Promise<string> {
  const ids = await getRoomIds(request, token)
  return ids[0]
}

export async function getRoomIdByIndex(
  request: APIRequestContext,
  token: string,
  index: number
): Promise<string> {
  const ids = await getRoomIds(request, token)
  if (!ids[index]) {
    throw new Error(`No room at index ${index} (got ${ids.length} rooms)`)
  }
  return ids[index]
}
