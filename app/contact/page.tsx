"use client"

import type React from "react"

import { useState } from "react"
import { push, ref as rtdbRef, serverTimestamp, set, update } from "firebase/database"
import { Mail, Phone, MapPin, Clock, Send, MessageSquare } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/lib/auth-context"
import { realtimeDb } from "@/lib/firebase"

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const { user, loading } = useAuth()

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      if (!user) {
        return
      }

      const body = `Subject: ${form.subject.trim()}\n\n${form.message.trim()}\n\nContact details:\nName: ${form.name.trim()}\nEmail: ${form.email.trim()}\nPhone: ${form.phone.trim() || ""}`

      const msgRef = push(rtdbRef(realtimeDb, `conversations/${user.uid}/messages`))
      await set(msgRef, {
        from: "customer",
        text: body,
        at: Date.now(),
        fromUid: user.uid,
      })

      await update(rtdbRef(realtimeDb, `conversations/${user.uid}/meta`), {
        customerUid: user.uid,
        customerEmail: user.email || form.email.trim() || null,
        customerName: user.displayName || form.name.trim() || null,
        lastMessage: body.slice(0, 200),
        updatedAt: Date.now(),
        updatedAtServer: serverTimestamp(),
        unreadForAdmin: true,
      })

      setSubmitted(true)
      setForm({ name: "", email: "", phone: "", subject: "", message: "" })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        <div className="bg-gradient-to-br from-primary/10 via-accent/5 to-background border-b border-border">
          <div className="container mx-auto px-4 py-16">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6 text-balance text-foreground">Get In Touch</h1>
              <p className="text-lg text-muted-foreground text-balance">
                Have a question or need assistance? We're here to help! Reach out to us anytime.
              </p>
            </div>
          </div>
        </div>

        <section className="container mx-auto px-4 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Contact Information */}
            <div className="lg:col-span-1 space-y-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/10 p-3 rounded-full shrink-0">
                      <Mail className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold mb-2 text-foreground">Email Us</h3>
                      <div className="space-y-1">
                        <a
                          href="mailto:contact@kawerifytech.com"
                          className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                        >
                          contact@kawerifytech.com
                        </a>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/10 p-3 rounded-full shrink-0">
                      <Phone className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold mb-2 text-foreground">Call Us</h3>
                      <a
                        href="tel:+263716264988"
                        className="text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        +263 71 626 4988
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/10 p-3 rounded-full shrink-0">
                      <MapPin className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold mb-2 text-foreground">Visit Us</h3>
                      <p className="text-sm text-muted-foreground">Grampsway, Bulawayo, Zimbabwe</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/10 p-3 rounded-full shrink-0">
                      <Clock className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold mb-2 text-foreground">Business Hours</h3>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <p>Monday - Friday: 8:00 AM - 6:00 PM</p>
                        <p>Saturday: 9:00 AM - 4:00 PM</p>
                        <p>Sunday: Closed</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-6">
                    <MessageSquare className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-bold text-foreground">Send Us a Message</h2>
                  </div>

                  {submitted ? (
                    <div className="text-center py-12">
                      <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                        <Send className="h-8 w-8 text-green-600" />
                      </div>
                      <h3 className="text-xl font-bold mb-2 text-foreground">Message Sent!</h3>
                      <p className="text-muted-foreground mb-6">
                        Thank you for contacting us. We'll get back to you within 24 hours.
                      </p>
                      <Button onClick={() => setSubmitted(false)}>Send Another Message</Button>
                    </div>
                  ) : (
                    !user ? (
                      <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
                        {loading ? "Loading..." : "Please sign in to send a message to admin (messages and chat are unified)."}
                        <div className="mt-3">
                          <Button asChild>
                            <Link href="/login?next=/contact">Go to login</Link>
                          </Button>
                        </div>
                      </div>
                    ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">
                            Name <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="name"
                            required
                            placeholder="Your full name"
                            value={form.name}
                            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">
                            Email <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="email"
                            type="email"
                            required
                            placeholder="your.email@example.com"
                            value={form.email}
                            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="+263 71 626 4988"
                          value={form.phone}
                          onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="subject">
                          Subject <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="subject"
                          required
                          placeholder="How can we help you?"
                          value={form.subject}
                          onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="message">
                          Message <span className="text-destructive">*</span>
                        </Label>
                        <Textarea
                          id="message"
                          required
                          placeholder="Tell us more about your inquiry..."
                          rows={6}
                          className="resize-none"
                          value={form.message}
                          onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                        />
                      </div>

                      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? (
                          "Sending..."
                        ) : (
                          <>
                            Send Message <Send className="ml-2 h-5 w-5" />
                          </>
                        )}
                      </Button>

                      <p className="text-xs text-center text-muted-foreground">
                        We typically respond within 24 hours during business days
                      </p>
                    </form>
                    )
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="bg-primary/5 py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold mb-6 text-center text-foreground">Frequently Asked Questions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-bold mb-2 text-foreground">What are your shipping times?</h3>
                    <p className="text-sm text-muted-foreground">
                      Orders typically arrive within 3-7 business days. International orders may take 7-14 days.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-bold mb-2 text-foreground">Do you offer international shipping?</h3>
                    <p className="text-sm text-muted-foreground">
                      Yes! We ship to most countries worldwide. Shipping costs are calculated at checkout.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-bold mb-2 text-foreground">What is your return policy?</h3>
                    <p className="text-sm text-muted-foreground">
                      We offer a 30-day return policy for most items. Products must be unused and in original packaging.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-bold mb-2 text-foreground">How can I track my order?</h3>
                    <p className="text-sm text-muted-foreground">
                      You'll receive a tracking number via email once your order ships. Use it to track your package.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
