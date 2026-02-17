"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth-context"
import { useToast } from "@/hooks/use-toast"
import { doc, serverTimestamp, setDoc } from "firebase/firestore"
import { firestore } from "@/lib/firebase"

export default function AdminPromotionsPage() {
  const { user, loading, isAdmin } = useAuth()
  const { toast } = useToast()

  const state = useMemo(() => {
    if (loading) return "loading"
    if (!user) return "signed_out"
    if (!isAdmin) return "forbidden"
    return "ok"
  }, [loading, user, isAdmin])

  const [bannerText, setBannerText] = useState(
    "15% off your first order over $50 (limited-time offer). Free delivery in Bulawayo (including townships) on orders over $100 + 3% off.",
  )

  const onSave = async () => {
    if (state !== "ok") return
    try {
      await setDoc(
        doc(firestore, "settings", "promotions"),
        {
          bannerText: bannerText.trim(),
          updatedAt: new Date().toISOString(),
          updatedAtServer: serverTimestamp(),
          updatedByUid: user!.uid,
        },
        { merge: true },
      )
      toast({ title: "Saved", description: "Promotions settings updated." })
    } catch {
      toast({ title: "Failed", description: "Could not save promotions." })
    }
  }

  if (state === "loading") return <div className="text-muted-foreground">Loading...</div>

  if (state === "signed_out") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Sign in required</CardTitle>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/login?next=/admin/promotions">Go to login</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (state === "forbidden") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Access denied</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">You are not in the admins list.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Promotions</h1>
          <p className="text-muted-foreground mt-1">Control promo messaging shown to customers.</p>
        </div>
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin">Back</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Promo banner text</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="banner">Text</Label>
            <Textarea id="banner" value={bannerText} onChange={(e) => setBannerText(e.target.value)} />
          </div>
          <Button onClick={onSave}>Save</Button>
          <div className="text-xs text-muted-foreground">
            Note: on the free Firebase plan, automated expiry windows / abandoned-cart emails need an external backend.
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
