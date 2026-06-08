import { useState, type FormEvent } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Button } from "../components/ui/button.tsx"
import { Card, CardContent } from "../components/ui/card.tsx"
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
    <div className="mx-auto max-w-2xl px-4 py-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Write a respond</h1>
        <div className="mt-2 h-1 w-12 rounded-full bg-gradient-to-r from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))]" />
        <p className="text-sm text-muted-foreground mt-2">
          Share your solution or thoughts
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
              <TipTapEditor
                content={content}
                onChange={setContent}
              />
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button type="submit" className="rounded-xl">Post respond</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
