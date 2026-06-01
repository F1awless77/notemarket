import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { getThread, getRespondsByThread, type Thread, type Respond } from "../api.ts"
import { Button } from "../components/ui/button.tsx"
import { Card, CardContent } from "../components/ui/card.tsx"
import { MessageSquare } from "lucide-react"

export function ThreadPage() {
  const { uuid } = useParams<{ uuid: string }>()
  const [thread, setThread] = useState<Thread | null>(null)
  const [responds, setResponds] = useState<Respond[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!uuid) return

    Promise.allSettled([getThread(uuid), getRespondsByThread(uuid)])
      .then(([threadResult, respondResult]) => {
        if (threadResult.status === "fulfilled") {
          setThread(threadResult.value)
        }
        if (respondResult.status === "fulfilled") {
          setResponds(respondResult.value)
        }
      })
      .finally(() => setLoading(false))
  }, [uuid])

  if (loading) {
    return <div className="flex justify-center py-16 text-muted-foreground">Loading...</div>
  }

  if (!thread) {
    return <div className="flex justify-center py-16 text-destructive">Thread not found</div>
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6">
        <div className="mb-1 flex items-center gap-2 text-sm text-muted-foreground">
          <Link to={`/community/${thread.community_uuid}`} className="hover:text-primary underline underline-offset-2">
            back to community
          </Link>
        </div>
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-3xl font-bold">{thread.title}</h1>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
              thread.status === "open"
                ? "bg-green-100 text-green-700"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {thread.status}
          </span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          by {thread.username} &middot; {new Date(thread.created_at).toLocaleDateString()}
        </p>
      </div>

      <div
        className="prose prose-sm max-w-none mb-8"
        dangerouslySetInnerHTML={{ __html: thread.content }}
      />

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          Responds ({responds.length})
        </h2>
        <Link to={`/responds/create?thread_uuid=${uuid}`}>
          <Button size="sm">
            <MessageSquare className="h-4 w-4" />
            Respond
          </Button>
        </Link>
      </div>

      {responds.length === 0 ? (
        <p className="text-sm text-muted-foreground">No responds yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {responds.map((r) => (
            <Card key={r.id}>
              <CardContent className="pt-4">
                <div
                  className="prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: r.content }}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  by {r.username} &middot; {new Date(r.created_at).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
