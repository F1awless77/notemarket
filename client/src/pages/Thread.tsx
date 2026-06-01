import { useEffect, useState, type FormEvent } from "react"
import { useParams, Link } from "react-router-dom"
import {
  getThread,
  getRespondsByThread,
  getCommentsByThread,
  changeRespondStatus,
  changeThreadStatus,
  createComment,
  type Thread,
  type Respond,
  type Comment,
} from "../api.ts"
import { Button } from "../components/ui/button.tsx"
import { Input } from "../components/ui/input.tsx"
import { Card, CardContent } from "../components/ui/card.tsx"
import { MessageSquare, CheckCircle, Lock } from "lucide-react"
import { useAuth } from "../lib/auth.tsx"

export function ThreadPage() {
  const { uuid } = useParams<{ uuid: string }>()
  const { user } = useAuth()
  const [thread, setThread] = useState<Thread | null>(null)
  const [responds, setResponds] = useState<Respond[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [commentOpen, setCommentOpen] = useState<number | null>(null)
  const [commentText, setCommentText] = useState("")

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
  }

  useEffect(fetchData, [uuid])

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
    return <div className="flex justify-center py-16 text-muted-foreground">Loading...</div>
  }

  if (!thread) {
    return <div className="flex justify-center py-16 text-destructive">Thread not found</div>
  }

  const isThreadOwner = user?.id === thread.user_id
  const isModerator = user?.role === "moderator" || user?.role === "Admin"
  const canClose = isThreadOwner || isModerator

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
          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                thread.status === "open"
                  ? "bg-green-100 text-green-700"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {thread.status}
            </span>
            {thread.status === "open" && canClose && (
              <Button variant="outline" size="sm" onClick={handleClose} title="Close thread">
                <Lock className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          <Link to={`/profile/${thread.user_uuid}`} className="hover:text-primary underline underline-offset-2">{thread.username}</Link> &middot; {new Date(thread.created_at).toLocaleDateString()}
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
        {thread.status === "open" && (
          <Link to={`/responds/create?thread_uuid=${uuid}`}>
            <Button size="sm">
              <MessageSquare className="h-4 w-4" />
              Respond
            </Button>
          </Link>
        )}
      </div>

      {responds.length === 0 ? (
        <p className="text-sm text-muted-foreground">No responds yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {responds.map((r) => (
            <Card key={r.id}>
              <CardContent className="pt-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div
                      className="prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{ __html: r.content }}
                    />
                  </div>
                  {r.status === "positive" && (
                    <span className="shrink-0 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                      approved
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    <Link to={`/profile/${r.user_uuid}`} className="hover:text-primary underline underline-offset-2">{r.username}</Link> &middot; {new Date(r.created_at).toLocaleDateString()}
                  </p>
                  <div className="flex items-center gap-1.5">
                    {thread.status === "open" && isThreadOwner && r.status === "neutral" && (
                      <Button variant="ghost" size="sm" onClick={() => handleApprove(r.id)}>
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
                      >
                        Comment
                      </Button>
                    )}
                  </div>
                </div>

                {commentsByRespond[r.id]?.length > 0 && (
                  <div className="ml-4 mt-3 border-l-2 border-border pl-3">
                    {commentsByRespond[r.id].map((c) => (
                      <div key={c.id} className="mb-2 last:mb-0">
                        <p className="text-sm">{c.content}</p>
                        <p className="text-xs text-muted-foreground">
                          <Link to={`/profile/${c.user_uuid}`} className="hover:text-primary underline underline-offset-2">{c.username}</Link> &middot; {new Date(c.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {commentOpen === r.id && (
                  <form
                    onSubmit={(e) => handleCommentSubmit(e, r.id)}
                    className="ml-4 mt-3 flex gap-2"
                  >
                    <Input
                      placeholder="Write a comment..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      className="h-8 text-sm"
                    />
                    <Button type="submit" size="sm">Post</Button>
                  </form>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
