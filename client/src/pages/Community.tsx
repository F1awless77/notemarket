import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { getCommunity, getThreadsByCommunity, isFollowing, followCommunity, unfollowCommunity, type Community, type Thread } from "../api.ts"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/card.tsx"
import { ThreadCard } from "../components/ThreadCard.tsx"
import { Button } from "../components/ui/button.tsx"
import { Plus, Heart, Loader2, MessageSquare, Hash } from "lucide-react"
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
        }
        if (threadResult.status === "fulfilled") {
          setThreads(threadResult.value)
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
      <div className="flex min-h-[calc(100vh-57px)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!community) {
    return (
      <div className="flex min-h-[calc(100vh-57px)] items-center justify-center">
        <p className="text-destructive">Community not found</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
        <main>
          <div className="mb-6 flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                Threads <span className="text-muted-foreground font-normal">({threads.length})</span>
              </h2>
              <div className="mt-1.5 h-0.5 w-8 rounded-full bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--secondary))]" />
              <p className="text-xs text-muted-foreground mt-2">
                Latest discussions in {community.name}
              </p>
            </div>
            <Link to={`/threads/create?community_uuid=${uuid}`}>
              <Button size="sm" className="rounded-xl">
                <Plus className="h-4 w-4" />
                New thread
              </Button>
            </Link>
          </div>

          {threads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[hsl(var(--primary)/0.1)] to-[hsl(var(--secondary)/0.1)] mb-4 ring-1 ring-primary/10">
                <MessageSquare className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-base font-semibold mb-1">No threads yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Be the first to start a discussion in this community.
              </p>
              <Link to={`/threads/create?community_uuid=${uuid}`} className="mt-4">
                <Button size="sm" className="rounded-xl">
                  <Plus className="h-4 w-4" />
                  Create thread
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
        </main>

        <aside className="space-y-4">
          <Card>
            <CardHeader className="flex-row items-center gap-4">
              {community.picture ? (
                <img
                  src={community.picture}
                  alt={community.name}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover ring-2 ring-border"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))] text-xl font-bold text-white shadow-sm">
                  {community.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <CardTitle className="text-base truncate">{community.name}</CardTitle>
                <CardDescription className="line-clamp-2">{community.description}</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MessageSquare className="h-4 w-4 shrink-0" />
                <span>{threads.length} thread{threads.length !== 1 ? "s" : ""}</span>
              </div>
              {user && (
                <Button
                  variant={following ? "default" : "outline"}
                  size="sm"
                  onClick={handleFollow}
                  disabled={followLoading}
                  className="w-full rounded-xl"
                >
                  <Heart className={`h-4 w-4 ${following ? "fill-current" : ""}`} />
                  {following ? "Following" : "Follow"}
                </Button>
              )}
            </CardContent>
          </Card>

          {user && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">Create</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <Link to={`/threads/create?community_uuid=${uuid}`}>
                  <Button size="sm" variant="outline" className="w-full rounded-xl">
                    <Hash className="h-4 w-4" />
                    New thread
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>
    </div>
  )
}
