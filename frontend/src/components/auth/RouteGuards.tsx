import type { ReactNode } from "react"
import { Navigate } from "react-router"

import { getToken } from "@/lib/api"

// Pages réservées aux utilisateurs connectés
export function ProtectedRoute({ children }: { children: ReactNode }) {
  if (!getToken()) return <Navigate to="/login" replace />
  return <>{children}</>
}

// Pages réservées aux visiteurs (connexion / inscription)
export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  if (getToken()) return <Navigate to="/rooms" replace />
  return <>{children}</>
}
