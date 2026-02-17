"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { collection, getDocs } from "firebase/firestore"
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { firestore } from "@/lib/firebase"

export default function AdminDashboardPage() {
  const { user, loading, isAdmin } = useAuth()
  const [stats, setStats] = useState({
    orders: 0,
    products: 0,
    customers: 0,
    revenue: 0,
  })
  const [loadingStats, setLoadingStats] = useState(false)

  const state = useMemo(() => {
    if (loading) return "loading"
    if (!user) return "signed_out"
    if (!isAdmin) return "forbidden"
    return "ok"
  }, [loading, user, isAdmin])


  useEffect(() => {
    if (state !== "ok") return

    let active = true
    setLoadingStats(true)

    ;(async () => {
      try {
        const [ordersSnap, productsSnap, customersSnap] = await Promise.all([
          getDocs(collection(firestore, "orders")),
          getDocs(collection(firestore, "products")),
          getDocs(collection(firestore, "clients")),
        ])

        const orders = ordersSnap.docs.map((d) => d.data() as any)
        const revenue = orders.reduce((sum, o) => sum + (Number(o?.summary?.total) || 0), 0)

        if (active) {
          setStats({
            orders: ordersSnap.size,
            products: productsSnap.size,
            customers: customersSnap.size,
            revenue,
          })
        }
      } catch {
        if (active) {
          setStats({ orders: 0, products: 0, customers: 0, revenue: 0 })
        }
      } finally {
        if (active) setLoadingStats(false)
      }
    })()

    return () => {
      active = false
    }
  }, [state])

  const barData = useMemo(
    () => [
      { name: "Products", value: stats.products },
      { name: "Orders", value: stats.orders },
      { name: "Customers", value: stats.customers },
    ],
    [stats],
  )

  const pieData = useMemo(
    () => [
      { name: "Revenue", value: Math.max(stats.revenue, 1) },
      { name: "Other", value: 1 },
    ],
    [stats.revenue],
  )

  const pieColors = ["hsl(var(--chart-1))", "hsl(var(--muted))"]

  return (
    <div className="space-y-6">
      {state === "loading" ? <div className="text-muted-foreground">Loading...</div> : null}

      {state === "signed_out" ? (
        <Card>
          <CardHeader>
            <CardTitle>Sign in required</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">You must sign in with an admin account to access the dashboard.</p>
            <Button asChild>
              <Link href="/login?next=/admin">Go to login</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {state === "forbidden" ? (
        <Card>
          <CardHeader>
            <CardTitle>Access denied</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Your account is not listed in the Firestore <code>admins</code> / <code>adminEmails</code> allowlist.
            </p>
          </CardContent>
        </Card>
      ) : null}

      {state === "ok" ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Orders</CardTitle>
              </CardHeader>
              <CardContent className="text-3xl font-bold">{loadingStats ? "—" : stats.orders}</CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Products</CardTitle>
              </CardHeader>
              <CardContent className="text-3xl font-bold">{loadingStats ? "—" : stats.products}</CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Customers</CardTitle>
              </CardHeader>
              <CardContent className="text-3xl font-bold">{loadingStats ? "—" : stats.customers}</CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Revenue</CardTitle>
              </CardHeader>
              <CardContent className="text-3xl font-bold">{loadingStats ? "—" : `$${stats.revenue.toFixed(2)}`}</CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Overview</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 10, right: 10, bottom: 0, left: -10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="value" fill="hsl(var(--chart-1))" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Revenue share</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={3}>
                      {pieData.map((_, idx) => (
                        <Cell key={idx} fill={pieColors[idx] || pieColors[0]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Products</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-muted-foreground">Manage your catalog.</div>
                <Button asChild className="w-full">
                  <Link href="/admin/products">Open Products</Link>
                </Button>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Orders</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-muted-foreground">View and update orders.</div>
                <Button asChild className="w-full">
                  <Link href="/admin/orders">Open Orders</Link>
                </Button>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Customers</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-muted-foreground">Customer list and follow-ups.</div>
                <Button asChild variant="outline" className="w-full bg-transparent">
                  <Link href="/admin/customers">Open Customers</Link>
                </Button>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-muted-foreground">Store settings & admin tools.</div>
                <Button asChild variant="outline" className="w-full bg-transparent">
                  <Link href="/admin/settings">Open Settings</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  )
}
