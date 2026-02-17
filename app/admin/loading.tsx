import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function AdminLoading() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Loading...</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-4 w-full rounded bg-muted animate-pulse" />
        <div className="mt-2 h-4 w-5/6 rounded bg-muted animate-pulse" />
        <div className="mt-2 h-4 w-2/3 rounded bg-muted animate-pulse" />
      </CardContent>
    </Card>
  )
}
