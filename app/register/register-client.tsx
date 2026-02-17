"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { GoogleAuthProvider, OAuthProvider, createUserWithEmailAndPassword, signInWithPopup, updateProfile } from "firebase/auth"
import { Apple } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { firebaseAuth } from "@/lib/firebase"
import { useAuth } from "@/lib/auth-context"

function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 533.5 544.3" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M533.5 278.4c0-17.4-1.6-34.1-4.6-50.4H272v95.3h146.9c-6.3 34-25 62.8-53.3 82v68.1h86.2c50.4-46.4 81.7-114.8 81.7-195z"
      />
      <path
        fill="#34A853"
        d="M272 544.3c72.6 0 133.5-24 178-65.1l-86.2-68.1c-24 16.1-54.7 25.6-91.8 25.6-70.6 0-130.5-47.7-151.9-111.7H30.9v70.2C75.1 475.2 167.6 544.3 272 544.3z"
      />
      <path
        fill="#FBBC05"
        d="M120.1 325c-10.7-31.9-10.7-66.1 0-98V156.8H30.9c-39.2 78.4-39.2 170.3 0 248.7l89.2-70.5z"
      />
      <path
        fill="#EA4335"
        d="M272 107.7c39.5-.6 77.4 13.9 106.3 40.6l79.3-79.3C408.9 24.2 345 0 272 0 167.6 0 75.1 69.1 30.9 156.8l89.2 70.2C141.5 155.4 201.4 107.7 272 107.7z"
      />
    </svg>
  )
}

export function RegisterClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextUrl = searchParams.get("next") || "/"
  const { user, loading } = useAuth()
  const { toast } = useToast()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [oauthSubmitting, setOauthSubmitting] = useState<null | "google" | "apple">(null)

  useEffect(() => {
    if (!loading && user) {
      router.replace(nextUrl)
    }
  }, [loading, user, router, nextUrl])

  const onGoogle = async () => {
    setOauthSubmitting("google")
    try {
      const provider = new GoogleAuthProvider()
      await signInWithPopup(firebaseAuth, provider)
      toast({ title: "Account created" })
      router.replace(nextUrl)
    } catch {
      toast({ title: "Google sign-up failed", description: "Please try again." })
      setOauthSubmitting(null)
    }
  }

  const onApple = async () => {
    setOauthSubmitting("apple")
    try {
      const provider = new OAuthProvider("apple.com")
      provider.addScope("email")
      provider.addScope("name")
      await signInWithPopup(firebaseAuth, provider)
      toast({ title: "Account created" })
      router.replace(nextUrl)
    } catch {
      toast({ title: "Apple sign-up failed", description: "Please try again." })
      setOauthSubmitting(null)
    }
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const cred = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password)
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() })
      }
      toast({ title: "Account created" })
      router.replace(nextUrl)
    } catch {
      toast({ title: "Registration failed", description: "Please try a different email/password." })
      setSubmitting(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-md mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Create account</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Creating..." : "Create account"}
              </Button>

              <p className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link className="text-primary hover:underline" href={`/login?next=${encodeURIComponent(nextUrl)}`}>
                  Sign in
                </Link>
              </p>

              <div className="pt-2">
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-border" />
                  <div className="text-xs text-muted-foreground">or</div>
                  <div className="h-px flex-1 bg-border" />
                </div>

                <div className="grid gap-2 mt-3">
                  <Button type="button" variant="outline" onClick={onGoogle} disabled={!!oauthSubmitting || submitting}>
                    <GoogleLogo className="h-4 w-4 mr-2" />
                    {oauthSubmitting === "google" ? "Connecting..." : "Continue with Google"}
                  </Button>
                  <Button type="button" variant="outline" onClick={onApple} disabled={!!oauthSubmitting || submitting}>
                    <Apple className="h-4 w-4 mr-2" />
                    {oauthSubmitting === "apple" ? "Connecting..." : "Continue with Apple"}
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
