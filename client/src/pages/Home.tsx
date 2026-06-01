import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { Input } from "../components/ui/input.tsx"
import { Button } from "../components/ui/button.tsx"
import { Search } from "lucide-react"

export function Home() {
  const [query, setQuery] = useState("")
  const navigate = useNavigate()

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/results?q=${encodeURIComponent(query.trim())}`)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-57px)] flex-col items-center justify-center px-4">
      <h1 className="mb-2 text-5xl font-bold tracking-tight">notemarket</h1>
      <p className="mb-8 text-lg text-muted-foreground">
        Find communities about anything
      </p>
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-lg gap-2"
      >
        <Input
          placeholder="Search communities..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-12 text-base"
        />
        <Button type="submit" size="lg">
          <Search className="h-5 w-5" />
          Search
        </Button>
      </form>
    </div>
  )
}
