import { CalendarDays, DoorOpen, LogOut } from "lucide-react"
import { NavLink, useNavigate } from "react-router"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/auth/useAuth"
import { cn } from "@/lib/utils"

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary",
    isActive && "bg-primary/10 text-primary"
  )

export function DashboardNavbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
        <span className="text-lg font-bold text-primary">EasyBooking</span>
        <nav className="flex gap-1">
          <NavLink to="/rooms" className={linkClass}>
            <DoorOpen className="size-4" /> Chambres
          </NavLink>
          <NavLink to="/bookings" className={linkClass}>
            <CalendarDays className="size-4" /> Mes réservations
          </NavLink>
        </nav>
        <div className="flex-1" />
        <span className="text-sm text-muted-foreground">{user?.username}</span>
        <Button variant="secondary" size="sm" onClick={handleLogout}>
          <LogOut className="size-4" /> Déconnexion
        </Button>
      </div>
    </header>
  )
}
