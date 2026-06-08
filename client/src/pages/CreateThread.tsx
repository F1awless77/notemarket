import { useState, type FormEvent } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Button } from "../components/ui/button.tsx"
import { Input } from "../components/ui/input.tsx"
import { Card, CardContent } from "../components/ui/card.tsx"
import { TipTapEditor } from "../components/TipTapEditor.tsx"
import { createThread } from "../api.ts"

export function CreateThread() {
  const [searchParams] = useSearchParams()
  const communityUuid = searchParams.get("community_uuid") ?? ""
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (!title.trim()) {
      setError("Title is required.")
      return
    }

    if (!content.trim() || content === "<p></p>") {
      setError("Content is required.")
      return
    }

    try {
      await createThread(title, content, communityUuid)
      navigate(`/community/${communityUuid}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create thread")
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Create a thread</h1>
        <div className="mt-2 h-1 w-12 rounded-full bg-gradient-to-r from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))]" />
        <p className="text-sm text-muted-foreground mt-2">
          Start a new discussion in this community
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          {error && (
            <div className="mb-4 rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="title" className="text-sm font-medium">Title</label>
              <Input
                id="title"
                placeholder="What's on your mind?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium">Content</label>
              <TipTapEditor
                content={content}
                onChange={setContent}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button type="submit" className="rounded-xl">Post thread</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
