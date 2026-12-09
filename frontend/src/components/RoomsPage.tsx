import { useEffect, useState } from "react"
import { Users } from "lucide-react"

import { DashboardNavbar } from "@/components/DashboardNavbar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { apiFetch, type Booking, type Room } from "@/lib/api"

const EQUIPMENTS = ["wifi", "ecran", "projecteur", "visio", "tableau", "sono"]

// Créneaux de 30 min entre 08:00 et 20:00
const HOURS = Array.from({ length: 25 }, (_, index) => {
  const minutes = 8 * 60 + index * 30
  const h = String(Math.floor(minutes / 60)).padStart(2, "0")
  return `${h}:${minutes % 60 === 0 ? "00" : "30"}`
})

const tomorrow = () => {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000)
  return date.toISOString().slice(0, 10)
}

const selectClass =
  "h-10 w-full rounded-lg border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary/50"

export function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([])
  const [minCapacity, setMinCapacity] = useState("")
  const [equipments, setEquipments] = useState<string[]>([])
  const [date, setDate] = useState(tomorrow())
  const [start, setStart] = useState("10:00")
  const [end, setEnd] = useState("11:00")
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [roomToBook, setRoomToBook] = useState<Room | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const params = new URLSearchParams({ date, start, end })
    if (minCapacity) params.set("minCapacity", minCapacity)
    if (equipments.length > 0) params.set("equipment", equipments.join(","))

    apiFetch<Room[]>(`/rooms?${params.toString()}`)
      .then((response) => {
        setRooms(response.data)
        setError("")
      })
      .catch((requestError: Error) => {
        setRooms([])
        setError(requestError.message)
      })
  }, [minCapacity, equipments, date, start, end, reloadKey])

  const toggleEquipment = (equipment: string) =>
    setEquipments((current) =>
      current.includes(equipment)
        ? current.filter((item) => item !== equipment)
        : [...current, equipment]
    )

  const confirmBooking = async () => {
    if (!roomToBook) return

    try {
      const response = await apiFetch<Booking>("/bookings", {
        method: "POST",
        body: { roomId: roomToBook.id, date, start, end },
      })
      setMessage(
        `${response.message} ${roomToBook.name} — ${date}, ${start} à ${end}`
      )
      setError("")
    } catch (requestError) {
      setMessage("")
      setError((requestError as Error).message)
    }

    setRoomToBook(null)
    setReloadKey((key) => key + 1)
  }

  return (
    <>
      <DashboardNavbar />
      <main className="mx-auto max-w-5xl space-y-6 p-4">
        <h1 className="text-2xl font-bold">Chambres</h1>

        <Card className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              min={tomorrow()}
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="start">Début</Label>
            <select
              id="start"
              className={selectClass}
              value={start}
              onChange={(event) => setStart(event.target.value)}
            >
              {HOURS.slice(0, -1).map((hour) => (
                <option key={hour}>{hour}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="end">Fin</Label>
            <select
              id="end"
              className={selectClass}
              value={end}
              onChange={(event) => setEnd(event.target.value)}
            >
              {HOURS.slice(1).map((hour) => (
                <option key={hour}>{hour}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="capacity">Capacité minimale</Label>
            <Input
              id="capacity"
              type="number"
              min={1}
              placeholder="ex. 8"
              value={minCapacity}
              onChange={(event) => setMinCapacity(event.target.value)}
            />
          </div>
          <fieldset className="flex flex-wrap gap-4 sm:col-span-2 lg:col-span-4">
            <legend className="mb-2 text-sm font-medium">Équipements</legend>
            {EQUIPMENTS.map((equipment) => (
              <label
                key={equipment}
                className="flex items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={equipments.includes(equipment)}
                  onChange={() => toggleEquipment(equipment)}
                />
                {equipment}
              </label>
            ))}
          </fieldset>
        </Card>

        {message && (
          <p
            role="status"
            className="rounded-lg bg-success/10 px-3 py-2 text-sm text-success"
          >
            {message}
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="rooms-grid">
          {rooms.map((room) => (
            <Card
              key={room.id}
              data-testid="room-card"
              className={room.available === false ? "opacity-70" : ""}
            >
              <CardHeader>
                <CardTitle>{room.name}</CardTitle>
                <CardDescription>{room.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="flex items-center gap-2 text-sm">
                  <Users className="size-4" /> {room.capacity} personnes
                </p>
                <div className="flex flex-wrap gap-1">
                  {room.equipments.map((equipment) => (
                    <Badge key={equipment}>{equipment}</Badge>
                  ))}
                </div>
                <Badge
                  variant={room.available === false ? "destructive" : "success"}
                >
                  {room.available === false
                    ? "Occupée sur ce créneau"
                    : "Disponible"}
                </Badge>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  disabled={room.available === false}
                  onClick={() => setRoomToBook(room)}
                >
                  Réserver
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
        {rooms.length === 0 && !error && (
          <p className="text-sm text-muted-foreground">
            Aucune chambre ne correspond à vos critères.
          </p>
        )}
      </main>

      {roomToBook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirmation de réservation"
          className="fixed inset-0 flex items-center justify-center bg-black/40 p-4"
        >
          <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle>Confirmer la réservation</CardTitle>
              <CardDescription>
                {roomToBook.name} — le {date} de {start} à {end}
              </CardDescription>
            </CardHeader>
            <CardFooter>
              <Button onClick={confirmBooking}>Confirmer</Button>
              <Button variant="secondary" onClick={() => setRoomToBook(null)}>
                Annuler
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}
    </>
  )
}
