import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "../components/ui/button.tsx"
import { Input } from "../components/ui/input.tsx"
import { Card, CardContent } from "../components/ui/card.tsx"
import { createCommunity } from "../api.ts"

export function CreateCommunity() {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    try {
      await createCommunity(name, description)
      navigate("/")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create community")
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Create a community</h1>
        <div className="mt-2 h-1 w-12 rounded-full bg-gradient-to-r from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))]" />
        <p className="text-sm text-muted-foreground mt-2">
          Start a new community for people to share and discuss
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
              <label htmlFor="name" className="text-sm font-medium">
                Name
              </label>
              <Input
                id="name"
                placeholder="e.g. cs101-study-group"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="description" className="text-sm font-medium">
                Description
              </label>
              <textarea
                id="description"
                placeholder="What is this community about?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="flex min-h-[120px] w-full rounded-xl border border-border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground/60 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--primary))] focus-visible:border-primary/30 resize-y"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button type="submit" className="rounded-xl">Create community</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
