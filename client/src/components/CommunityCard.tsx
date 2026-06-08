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
    <Link to={`/community/${uuid}`} className="group">
      <Card className="transition-all duration-300 hover:shadow-lg hover:border-primary/20 hover:-translate-y-0.5">
        <CardHeader className="flex-row items-center gap-4">
          {picture ? (
            <img
              src={picture}
              alt={name}
              className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-border transition-shadow group-hover:ring-primary/30"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))] text-lg font-bold text-white shadow-sm">
              {name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <CardTitle className="truncate group-hover:text-primary transition-colors">{name}</CardTitle>
            <CardDescription className="mt-1 line-clamp-2">{description}</CardDescription>
          </div>
        </CardHeader>
      </Card>
    </Link>
  )
}
