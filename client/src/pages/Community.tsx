import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { getCommunity, getThreadsByCommunity, isFollowing, followCommunity, unfollowCommunity, type Community, type Thread } from "../api.ts"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/card.tsx"
import { Button } from "../components/ui/button.tsx"
import { Plus, Heart } from "lucide-react"
import { useAuth } from "../lib/auth.tsx"

export function CommunityPage() {
  const { uuid } = useParams<{ uuid: string }>()
  const { user } = useAuth()
  const [community, setCommunity] = useState<Community | null>(null)
  const [threads, setThreads] = useState<Thread[]>([])
  const [loading, setLoading] = useState(true)
  const [following, setFollowing] = useState(false)
  const [followLoading, setFollowLoading] = useState(false)

  useEffect(() => {
    if (!uuid) return

    Promise.allSettled([getCommunity(uuid), getThreadsByCommunity(uuid)])
      .then(([commResult, threadResult]) => {
        if (commResult.status === "fulfilled") {
          setCommunity(commResult.value[0])
        } else {
          console.error(commResult.reason)
        }
        if (threadResult.status === "fulfilled") {
          setThreads(threadResult.value)
        } else {
          console.error(threadResult.reason)
        }
      })
      .finally(() => setLoading(false))

    if (user && uuid) {
      isFollowing(uuid).then((r) => setFollowing(r.following)).catch(() => {})
    }
  }, [uuid, user])

  async function handleFollow() {
    if (!uuid) return
    setFollowLoading(true)
    try {
      if (following) {
        await unfollowCommunity(uuid)
        setFollowing(false)
      } else {
        await followCommunity(uuid)
        setFollowing(true)
      }
    } catch (err) {
      console.error(err)
    }
    setFollowLoading(false)
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16 text-muted-foreground">Loading...</div>
    )
  }

  if (!community) {
    return (
      <div className="flex justify-center py-16 text-destructive">Community not found</div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-8 flex items-center gap-4">
        {community.picture ? (
          <img
            src={community.picture}
            alt={community.name}
            className="h-16 w-16 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
            {community.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{community.name}</h1>
          <p className="text-sm text-muted-foreground">{community.description}</p>
        </div>
        {user && (
          <Button
            variant={following ? "default" : "outline"}
            size="sm"
            onClick={handleFollow}
            disabled={followLoading}
          >
            <Heart className={`h-4 w-4 ${following ? "fill-current" : ""}`} />
            {following ? "Following" : "Follow"}
          </Button>
        )}
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          Threads ({threads.length})
        </h2>
        <Link to={`/threads/create?community_uuid=${uuid}`}>
          <Button size="sm">
            <Plus className="h-4 w-4" />
            New thread
          </Button>
        </Link>
      </div>

      {threads.length === 0 ? (
        <p className="text-sm text-muted-foreground">No threads yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {threads.map((t) => (
            <Link key={t.uuid} to={`/thread/${t.uuid}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg">{t.title}</CardTitle>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                        t.status === "open"
                          ? "bg-green-100 text-green-700"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <CardDescription className="line-clamp-3">
                    {t.content}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0 text-xs text-muted-foreground">
                  {new Date(t.created_at).toLocaleDateString()}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
