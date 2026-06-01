import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { getUserProfile, getFollowedCommunities, type UserProfile, type Community } from "../api.ts"
import { CommunityCard } from "../components/CommunityCard.tsx"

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
    return <div className="flex justify-center py-16 text-muted-foreground">Loading...</div>
  }

  if (!profile) {
    return <div className="flex justify-center py-16 text-destructive">User not found</div>
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-8 flex items-center gap-4">
        {profile.pfp ? (
          <img
            src={profile.pfp}
            alt={profile.username}
            className="h-16 w-16 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
            {profile.username.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold">{profile.username}</h1>
          <p className="text-sm text-muted-foreground">{profile.email}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {profile.role} &middot; Joined {new Date(profile.created_at).toLocaleDateString()}
          </p>
        </div>
      </div>

      <h2 className="mb-4 text-lg font-semibold">
        Following ({communities.length})
      </h2>

      {communities.length === 0 ? (
        <p className="text-sm text-muted-foreground">Not following any communities yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {communities.map((c) => (
            <CommunityCard
              key={c.uuid}
              uuid={c.uuid}
              name={c.name}
              description={c.description}
              picture={c.picture}
            />
          ))}
        </div>
      )}
    </div>
  )
}
