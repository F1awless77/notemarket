import { Link } from "react-router-dom"
import { Card, CardHeader, CardTitle, CardDescription } from "./ui/card.tsx"

interface ThreadCardProps {
  uuid: string
  title: string
  content: string
  username: string
  user_uuid: string
  community_name: string
  community_uuid: string
  created_at: string
}

function stripHtml(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html")
  return doc.body.textContent ?? ""
}

export function ThreadCard({
  uuid,
  title,
  content,
  username,
  user_uuid,
  community_name,
  community_uuid,
  created_at,
}: ThreadCardProps) {
  const preview = stripHtml(content).slice(0, 200)

  return (
    <Link to={`/thread/${uuid}`}>
      <Card className="transition-shadow hover:shadow-md">
        <CardHeader>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link
              to={`/community/${community_uuid}`}
              onClick={(e) => e.stopPropagation()}
              className="hover:text-foreground"
            >
              c/{community_name}
            </Link>
            <span>&middot;</span>
            <Link
              to={`/profile/${user_uuid}`}
              onClick={(e) => e.stopPropagation()}
              className="hover:text-foreground"
            >
              u/{username}
            </Link>
            <span>&middot;</span>
            <span>{new Date(created_at).toLocaleDateString()}</span>
          </div>
          <CardTitle className="text-lg">{title}</CardTitle>
          {preview && (
            <CardDescription className="line-clamp-2">
              {preview}
            </CardDescription>
          )}
        </CardHeader>
      </Card>
    </Link>
  )
}
