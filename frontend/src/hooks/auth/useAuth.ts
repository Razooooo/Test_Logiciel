import { useState } from "react"

import { apiFetch } from "@/lib/api"

const USER_STORAGE_KEY = "auth-user"

export type AuthUser = {
  id: string
  username: string
  email: string
}

type LoginCredentials = {
  email: string
  password: string
}

type RegisterCredentials = LoginCredentials & {
  username: string
}

export function useAuth() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [user, setUser] = useState<AuthUser | null>(() => {
    const storedUser = localStorage.getItem(USER_STORAGE_KEY)
    if (!storedUser) return null

    try {
      return JSON.parse(storedUser) as AuthUser
    } catch {
      localStorage.removeItem(USER_STORAGE_KEY)
      return null
    }
  })

  const run = async <T>(action: () => Promise<T>) => {
    setIsLoading(true)
    setError("")

    try {
      return await action()
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Une erreur est survenue."
      setError(message)
      throw requestError
    } finally {
      setIsLoading(false)
    }
  }

  // La session est conservée jusqu'à la déconnexion
  const login = (credentials: LoginCredentials) =>
    run(async () => {
      const response = await apiFetch<AuthUser>("/auth/login", {
        method: "POST",
        body: credentials,
      })

      localStorage.setItem("token", response.token ?? "")
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.data))
      setUser(response.data)
      return response
    })

  const register = (credentials: RegisterCredentials) =>
    run(() =>
      apiFetch<AuthUser>("/auth/register", {
        method: "POST",
        body: credentials,
      })
    )

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem(USER_STORAGE_KEY)
    sessionStorage.removeItem("token")
    setUser(null)
  }

  return { user, isLoading, error, login, register, logout }
}
