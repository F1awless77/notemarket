import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { getUserProfile, getFollowedCommunities, type UserProfile, type Community } from "../api.ts"
import { CommunityCard } from "../components/CommunityCard.tsx"
import { Loader2, Calendar, Shield, User } from "lucide-react"

export function ProfilePage() {
  const { id } = useParams<{ id: string }>()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [communities, setCommunities] = useState<Community[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return

    getUserProfile(id).then((u) => {
      setProfile(u)
      getFollowedCommunities(u.id).then(setCommunities).catch(() => {})
    }).catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-57px)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="flex min-h-[calc(100vh-57px)] items-center justify-center">
        <p className="text-destructive">User not found</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 animate-fade-in">
      <div className="relative mb-8 flex items-center gap-5 p-6 rounded-xl bg-card border border-border overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(var(--primary)/0.05)] via-[hsl(var(--secondary)/0.05)] to-transparent pointer-events-none" />
        {profile.pfp ? (
          <img
            src={profile.pfp}
            alt={profile.username}
            className="h-16 w-16 shrink-0 rounded-xl object-cover ring-2 ring-border shadow-sm"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))] text-2xl font-bold text-white shadow-sm">
            {profile.username.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 relative">
          <h1 className="text-2xl font-bold truncate">{profile.username}</h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Shield className="h-3.5 w-3.5" />
              <span className="capitalize">{profile.role}</span>
            </span>
            <span className="text-border">&middot;</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              Joined {new Date(profile.created_at).toLocaleDateString()}
            </span>
            <span className="text-border">&middot;</span>
            <span className="inline-flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              {communities.length} communities
            </span>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <h2 className="text-lg font-semibold">
          Following <span className="text-muted-foreground font-normal">({communities.length})</span>
        </h2>
        <div className="mt-1.5 h-0.5 w-8 rounded-full bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--secondary))]" />
      </div>

      {communities.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[hsl(var(--primary)/0.1)] to-[hsl(var(--secondary)/0.1)] mb-3 ring-1 ring-primary/10">
            <Calendar className="h-6 w-6 text-primary" />
          </div>
          <p className="text-sm font-medium mb-0.5">Not following any communities</p>
          <p className="text-xs text-muted-foreground">
            Communities they follow will appear here.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {communities.map((c, i) => (
            <div key={c.uuid} className="animate-fade-in-up" style={{ animationDelay: `${i * 50}ms` }}>
              <CommunityCard
                uuid={c.uuid}
                name={c.name}
                description={c.description}
                picture={c.picture}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
