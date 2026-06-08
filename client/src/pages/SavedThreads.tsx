import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { getSavedThreads, type Thread } from "../api.ts"
import { ThreadCard } from "../components/ThreadCard.tsx"
import { Button } from "../components/ui/button.tsx"
import { Bookmark, Loader2, ExternalLink } from "lucide-react"

export function SavedThreadsPage() {
  const [threads, setThreads] = useState<Thread[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getSavedThreads()
      .then(setThreads)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-57px)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Saved Threads</h1>
        <div className="mt-2 h-1 w-12 rounded-full bg-gradient-to-r from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))]" />
        <p className="text-sm text-muted-foreground mt-2">
          Threads you've bookmarked for later
        </p>
      </div>

      {threads.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[hsl(var(--primary)/0.1)] to-[hsl(var(--secondary)/0.1)] mb-5 ring-1 ring-primary/10">
            <Bookmark className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold mb-1">No saved threads</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            Bookmark threads you find interesting and they'll show up here.
          </p>
          <Link to="/" className="mt-4">
            <Button size="sm" className="rounded-xl">
              <ExternalLink className="h-4 w-4" />
              Browse threads
            </Button>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {threads.map((t, i) => (
            <div key={t.uuid} className="animate-fade-in-up" style={{ animationDelay: `${i * 50}ms` }}>
              <ThreadCard
                uuid={t.uuid}
                title={t.title}
                content={t.content}
                username={t.username ?? ""}
                user_uuid={t.user_uuid ?? ""}
                community_name={t.community_name ?? ""}
                community_uuid={t.community_uuid ?? ""}
                created_at={t.created_at}
                image={t.image}
                status={t.status}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
