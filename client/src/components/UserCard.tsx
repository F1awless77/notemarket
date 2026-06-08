import { Link } from "react-router-dom"
import { Card, CardHeader, CardTitle, CardDescription } from "./ui/card.tsx"

interface UserCardProps {
  uuid: string
  username: string
  role: string
  pfp: string | null
  created_at: string
}

export function UserCard({ uuid, username, role, pfp, created_at }: UserCardProps) {
  return (
    <Link to={`/profile/${uuid}`} className="group">
      <Card className="transition-all duration-300 hover:shadow-lg hover:border-primary/20 hover:-translate-y-0.5">
        <CardHeader className="flex-row items-center gap-4">
          {pfp ? (
            <img
              src={pfp}
              alt={username}
              className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-border transition-shadow group-hover:ring-primary/30"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))] text-lg font-bold text-white shadow-sm">
              {username.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <CardTitle className="truncate group-hover:text-primary transition-colors">u/{username}</CardTitle>
            <CardDescription className="mt-1">
              <span className="capitalize">{role}</span> &middot; Joined {new Date(created_at).toLocaleDateString()}
            </CardDescription>
          </div>
        </CardHeader>
      </Card>
    </Link>
  )
}
