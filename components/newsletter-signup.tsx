"use client"

import { useState } from "react"
import { Mail, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"

export function NewsletterSignup() {
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const submit = async () => {
    const trimmed = email.trim()
    if (!trimmed) {
      toast({ title: "Email required", description: "Please enter your email to subscribe." })
      return
    }

    setIsSubmitting(true)
    try {
      const key = "kt_subscriptions"
      const raw = window.localStorage.getItem(key)
      const parsed = raw ? (JSON.parse(raw) as unknown) : []
      const existing = Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : []
      const next = [trimmed, ...existing.filter((e) => e.toLowerCase() !== trimmed.toLowerCase())].slice(0, 200)
      window.localStorage.setItem(key, JSON.stringify(next))

      setEmail("")
      toast({ title: "Subscribed", description: "You’re subscribed for updates. (Saved on this device)" })
    } catch {
      toast({ title: "Subscription failed", description: "Please check your connection and try again." })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mt-6">
      <h4 className="font-semibold text-sm text-foreground mb-2">Get latest prices & updates</h4>
      <p className="text-sm text-muted-foreground mb-3">
        Subscribe to receive new arrivals, price drops, and exclusive deals.
      </p>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="pl-9"
            type="email"
            autoComplete="email"
            disabled={isSubmitting}
          />
        </div>
        <Button onClick={submit} disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Subscribe"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        By subscribing, you agree to receive emails from Kawerify Tech Store. You can unsubscribe anytime.
      </p>
    </div>
  )
}
