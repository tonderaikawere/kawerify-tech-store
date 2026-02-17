"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { onValue, push, ref, serverTimestamp, set, update } from "firebase/database"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { realtimeDb } from "@/lib/firebase"

type ChatMessage = {
  from: "customer" | "admin"
  text: string
  at: number | string
  fromUid?: string | null
}

function toMillis(at: ChatMessage["at"]) {
  if (typeof at === "number") return at
  const n = Number(at)
  if (!Number.isNaN(n)) return n
  const d = new Date(String(at))
  const ms = d.getTime()
  return Number.isNaN(ms) ? Date.now() : ms
}

function formatDateTime(ms: number) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ms))
  } catch {
    return new Date(ms).toLocaleString()
  }
}

export default function ChatPage() {
  const { user, loading } = useAuth()
  const [messages, setMessages] = useState<Array<{ id: string; data: ChatMessage }>>([])
  const [text, setText] = useState("")
  const [sending, setSending] = useState(false)

  const endRef = useRef<HTMLDivElement | null>(null)

  const state = useMemo(() => {
    if (loading) return "loading"
    if (!user) return "signed_out"
    return "ok"
  }, [loading, user])

  useEffect(() => {
    if (state !== "ok") return

    const msgsRef = ref(realtimeDb, `conversations/${user!.uid}/messages`)
    return onValue(msgsRef, (snap) => {
      const val = snap.val() || {}
      const list = Object.entries(val).map(([id, data]) => ({ id, data: data as ChatMessage }))
      list.sort((a, b) => toMillis(a.data.at) - toMillis(b.data.at))
      setMessages(list)
    })
  }, [state, user])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages.length])

  const send = async () => {
    if (state !== "ok") return
    const t = text.trim()
    if (!t) return

    setSending(true)
    try {
      const msgRef = push(ref(realtimeDb, `conversations/${user!.uid}/messages`))
      await set(msgRef, {
        from: "customer",
        text: t,
        at: Date.now(),
        fromUid: user!.uid,
      })

      await update(ref(realtimeDb, `conversations/${user!.uid}/meta`), {
        customerUid: user!.uid,
        customerEmail: user!.email || null,
        customerName: user!.displayName || null,
        lastMessage: t.slice(0, 200),
        updatedAt: Date.now(),
        updatedAtServer: serverTimestamp(),
        unreadForAdmin: true,
      })

      setText("")
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="h-[100dvh] min-h-0 overflow-hidden flex flex-col">
      <Header />

      <main className="flex-1 min-h-0">
        <div className="container mx-auto px-4 py-10 h-full min-h-0 flex flex-col gap-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Chat with Admin</h1>
              <p className="text-muted-foreground mt-2">Real-time support chat.</p>
            </div>
            <Button asChild variant="outline" className="bg-transparent">
              <Link href="/account">Back</Link>
            </Button>
          </div>

          {state === "loading" ? <div className="text-muted-foreground">Loading...</div> : null}

          {state === "signed_out" ? (
            <Card>
              <CardHeader>
                <CardTitle>Sign in required</CardTitle>
              </CardHeader>
              <CardContent>
                <Button asChild>
                  <Link href="/login?next=/chat">Go to login</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="flex flex-col flex-1 min-h-0">
              <CardHeader>
                <CardTitle>Messages</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 flex-1 min-h-0 overflow-hidden">
                <div className="flex-1 min-h-0 overflow-auto rounded-md border border-border p-3 space-y-2 bg-background">
                  {messages.length === 0 ? (
                    <div className="text-sm text-muted-foreground">No messages yet. Say hi!</div>
                  ) : null}

                  {messages.map((m) => {
                    const mine = m.data.from === "customer"
                    const ms = toMillis(m.data.at)
                    return (
                      <div key={m.id} className={mine ? "flex justify-end" : "flex justify-start"}>
                        <div
                          className={`max-w-[82%] rounded-2xl px-3 py-2 text-sm border border-border/60 ${
                            mine ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                          }`}
                        >
                          <div className="whitespace-pre-wrap break-words">{m.data.text}</div>
                          <div className={`mt-1 text-[10px] opacity-80 ${mine ? "text-primary-foreground" : "text-muted-foreground"}`}>
                            {formatDateTime(ms)}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                  <div ref={endRef} />
                </div>

                <div className="flex gap-2">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type a message..."
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault()
                        send()
                      }
                    }}
                  />
                  <Button onClick={send} disabled={sending}>
                    Send
                  </Button>
                </div>

                <div className="text-xs text-muted-foreground">Delivery estimate for orders: 14–28 days</div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
