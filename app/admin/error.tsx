"use client"

import Link from "next/link"
import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // noop
  }, [error])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Something went wrong</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-muted-foreground">Please try again. If the issue persists, contact support.</div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button onClick={reset}>Try again</Button>
          <Button asChild variant="outline" className="bg-transparent">
            <Link href="/admin">Back to dashboard</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
