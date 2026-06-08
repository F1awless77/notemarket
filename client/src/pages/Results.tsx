import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { searchCommunities, searchThreads, searchUsers, type Community, type Thread, type UserSearchResult } from "../api.ts"
import { CommunityCard } from "../components/CommunityCard.tsx"
import { ThreadCard } from "../components/ThreadCard.tsx"
import { UserCard } from "../components/UserCard.tsx"
import { Loader2, Search } from "lucide-react"

type SearchMode = "communities" | "threads" | "users"

function parseQuery(raw: string): { mode: SearchMode; term: string } {
  const lower = raw.trim().toLowerCase()
  if (lower.startsWith("c/")) {
    return { mode: "communities", term: raw.trim().slice(2).trim() }
  }
  if (lower.startsWith("u/")) {
    return { mode: "users", term: raw.trim().slice(2).trim() }
  }
  return { mode: "threads", term: raw.trim() }
}

export function Results() {
  const [searchParams] = useSearchParams()
  const raw = searchParams.get("q") ?? ""
  const { mode, term } = parseQuery(raw)

  const [communities, setCommunities] = useState<Community[]>([])
  const [threads, setThreads] = useState<Thread[]>([])
  const [users, setUsers] = useState<UserSearchResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!term) {
      setCommunities([])
      setThreads([])
      setUsers([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const promise =
      mode === "communities"
        ? searchCommunities(term).then(setCommunities)
        : mode === "users"
          ? searchUsers(term).then(setUsers)
          : searchThreads(term).then(setThreads)

    promise
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [mode, term])

  const resultCount =
    mode === "communities" ? communities.length
    : mode === "users" ? users.length
    : threads.length

  const label =
    mode === "communities" ? "communities"
    : mode === "users" ? "users"
    : "threads"

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">
          {mode === "communities" && <><span className="gradient-text">c/</span>{term}</>}
          {mode === "users" && <><span className="gradient-text">u/</span>{term}</>}
          {mode === "threads" && <>&ldquo;{term}&rdquo;</>}
        </h1>
        <div className="mt-2 h-1 w-12 rounded-full bg-gradient-to-r from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))]" />
        <p className="text-sm text-muted-foreground mt-2">
          {loading ? (
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="h-3 w-3 animate-spin" />
              Searching...
            </span>
          ) : (
            `${resultCount} ${label} found`
          )}
        </p>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          <Search className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {!loading && resultCount === 0 && !error && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[hsl(var(--primary)/0.1)] to-[hsl(var(--secondary)/0.1)] mb-4 ring-1 ring-primary/10">
            <Search className="h-7 w-7 text-primary" />
          </div>
          <h3 className="text-base font-semibold mb-1">No results found</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            Try searching for something else or adjust your search query.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {mode === "communities" &&
          communities.map((c, i) => (
            <div key={c.uuid} className="animate-fade-in-up" style={{ animationDelay: `${i * 50}ms` }}>
              <CommunityCard
                uuid={c.uuid}
                name={c.name}
                description={c.description}
                picture={c.picture}
              />
            </div>
          ))}
        {mode === "users" &&
          users.map((u, i) => (
            <div key={u.uuid} className="animate-fade-in-up" style={{ animationDelay: `${i * 50}ms` }}>
              <UserCard
                uuid={u.uuid}
                username={u.username}
                role={u.role}
                pfp={u.pfp}
                created_at={u.created_at}
              />
            </div>
          ))}
        {mode === "threads" &&
          threads.map((t, i) => (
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
    </div>
  )
}
