import { useState, type FormEvent } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Button } from "../components/ui/button.tsx"
import { TipTapEditor } from "../components/TipTapEditor.tsx"
import { createRespond } from "../api.ts"

export function CreateRespond() {
  const [searchParams] = useSearchParams()
  const threadUuid = searchParams.get("thread_uuid") ?? ""
  const [content, setContent] = useState("")
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (!content.trim() || content === "<p></p>") {
      setError("Content is required.")
      return
    }

    try {
      await createRespond(content, threadUuid)
      navigate(`/thread/${threadUuid}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create respond")
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Write a respond</h1>

      {error && (
        <p className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <TipTapEditor
            content={content}
            onChange={setContent}
          />
        </div>
        <Button type="submit">Post respond</Button>
      </form>
    </div>
  )
}
