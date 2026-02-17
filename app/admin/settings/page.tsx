"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/lib/auth-context"
import type { StorePublicSettings } from "@/lib/settings-firestore"
import { getStoreSettings, upsertStoreSettings } from "@/lib/settings-firestore"
import { useToast } from "@/hooks/use-toast"

export default function AdminSettingsPage() {
  const { user, loading, isAdmin } = useAuth()
  const { toast } = useToast()

  const [settings, setSettings] = useState<StorePublicSettings | null>(null)
  const [loadingSettings, setLoadingSettings] = useState(false)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    siteUrl: "",
    supportEmail: "",
    supportPhone: "",
    supportWhatsApp: "",
    addressLine: "",
    aboutText: "",
    facebook: "",
    twitter: "",
    instagram: "",
    linkedin: "",
    bank: "",
    ecocash: "",
    mukuru: "",
    innbucks: "",
  })

  const state = useMemo(() => {
    if (loading) return "loading"
    if (!user) return "signed_out"
    if (!isAdmin) return "forbidden"
    return "ok"
  }, [loading, user, isAdmin])

  if (state === "loading") return <div className="text-muted-foreground">Loading...</div>

  if (state === "signed_out") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Sign in required</CardTitle>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/login?next=/admin/settings">Go to login</Link>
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

  useEffect(() => {
    if (state !== "ok") return
    let active = true
    setLoadingSettings(true)

    ;(async () => {
      try {
        const s = await getStoreSettings()
        if (!active) return
        setSettings(s)
        setForm({
          siteUrl: s.siteUrl || "",
          supportEmail: s.supportEmail || "",
          supportPhone: s.supportPhone || "",
          supportWhatsApp: s.supportWhatsApp || "",
          addressLine: s.addressLine || "",
          aboutText: s.aboutText || "",
          facebook: s.social?.facebook || "",
          twitter: s.social?.twitter || "",
          instagram: s.social?.instagram || "",
          linkedin: s.social?.linkedin || "",
          bank: s.paymentDetails?.bank || "",
          ecocash: s.paymentDetails?.ecocash || "",
          mukuru: s.paymentDetails?.mukuru || "",
          innbucks: s.paymentDetails?.innbucks || "",
        })
      } catch {
        if (active) {
          setSettings(null)
        }
      } finally {
        if (active) setLoadingSettings(false)
      }
    })()

    return () => {
      active = false
    }
  }, [state])

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (state !== "ok") return
    setSaving(true)
    try {
      await upsertStoreSettings({
        siteUrl: form.siteUrl.trim(),
        supportEmail: form.supportEmail.trim(),
        supportPhone: form.supportPhone.trim(),
        supportWhatsApp: form.supportWhatsApp.trim(),
        addressLine: form.addressLine.trim(),
        aboutText: form.aboutText.trim(),
        social: {
          facebook: form.facebook.trim(),
          twitter: form.twitter.trim(),
          instagram: form.instagram.trim(),
          linkedin: form.linkedin.trim(),
        },
        paymentDetails: {
          bank: form.bank,
          ecocash: form.ecocash,
          mukuru: form.mukuru,
          innbucks: form.innbucks,
        },
      })
      toast({ title: "Saved", description: "Settings updated." })
    } catch {
      toast({ title: "Failed", description: "Could not save settings." })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-1">Edit store footer, support, and payment details.</p>
        </div>
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin">Back</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Store Settings</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingSettings ? (
            <div className="text-sm text-muted-foreground">Loading settings...</div>
          ) : (
            <form onSubmit={onSave} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="siteUrl">Site URL</Label>
                  <Input id="siteUrl" value={form.siteUrl} onChange={(e) => setForm((p) => ({ ...p, siteUrl: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="addressLine">Address</Label>
                  <Input id="addressLine" value={form.addressLine} onChange={(e) => setForm((p) => ({ ...p, addressLine: e.target.value }))} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="aboutText">Footer About text</Label>
                <Textarea id="aboutText" value={form.aboutText} onChange={(e) => setForm((p) => ({ ...p, aboutText: e.target.value }))} />
              </div>

              <div className="rounded-lg border border-border p-4 space-y-4">
                <div className="font-semibold text-foreground">Support</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="supportEmail">Support Email</Label>
                    <Input id="supportEmail" value={form.supportEmail} onChange={(e) => setForm((p) => ({ ...p, supportEmail: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supportPhone">Support Phone</Label>
                    <Input id="supportPhone" value={form.supportPhone} onChange={(e) => setForm((p) => ({ ...p, supportPhone: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supportWhatsApp">WhatsApp</Label>
                    <Input id="supportWhatsApp" value={form.supportWhatsApp} onChange={(e) => setForm((p) => ({ ...p, supportWhatsApp: e.target.value }))} />
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-border p-4 space-y-4">
                <div className="font-semibold text-foreground">Social links</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="facebook">Facebook</Label>
                    <Input id="facebook" value={form.facebook} onChange={(e) => setForm((p) => ({ ...p, facebook: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="twitter">Twitter</Label>
                    <Input id="twitter" value={form.twitter} onChange={(e) => setForm((p) => ({ ...p, twitter: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="instagram">Instagram</Label>
                    <Input id="instagram" value={form.instagram} onChange={(e) => setForm((p) => ({ ...p, instagram: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedin">LinkedIn</Label>
                    <Input id="linkedin" value={form.linkedin} onChange={(e) => setForm((p) => ({ ...p, linkedin: e.target.value }))} />
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-border p-4 space-y-4">
                <div className="font-semibold text-foreground">Payment details</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="bank">Bank</Label>
                    <Textarea id="bank" value={form.bank} onChange={(e) => setForm((p) => ({ ...p, bank: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ecocash">EcoCash</Label>
                    <Textarea id="ecocash" value={form.ecocash} onChange={(e) => setForm((p) => ({ ...p, ecocash: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mukuru">Mukuru</Label>
                    <Textarea id="mukuru" value={form.mukuru} onChange={(e) => setForm((p) => ({ ...p, mukuru: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="innbucks">Innbucks</Label>
                    <Textarea id="innbucks" value={form.innbucks} onChange={(e) => setForm((p) => ({ ...p, innbucks: e.target.value }))} />
                  </div>
                </div>
              </div>

              <Button type="submit" disabled={saving || state !== "ok"}>
                {saving ? "Saving..." : "Save Settings"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
