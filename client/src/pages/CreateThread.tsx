import { useState, type FormEvent } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Button } from "../components/ui/button.tsx"
import { Input } from "../components/ui/input.tsx"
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
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Create a thread</h1>

      {error && (
        <p className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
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

        <Button type="submit">Post thread</Button>
      </form>
    </div>
  )
}
