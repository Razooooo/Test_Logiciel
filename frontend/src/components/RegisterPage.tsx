import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/hooks/auth/useAuth"

type RegisterForm = {
  username: string
  email: string
  password: string
}

const PASSWORD_RULES =
  "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre."

export function RegisterPage() {
  const { register: registerUser, isLoading, error } = useAuth()
  const [success, setSuccess] = useState("")
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegisterForm>()

  const onSubmit = async (values: RegisterForm) => {
    setSuccess("")
    try {
      const response = await registerUser(values)
      setSuccess(response.message ?? "Compte créé avec succès.")
      reset()
    } catch {
      // le message d'erreur est affiché grâce à l'état "error" du hook
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Créer un compte</CardTitle>
          <CardDescription>
            Inscrivez-vous pour gérer vos réservations.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <CardContent>
            {success && (
              <p
                role="status"
                className="rounded-lg bg-success/10 px-3 py-2 text-sm text-success"
              >
                {success}{" "}
                <Link to="/login" className="font-medium underline">
                  Se connecter
                </Link>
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
            <div className="space-y-2">
              <Label htmlFor="username">Nom d'utilisateur</Label>
              <Input
                id="username"
                autoComplete="username"
                {...register("username", {
                  required: "Le nom d'utilisateur est obligatoire.",
                  pattern: {
                    value: /^[A-Za-z0-9_-]{3,30}$/,
                    message:
                      "3 à 30 caractères : lettres, chiffres, _ et - uniquement.",
                  },
                })}
              />
              {errors.username && (
                <p className="text-xs text-destructive">
                  {errors.username.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                {...register("email", {
                  required: "L'e-mail est obligatoire.",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Adresse e-mail invalide.",
                  },
                })}
              />
              {errors.email && (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                {...register("password", {
                  required: "Le mot de passe est obligatoire.",
                  validate: (value) =>
                    (value.length >= 8 &&
                      /[a-z]/.test(value) &&
                      /[A-Z]/.test(value) &&
                      /\d/.test(value)) ||
                    PASSWORD_RULES,
                })}
              />
              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Création..." : "Créer mon compte"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Déjà inscrit ?{" "}
              <Link to="/login" className="text-primary hover:underline">
                Connexion
              </Link>
            </p>
          </CardContent>
        </form>
      </Card>
    </main>
  )
}
