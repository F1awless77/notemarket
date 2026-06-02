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
    <Link to={`/profile/${uuid}`}>
      <Card className="transition-shadow hover:shadow-md">
        <CardHeader className="flex-row items-center gap-4">
          {pfp ? (
            <img
              src={pfp}
              alt={username}
              className="h-14 w-14 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
              {username.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <CardTitle className="truncate">u/{username}</CardTitle>
            <CardDescription className="mt-1">
              {role} &middot; Joined {new Date(created_at).toLocaleDateString()}
            </CardDescription>
          </div>
        </CardHeader>
      </Card>
    </Link>
  )
}
