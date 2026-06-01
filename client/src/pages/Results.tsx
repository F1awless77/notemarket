import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { searchCommunities, type Community } from "../api.ts"
import { CommunityCard } from "../components/CommunityCard.tsx"

export function Results() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get("q") ?? ""
  const [communities, setCommunities] = useState<Community[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!query.trim()) {
      setCommunities([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    searchCommunities(query)
      .then(setCommunities)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [query])

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold">
        Results for "{query}"
      </h1>
      <p className="mb-6 text-sm text-muted-foreground">
        {loading ? "Searching..." : `${communities.length} communities found`}
      </p>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      <div className="flex flex-col gap-4">
        {communities.map((c) => (
          <CommunityCard
            key={c.uuid}
            uuid={c.uuid}
            name={c.name}
            description={c.description}
            picture={c.picture}
          />
        ))}
      </div>
    </div>
  )
}
