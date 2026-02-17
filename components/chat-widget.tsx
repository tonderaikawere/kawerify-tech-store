"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { MessageSquare, X, ExternalLink } from "lucide-react"
import { onValue, push, ref, serverTimestamp, set, update } from "firebase/database"

import { realtimeDb } from "@/lib/firebase"
import { useAuth } from "@/lib/auth-context"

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

export function ChatWidget() {
  const { user, loading, isAdmin } = useAuth()

  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Array<{ id: string; data: ChatMessage }>>([])
  const [text, setText] = useState("")
  const [sending, setSending] = useState(false)

  const endRef = useRef<HTMLDivElement | null>(null)

  const state = useMemo(() => {
    if (loading) return "loading"
    if (!user) return "signed_out"
    if (isAdmin) return "admin"
    return "ok"
  }, [loading, user, isAdmin])

  useEffect(() => {
    try {
      const v = localStorage.getItem("chat.widget.open")
      if (v === "1") setOpen(true)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem("chat.widget.open", open ? "1" : "0")
    } catch {
      // ignore
    }
  }, [open])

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
    if (!open) return
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [open, messages.length])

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

  if (state === "loading") return null
  if (state === "signed_out") return null
  if (state === "admin") return null

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-[340px] sm:w-[380px] h-[520px] rounded-2xl shadow-2xl border border-border bg-card overflow-hidden flex flex-col">
          <div className="h-12 px-3 flex items-center justify-between border-b border-border bg-background">
            <div className="flex items-center gap-2 min-w-0">
              <MessageSquare className="h-4 w-4 text-primary" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-foreground truncate">Chat with Admin</div>
                <div className="text-[11px] text-muted-foreground truncate">Realtime support • History saved</div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Link
                href="/chat"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-muted"
                aria-label="Open full chat"
                title="Open full chat"
              >
                <ExternalLink className="h-4 w-4" />
              </Link>
              <button
                className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-muted"
                onClick={() => setOpen(false)}
                aria-label="Close"
                title="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-3 space-y-2 bg-background">
            {messages.length === 0 ? <div className="text-sm text-muted-foreground">No messages yet. Start a chat!</div> : null}

            {messages.map((m) => {
              const ms = toMillis(m.data.at)
              const mine = m.data.from === "customer"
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

          <div className="p-3 border-t border-border bg-card">
            <div className="flex gap-2">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message..."
                className="min-h-[40px] max-h-[90px] flex-1 resize-none rounded-md border border-input bg-background px-3 py-2 text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    send()
                  }
                }}
              />
              <button
                onClick={send}
                disabled={sending}
                className="h-10 px-4 rounded-md bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-60"
              >
                Send
              </button>
            </div>
            <div className="mt-2 text-[11px] text-muted-foreground">Delivery estimate for orders: 14–28 days</div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="group flex items-center gap-2 rounded-full bg-primary text-primary-foreground shadow-lg px-4 py-3 border border-primary/20 hover:opacity-95 transition"
          aria-label="Open chat"
          title="Chat with Admin"
        >
          <MessageSquare className="h-5 w-5" />
          <span className="hidden sm:inline text-sm font-semibold">Chat</span>
        </button>
      )}
    </div>
  )
}
