"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { usePathname } from "next/navigation"
import { BarChart3, Box, LayoutDashboard, LogOut, Menu, MessageSquare, PanelLeftClose, PanelLeftOpen, Settings, ShoppingBag, Tag, Users, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { useAuth } from "@/lib/auth-context"
import { firebaseAuth } from "@/lib/firebase"
import { signOut } from "firebase/auth"

const navItems = [
  { href: "/admin", label: "Analytics", icon: BarChart3 },
  { href: "/admin/products", label: "Products", icon: Box },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/chat", label: "Chat", icon: MessageSquare },
  { href: "/admin/promotions", label: "Promotions", icon: Tag },
  { href: "/admin/settings", label: "Settings", icon: Settings },
]

function normalizePath(p?: string | null) {
  if (!p) return ""
  if (p === "/") return "/"
  return p.endsWith("/") ? p.slice(0, -1) : p
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { user, loading, isAdmin } = useAuth()

  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    try {
      const v = localStorage.getItem("admin.sidebar.collapsed")
      if (v === "1") setCollapsed(true)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem("admin.sidebar.collapsed", collapsed ? "1" : "0")
    } catch {
      // ignore
    }
  }, [collapsed])

  const current = normalizePath(pathname)

  const pageTitle = useMemo(() => {
    const match = navItems.find((i) => normalizePath(i.href) === current)
    if (match) return match.label
    if (current.startsWith("/admin/products")) return "Products"
    if (current.startsWith("/admin/orders")) return "Orders"
    return "Admin"
  }, [current])

  const logout = async () => {
    try {
      await signOut(firebaseAuth)
    } catch {
      // ignore
    }
  }

  const sidebarWidth = collapsed ? "w-[76px]" : "w-64"
  const sidebarPad = collapsed ? "md:pl-[76px]" : "md:pl-64"

  return (
    <div className="min-h-screen bg-background text-foreground md:h-screen md:overflow-hidden">
      <div className="md:hidden">
        <div
          className={`fixed inset-0 z-40 bg-background/80 backdrop-blur-sm transition-opacity ${
            mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          onClick={() => setMobileOpen(false)}
        />
        <aside
          className={`fixed left-0 top-0 z-50 h-full w-72 border-r border-border bg-card transition-transform ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="h-16 flex items-center justify-between px-4 border-b border-border">
            <div className="flex items-center gap-2">
              <LayoutDashboard className="h-5 w-5 text-primary" />
              <span className="font-semibold">Business</span>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)} aria-label="Close sidebar">
              <X className="h-5 w-5" />
            </Button>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const active = normalizePath(item.href) === current || (item.href !== "/admin" && current.startsWith(item.href))
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                    active ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="p-3 border-t border-border">
            <Button variant="ghost" className="w-full justify-start gap-2" onClick={logout}>
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </aside>
      </div>

      <aside className={`hidden md:flex fixed left-0 top-0 z-30 h-screen flex-col border-r border-border bg-card ${sidebarWidth}`}>
        <div className={`h-16 flex items-center border-b border-border ${collapsed ? "px-3" : "px-6"}`}>
          <div className={`flex items-center gap-2 min-w-0 ${collapsed ? "justify-center w-full" : ""}`}>
            <LayoutDashboard className="h-5 w-5 text-primary shrink-0" />
            {collapsed ? null : <span className="font-semibold truncate">Business</span>}
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const active = normalizePath(item.href) === current || (item.href !== "/admin" && current.startsWith(item.href))
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                title={collapsed ? item.label : undefined}
                className={`flex items-center rounded-lg px-3 py-2 text-sm transition-colors ${
                  collapsed ? "gap-0 justify-center" : "gap-3"
                } ${active ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {collapsed ? null : item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <Button
            variant="ghost"
            className={`w-full gap-2 ${collapsed ? "justify-center" : "justify-start"}`}
            onClick={logout}
            title={collapsed ? "Sign Out" : undefined}
          >
            <LogOut className="h-4 w-4" />
            {collapsed ? null : "Sign Out"}
          </Button>
        </div>
      </aside>

      <div className={`min-w-0 ${sidebarPad}`}>
        <header className="sticky top-0 z-20 h-16 border-b border-border bg-card">
          <div className="h-full px-4 md:px-8 flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                className="hidden md:inline-flex"
                onClick={() => setCollapsed((v) => !v)}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
              </Button>

              <div className="min-w-0">
                <div className="text-sm text-muted-foreground">Admin Panel</div>
                <div className="text-lg font-semibold truncate">{pageTitle}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <div className="hidden sm:block text-right">
                <div className="text-sm font-medium text-foreground">{user?.displayName || user?.email || ""}</div>
                <div className="text-xs text-muted-foreground">
                  {loading ? "Loading..." : isAdmin ? "Administrator" : user ? "Signed in" : "Signed out"}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="px-4 md:px-8 py-8 md:h-[calc(100vh-4rem)] md:overflow-y-scroll">{children}</main>
      </div>
    </div>
  )
}
