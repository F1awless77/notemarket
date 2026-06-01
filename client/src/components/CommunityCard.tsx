import { Link } from "react-router-dom"
import { Card, CardHeader, CardTitle, CardDescription } from "./ui/card.tsx"

interface CommunityCardProps {
  uuid: string
  name: string
  description: string
  picture?: string | null
}

export function CommunityCard({ uuid, name, description, picture }: CommunityCardProps) {
  return (
    <Link to={`/community/${uuid}`}>
      <Card className="transition-shadow hover:shadow-md">
        <CardHeader className="flex-row items-center gap-4">
          {picture ? (
            <img
              src={picture}
              alt={name}
              className="h-14 w-14 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
              {name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <CardTitle className="truncate">{name}</CardTitle>
            <CardDescription className="mt-1 line-clamp-2">{description}</CardDescription>
          </div>
        </CardHeader>
      </Card>
    </Link>
  )
}
