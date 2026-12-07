import { useEffect, useState } from "react"

import { DashboardNavbar } from "@/components/DashboardNavbar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { apiFetch, type Booking } from "@/lib/api"

export function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    apiFetch<Booking[]>("/bookings")
      .then((response) => setBookings(response.data))
      .catch((requestError: Error) => setError(requestError.message))
  }, [reloadKey])

  const handleCancel = async (id: string) => {
    if (!window.confirm("Annuler cette réservation ?")) return

    try {
      await apiFetch(`/bookings/${id}`, { method: "DELETE" })
      setReloadKey((key) => key + 1)
    } catch (requestError) {
      setError((requestError as Error).message)
    }
  }

  const today = new Date().toISOString().slice(0, 10)
  const upcoming = bookings.filter(
    (booking) => booking.status === "active" && booking.date >= today
  )
  const history = bookings.filter((booking) => !upcoming.includes(booking))

  const renderTable = (rows: Booking[], canCancel: boolean) => (
    <Card className="overflow-x-auto p-0">
      <table className="w-full text-left text-sm">
        <thead className="border-b text-muted-foreground">
          <tr>
            <th className="p-3">Chambre</th>
            <th className="p-3">Date</th>
            <th className="p-3">Créneau</th>
            <th className="p-3">Statut</th>
            {canCancel && <th className="p-3" />}
          </tr>
        </thead>
        <tbody>
          {rows.map((booking) => (
            <tr key={booking.id} className="border-b last:border-0">
              <td className="p-3 font-medium">{booking.roomName}</td>
              <td className="p-3">{booking.date}</td>
              <td className="p-3">
                {booking.start} – {booking.end}
              </td>
              <td className="p-3">
                <Badge
                  variant={
                    booking.status === "active" ? "success" : "secondary"
                  }
                >
                  {booking.status === "active" ? "Confirmée" : "Annulée"}
                </Badge>
              </td>
              {canCancel && (
                <td className="p-3 text-right">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleCancel(booking.id)}
                  >
                    Annuler
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )

  return (
    <>
      <DashboardNavbar />
      <main className="mx-auto max-w-5xl space-y-6 p-4">
        <h1 className="text-2xl font-bold">Mes réservations</h1>
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        )}

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">À venir</h2>
          {upcoming.length > 0 ? (
            renderTable(upcoming, true)
          ) : (
            <p className="text-sm text-muted-foreground">
              Aucune réservation à venir.
            </p>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Historique</h2>
          {history.length > 0 ? (
            renderTable(history, false)
          ) : (
            <p className="text-sm text-muted-foreground">
              Aucune réservation passée ou annulée.
            </p>
          )}
        </section>
      </main>
    </>
  )
}
