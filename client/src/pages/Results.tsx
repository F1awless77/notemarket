import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import {
  searchCommunities,
  searchThreads,
  searchUsers,
  type Community,
  type Thread,
  type UserSearchResult,
} from "../api.ts"
import { CommunityCard } from "../components/CommunityCard.tsx"
import { ThreadCard } from "../components/ThreadCard.tsx"
import { UserCard } from "../components/UserCard.tsx"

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
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold">
        {mode === "communities" && `c/${term}`}
        {mode === "users" && `u/${term}`}
        {mode === "threads" && `"${term}"`}
      </h1>
      <p className="mb-6 text-sm text-muted-foreground">
        {loading ? "Searching..." : `${resultCount} ${label} found`}
      </p>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      <div className="flex flex-col gap-4">
        {mode === "communities" &&
          communities.map((c) => (
            <CommunityCard
              key={c.uuid}
              uuid={c.uuid}
              name={c.name}
              description={c.description}
              picture={c.picture}
            />
          ))}
        {mode === "users" &&
          users.map((u) => (
            <UserCard
              key={u.uuid}
              uuid={u.uuid}
              username={u.username}
              role={u.role}
              pfp={u.pfp}
              created_at={u.created_at}
            />
          ))}
        {mode === "threads" &&
          threads.map((t) => (
            <ThreadCard
              key={t.uuid}
              uuid={t.uuid}
              title={t.title}
              content={t.content}
              username={t.username ?? ""}
              user_uuid={t.user_uuid ?? ""}
              community_name={t.community_name ?? ""}
              community_uuid={t.community_uuid ?? ""}
              created_at={t.created_at}
            />
          ))}
      </div>
    </div>
  )
}
