"use client"

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import { onValue, push, ref, serverTimestamp, set, update } from "firebase/database"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { realtimeDb } from "@/lib/firebase"

type ConversationMeta = {
  customerUid: string
  customerEmail?: string | null
  customerName?: string | null
  lastMessage?: string | null
  updatedAt?: number | string
  unreadForAdmin?: boolean
}

type ChatMessage = {
  from: "customer" | "admin"
  text: string
  at: number | string
  fromUid?: string | null
}

export default function AdminChatPage() {
  const { user, loading, isAdmin } = useAuth()

  const [conversations, setConversations] = useState<Array<{ uid: string; meta: ConversationMeta }>>([])
  const [activeUid, setActiveUid] = useState<string | null>(null)

  const [messages, setMessages] = useState<Array<{ id: string; data: ChatMessage }>>([])
  const [text, setText] = useState("")
  const [sending, setSending] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [tokenHasAdminClaim, setTokenHasAdminClaim] = useState<boolean | null>(null)

  const endRef = useRef<HTMLDivElement | null>(null)

  const state = useMemo(() => {
    if (loading) return "loading"
    if (!user) return "signed_out"
    if (!isAdmin) return "forbidden"
    return "ok"
  }, [loading, user, isAdmin])

  useEffect(() => {
    let cancelled = false
    if (!user) {
      setTokenHasAdminClaim(null)
      return
    }
    user
      .getIdTokenResult()
      .then((r) => {
        if (cancelled) return
        setTokenHasAdminClaim(r.claims?.admin === true)
      })
      .catch(() => {
        if (cancelled) return
        setTokenHasAdminClaim(null)
      })

    return () => {
      cancelled = true
    }
  }, [user?.uid])

  useEffect(() => {
    if (state !== "ok") return

    const convRef = ref(realtimeDb, "conversations")
    const unsub = onValue(
      convRef,
      (snap) => {
      const val = snap.val() || {}
      const list = Object.entries(val).map(([uid, data]) => ({
        uid,
        meta: ((data as any)?.meta || {}) as ConversationMeta,
      }))

      list.sort((a, b) => Number(b.meta.updatedAt || 0) - Number(a.meta.updatedAt || 0))
      setConversations(list)
      setLoadError(null)

      if (!activeUid && list.length > 0) setActiveUid(list[0].uid)
      },
      (err) => {
        setLoadError(String((err as any)?.message || err))
      },
    )

    return () => {
      unsub()
    }
  }, [state, activeUid])

  useEffect(() => {
    if (state !== "ok") return
    if (!activeUid) {
      setMessages([])
      return
    }

    const msgsRef = ref(realtimeDb, `conversations/${activeUid}/messages`)
    const unsub = onValue(
      msgsRef,
      (snap) => {
      const val = snap.val() || {}
      const list = Object.entries(val).map(([id, data]) => ({ id, data: data as ChatMessage }))
      list.sort((a, b) => Number(a.data.at) - Number(b.data.at))
      setMessages(list)
      setLoadError(null)

      // mark read
      update(ref(realtimeDb, `conversations/${activeUid}/meta`), {
        unreadForAdmin: false,
        updatedAtServer: serverTimestamp(),
      }).catch(() => {})
      },
      (err) => {
        setLoadError(String((err as any)?.message || err))
      },
    )

    return () => {
      unsub()
    }
  }, [state, activeUid])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages.length])

  const send = async () => {
    if (state !== "ok") return
    if (!activeUid) return

    const t = text.trim()
    if (!t) return

    setSending(true)
    try {
      const msgRef = push(ref(realtimeDb, `conversations/${activeUid}/messages`))
      await set(msgRef, {
        from: "admin",
        text: t,
        at: Date.now(),
        fromUid: user!.uid,
      })

      await update(ref(realtimeDb, `conversations/${activeUid}/meta`), {
        customerUid: activeUid,
        lastMessage: t.slice(0, 200),
        updatedAt: Date.now(),
        updatedAtServer: serverTimestamp(),
        unreadForAdmin: false,
      })

      setText("")
    } finally {
      setSending(false)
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
            <Link href="/login?next=/admin/chat">Go to login</Link>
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
          <div className="text-muted-foreground">You are not in the admins list.</div>
        </CardContent>
      </Card>
    )
  }

  const activeConversation = useMemo(() => {
    if (!activeUid) return null
    return conversations.find((c) => c.uid === activeUid) || null
  }, [activeUid, conversations])

  return (
    <div className="h-[100dvh] min-h-0 overflow-hidden flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Admin Chat</h1>
          <p className="text-muted-foreground mt-1">Realtime Database inbox.</p>
          {tokenHasAdminClaim === false ? (
            <p className="text-sm mt-2 text-destructive">Token claim missing: admin=true (RTDB will deny access until you re-login after setting claims).</p>
          ) : null}
        </div>
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin">Back</Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 min-h-0">
        <Card className="lg:col-span-1 flex flex-col min-h-0">
          <CardHeader>
            <CardTitle>Conversations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 flex-1 min-h-0 overflow-auto">
            {loadError ? (
              <div className="rounded-md border border-border bg-muted/30 p-3 text-sm text-muted-foreground">
                <div className="font-semibold text-foreground">Could not load chats</div>
                <div className="mt-1">{loadError}</div>
                <div className="mt-3">
                  This usually means your admin account does not have the <code>admin=true</code> custom claim yet.
                  Run <code>npm run claims:admins</code>, deploy RTDB rules (<code>npm run deploy:rtdb</code>), then sign out and sign back in.
                </div>
              </div>
            ) : null}
            {conversations.length === 0 ? <div className="text-sm text-muted-foreground">No conversations yet.</div> : null}

            {conversations.map((c) => (
              <button
                key={c.uid}
                onClick={() => setActiveUid(c.uid)}
                className={`w-full text-left rounded-lg border px-3 py-2 hover:bg-muted/40 transition-colors ${
                  activeUid === c.uid ? "border-primary/60 bg-primary/5 ring-1 ring-primary/20" : "border-border bg-background"
                }`}
              >
                <div className="text-sm font-semibold text-foreground truncate">{c.meta.customerName || c.meta.customerEmail || c.uid}</div>
                <div className="text-xs text-muted-foreground truncate">{c.meta.lastMessage || ""}</div>
                {c.meta.unreadForAdmin ? <div className="mt-1 text-[10px] text-primary">Unread</div> : null}
              </button>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 flex flex-col min-h-0">
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span>Thread</span>
              {activeConversation ? (
                <span className="text-xs text-muted-foreground font-normal truncate">
                  {activeConversation.meta.customerName || activeConversation.meta.customerEmail || activeConversation.uid}
                </span>
              ) : null}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 flex-1 min-h-0 overflow-hidden">
            {!activeUid ? (
              <div className="text-sm text-muted-foreground">Select a conversation.</div>
            ) : (
              <>
                <div className="flex-1 min-h-0 overflow-auto rounded-md border border-border p-3 space-y-2 bg-background">
                  {messages.length === 0 ? <div className="text-sm text-muted-foreground">No messages.</div> : null}

                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`max-w-[80%] rounded-lg px-3 py-2 text-sm border border-border/60 ${
                        m.data.from === "admin" ? "ml-auto bg-primary text-primary-foreground" : "mr-auto bg-muted text-foreground"
                      }`}
                    >
                      <div className="whitespace-pre-wrap break-words">{m.data.text}</div>
                      <div className={`mt-1 text-[10px] opacity-80 ${m.data.from === "admin" ? "text-primary-foreground" : "text-muted-foreground"}`}>
                        {m.data.from}
                      </div>
                    </div>
                  ))}
                  <div ref={endRef} />
                </div>

                <div className="flex gap-2">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type a reply..."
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
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
