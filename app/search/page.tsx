import { Suspense } from "react"
import { SearchClient } from "@/app/search/search-client"

export const metadata = {
  title: "Search Results - Kawerify Tech Store",
  description: "Search our product catalog",
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchClient />
    </Suspense>
  )
}
