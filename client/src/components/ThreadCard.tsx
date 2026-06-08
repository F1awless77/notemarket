import { Link } from "react-router-dom"
import { MessageSquare } from "lucide-react"
import { timeAgo } from "../lib/utils.ts"

interface ThreadCardProps {
  uuid: string
  title: string
  content: string
  username: string
  user_uuid: string
  community_name: string
  community_uuid: string
  created_at: string
  image?: string | null
  status?: string
  respond_count?: number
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
  image,
  status = "open",
  respond_count,
}: ThreadCardProps) {
  const preview = stripHtml(content).slice(0, 200)

  return (
    <Link to={`/thread/${uuid}`} className="group block">
      <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm transition-all duration-300 hover:shadow-lg hover:border-primary/20 hover:-translate-y-0.5">
        {image && (
          <div className="aspect-[16/9] w-full overflow-hidden bg-muted">
            <img
              src={image}
              alt=""
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}

        <div className="p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <Link
              to={`/community/${community_uuid}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary/5 px-2.5 py-1 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
            >
              <span className="truncate max-w-[130px]">{community_name}</span>
            </Link>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
              status === "open"
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                : "bg-muted text-muted-foreground"
            }`}>
              {status}
            </span>
          </div>

          <h3 className="text-lg font-semibold leading-snug group-hover:text-primary transition-colors mb-1.5">
            {title}
          </h3>

          {preview && (
            <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {preview}
            </p>
          )}

          <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
            <Link
              to={`/profile/${user_uuid}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
            >
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))] text-[8px] font-bold text-white">
                {username.charAt(0).toUpperCase()}
              </div>
              <span className="font-medium">u/{username}</span>
            </Link>
            <span className="text-border">&middot;</span>
            <time dateTime={created_at} title={new Date(created_at).toLocaleDateString()}>
              {timeAgo(created_at)}
            </time>
            {respond_count !== undefined && (
              <>
                <span className="text-border">&middot;</span>
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" />
                  {respond_count}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
