import { useEffect, useState, type FormEvent } from "react"
import { useParams, Link } from "react-router-dom"
import {
  getThread,
  getRespondsByThread,
  getCommentsByThread,
  changeRespondStatus,
  changeThreadStatus,
  createComment,
  isThreadSaved,
  saveThread,
  unsaveThread,
  type Thread,
  type Respond,
  type Comment,
} from "../api.ts"
import { Button } from "../components/ui/button.tsx"
import { Input } from "../components/ui/input.tsx"
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/card.tsx"
import { MessageSquare, CheckCircle, Lock, Bookmark, Loader2, User, Clock, ArrowLeft, Send } from "lucide-react"
import { useAuth } from "../lib/auth.tsx"
import { timeAgo } from "../lib/utils.ts"

export function ThreadPage() {
  const { uuid } = useParams<{ uuid: string }>()
  const { user } = useAuth()
  const [thread, setThread] = useState<Thread | null>(null)
  const [responds, setResponds] = useState<Respond[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [commentOpen, setCommentOpen] = useState<number | null>(null)
  const [commentText, setCommentText] = useState("")
  const [saved, setSaved] = useState(false)

  function fetchData() {
    if (!uuid) return
    Promise.allSettled([
      getThread(uuid),
      getRespondsByThread(uuid),
      getCommentsByThread(uuid),
    ]).then(([tr, rr, cr]) => {
      if (tr.status === "fulfilled") setThread(tr.value)
      if (rr.status === "fulfilled") setResponds(rr.value)
      if (cr.status === "fulfilled") setComments(cr.value)
    }).finally(() => setLoading(false))
    if (user) {
      isThreadSaved(uuid).then((r) => setSaved(r.saved)).catch(() => {})
    }
  }

  useEffect(fetchData, [uuid, user])

  const commentsByRespond = comments.reduce<Record<number, Comment[]>>((acc, c) => {
    ;(acc[c.respond_id] ??= []).push(c)
    return acc
  }, {})

  async function handleApprove(respondId: number) {
    try {
      await changeRespondStatus(respondId, "positive")
      fetchData()
    } catch (err) {
      console.error(err)
    }
  }

  async function handleClose() {
    if (!uuid) return
    try {
      await changeThreadStatus(uuid, "closed")
      fetchData()
    } catch (err) {
      console.error(err)
    }
  }

  async function handleCommentSubmit(e: FormEvent, respondId: number) {
    e.preventDefault()
    if (!commentText.trim()) return
    try {
      await createComment(commentText, respondId)
      setCommentText("")
      setCommentOpen(null)
      fetchData()
    } catch (err) {
      console.error(err)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-57px)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!thread) {
    return (
      <div className="flex min-h-[calc(100vh-57px)] items-center justify-center">
        <p className="text-destructive">Thread not found</p>
      </div>
    )
  }

  const isThreadOwner = user?.id === thread.user_id
  const isModerator = user?.role === "moderator" || user?.role === "Admin"
  const canClose = isThreadOwner || isModerator

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 animate-fade-in">
      <Link
        to={`/community/${thread.community_uuid}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to community
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
        <main>
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                thread.status === "open"
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                  : "bg-muted text-muted-foreground"
              }`}>
                {thread.status}
              </span>
            </div>
            <h1 className="text-3xl font-bold mb-2 leading-tight">{thread.title}</h1>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Link to={`/profile/${thread.user_uuid}`} className="inline-flex items-center gap-1.5 hover:text-primary transition-colors">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))] text-[9px] font-bold text-white">
                  {thread.username?.charAt(0).toUpperCase() ?? "?"}
                </div>
                <span className="font-medium">{thread.username}</span>
              </Link>
              <span className="text-border">&middot;</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {timeAgo(thread.created_at)}
              </span>
            </div>
          </div>

          <div
            className="prose prose-sm max-w-none mb-10 p-6 rounded-xl bg-card border border-border"
            dangerouslySetInnerHTML={{ __html: thread.content }}
          />

          <div className="mb-6 flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                Responds <span className="text-muted-foreground font-normal">({responds.length})</span>
              </h2>
              <div className="mt-1.5 h-0.5 w-8 rounded-full bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--secondary))]" />
              <p className="text-xs text-muted-foreground mt-2">
                Solutions and discussions
              </p>
            </div>
            {thread.status === "open" && (
              <Link to={`/responds/create?thread_uuid=${uuid}`}>
                <Button size="sm" className="rounded-xl">
                  <MessageSquare className="h-4 w-4" />
                  Respond
                </Button>
              </Link>
            )}
          </div>

          {responds.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[hsl(var(--primary)/0.1)] to-[hsl(var(--secondary)/0.1)] mb-3 ring-1 ring-primary/10">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <p className="text-sm font-medium mb-0.5">No responds yet</p>
              <p className="text-xs text-muted-foreground">
                Be the first to respond to this thread.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {responds.map((r) => (
                <Card key={r.id} className="transition-all duration-200">
                  <CardContent className="pt-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div
                          className="prose prose-sm max-w-none"
                          dangerouslySetInnerHTML={{ __html: r.content }}
                        />
                      </div>
                      {r.status === "positive" && (
                        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                          <CheckCircle className="h-3 w-3" />
                          approved
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Link
                          to={`/profile/${r.user_uuid}`}
                          className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
                        >
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))] text-[8px] font-bold text-white">
                            {r.username?.charAt(0).toUpperCase() ?? "?"}
                          </div>
                          <span className="font-medium">u/{r.username}</span>
                        </Link>
                        <span className="text-border">&middot;</span>
                        <time dateTime={r.created_at}>{timeAgo(r.created_at)}</time>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {thread.status === "open" && isThreadOwner && r.status === "neutral" && (
                          <Button variant="ghost" size="sm" onClick={() => handleApprove(r.id)} className="text-xs h-7">
                            <CheckCircle className="h-3.5 w-3.5" />
                            Approve
                          </Button>
                        )}
                        {thread.status === "open" && user && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setCommentOpen(commentOpen === r.id ? null : r.id)
                              setCommentText("")
                            }}
                            className="text-xs h-7"
                          >
                            Comment
                          </Button>
                        )}
                      </div>
                    </div>

                    {commentsByRespond[r.id]?.length > 0 && (
                      <div className="mt-4 ml-4 border-l-2 border-primary/20 pl-4 space-y-3">
                        {commentsByRespond[r.id].map((c) => (
                          <div key={c.id}>
                            <p className="text-sm">{c.content}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                              <Link
                                to={`/profile/${c.user_uuid}`}
                                className="hover:text-primary transition-colors font-medium"
                              >
                                u/{c.username}
                              </Link>
                              <span className="text-border">&middot;</span>
                              <time dateTime={c.created_at}>{timeAgo(c.created_at)}</time>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {commentOpen === r.id && (
                      <form
                        onSubmit={(e) => handleCommentSubmit(e, r.id)}
                        className="mt-4 flex gap-2"
                      >
                        <Input
                          placeholder="Write a comment..."
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          className="h-9 text-sm"
                        />
                        <Button type="submit" size="sm" className="rounded-lg h-9">
                          <Send className="h-3.5 w-3.5" />
                        </Button>
                      </form>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </main>

        <aside className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Thread Info</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="h-4 w-4 shrink-0" />
                  <Link to={`/profile/${thread.user_uuid}`} className="hover:text-primary transition-colors font-medium">
                    {thread.username}
                  </Link>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4 shrink-0" />
                  <span>{new Date(thread.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MessageSquare className="h-4 w-4 shrink-0" />
                  <span>{responds.length} responds</span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 pt-1">
                {thread.status === "open" && canClose && (
                  <Button variant="outline" size="sm" onClick={handleClose} className="w-full rounded-lg">
                    <Lock className="h-4 w-4" />
                    Close thread
                  </Button>
                )}
                {user && (
                  <Button
                    variant={saved ? "default" : "outline"}
                    size="sm"
                    onClick={async () => {
                      try {
                        if (saved) {
                          await unsaveThread(uuid!)
                          setSaved(false)
                        } else {
                          await saveThread(uuid!)
                          setSaved(true)
                        }
                      } catch (err) {
                        console.error(err)
                      }
                    }}
                    className="w-full rounded-lg"
                  >
                    <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
                    {saved ? "Saved" : "Save"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Community</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Link
                to={`/community/${thread.community_uuid}`}
                className="flex items-center gap-3 rounded-lg p-2 -mx-2 hover:bg-muted/50 transition-colors"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))] text-sm font-bold text-white shadow-sm">
                  {thread.community_name?.charAt(0).toUpperCase() ?? "?"}
                </div>
                <span className="text-sm font-medium">{thread.community_name}</span>
              </Link>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
