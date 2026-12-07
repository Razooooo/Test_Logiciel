export const API_URL = `${(import.meta.env.VITE_API_URL ?? "http://localhost:3001").replace(/\/$/, "")}/api`

export const getToken = () =>
  localStorage.getItem("token") ?? sessionStorage.getItem("token")

type ApiResponse<T> = {
  success: boolean
  message?: string
  data: T
  token?: string
}

// Appel API générique : ajoute le token et transforme les erreurs en Error lisibles
export async function apiFetch<T>(
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<ApiResponse<T>> {
  const token = getToken()

  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    })
    const data = (await response.json()) as ApiResponse<T>

    if (!response.ok) {
      throw new Error(data.message ?? "Une erreur est survenue.")
    }

    return data
  } catch (requestError) {
    if (requestError instanceof TypeError) {
      throw new Error("Impossible de joindre le serveur.", {
        cause: requestError,
      })
    }
    throw requestError
  }
}

export type Room = {
  id: string
  name: string
  capacity: number
  equipments: string[]
  description: string
  available?: boolean
}

export type Booking = {
  id: string
  roomId: string
  roomName: string
  date: string
  start: string
  end: string
  status: "active" | "cancelled"
}
