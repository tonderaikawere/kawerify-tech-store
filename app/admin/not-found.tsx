import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function AdminNotFound() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Page not found</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-muted-foreground">This admin page does not exist.</div>
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin">Back to dashboard</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
