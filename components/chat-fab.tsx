"use client"

import Link from "next/link"
import { MessageSquare } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

export function ChatFab() {
  const { user, loading, isAdmin } = useAuth()

  if (loading) return null
  if (!user) return null
  if (isAdmin) return null

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <Link
        href="/chat"
        className="group flex items-center gap-2 rounded-full bg-primary text-primary-foreground shadow-lg px-4 py-3 border border-primary/20 hover:opacity-95 transition"
        aria-label="Chat with Admin"
      >
        <MessageSquare className="h-5 w-5" />
        <span className="hidden sm:inline text-sm font-semibold">Chat</span>
      </Link>

      <div className="mt-2 hidden sm:block text-[11px] text-muted-foreground text-right">
        Support • Realtime
      </div>
    </div>
  )
}
