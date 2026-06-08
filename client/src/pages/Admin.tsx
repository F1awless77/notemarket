import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../lib/auth.tsx"
import { Button } from "../components/ui/button.tsx"
import {
  adminGetUsers,
  adminDeleteUser,
  adminGetCommunities,
  adminDeleteCommunity,
  adminGetThreads,
  adminDeleteThread,
  adminGetResponds,
  adminDeleteRespond,
  adminGetComments,
  adminDeleteComment,
  type AdminUser,
  type Community,
  type Thread,
  type AdminRespond,
  type AdminComment,
} from "../api.ts"
import { Loader2 } from "lucide-react"

type Tab = "users" | "communities" | "threads" | "responds" | "comments"

const tabs: { key: Tab; label: string }[] = [
  { key: "users", label: "Users" },
  { key: "communities", label: "Communities" },
  { key: "threads", label: "Threads" },
  { key: "responds", label: "Responds" },
  { key: "comments", label: "Comments" },
]

function stripHtml(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html")
  return (doc.body.textContent ?? "").slice(0, 120)
}

export function AdminPage() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>("users")

  const [users, setUsers] = useState<AdminUser[]>([])
  const [communities, setCommunities] = useState<Community[]>([])
  const [threads, setThreads] = useState<Thread[]>([])
  const [responds, setResponds] = useState<AdminRespond[]>([])
  const [comments, setComments] = useState<AdminComment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function loadData() {
    setLoading(true)
    setError(null)
    try {
      if (tab === "users") setUsers(await adminGetUsers())
      else if (tab === "communities") setCommunities(await adminGetCommunities())
      else if (tab === "threads") setThreads(await adminGetThreads())
      else if (tab === "responds") setResponds(await adminGetResponds())
      else setComments(await adminGetComments())
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (authLoading) return
    if (!user || user.role !== "Admin") {
      navigate("/", { replace: true })
      return
    }
    loadData()
  }, [authLoading, user, tab])

  async function del(path: string, fetcher: () => Promise<void>) {
    if (!window.confirm(`Delete this ${path}?`)) return
    try {
      await fetcher()
    } catch (err: any) {
      setError(err.message)
    }
  }

  if (authLoading) {
    return (
      <div className="flex min-h-[calc(100vh-57px)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Admin panel</h1>
        <div className="mt-2 h-1 w-12 rounded-full bg-gradient-to-r from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))]" />
        <p className="text-sm text-muted-foreground mt-2">
          Manage users, communities, threads, responds, and comments
        </p>
      </div>

      <div className="mb-6 flex gap-1 border-b border-border">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium transition-colors relative ${
              tab === t.key
                ? "text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-gradient-to-r after:from-[hsl(var(--primary))] after:via-[hsl(var(--secondary))] after:to-[hsl(var(--accent))]"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="mb-4 text-sm text-destructive">{error}</p>
      )}

      {loading
        ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )
        : tab === "users" ? (
          <Table
            headers={["ID", "Username", "Email", "Role", "Created", ""]}
            rows={users.map((u) => [
              String(u.id),
              u.username,
              u.email,
              u.role,
              new Date(u.created_at).toLocaleDateString(),
              <Button
                variant="destructive"
                size="sm"
                disabled={u.id === user!.id}
                onClick={() =>
                  del("user", async () => {
                    await adminDeleteUser(u.id)
                    setUsers(await adminGetUsers())
                  })
                }
              >
                Delete
              </Button>,
            ])}
          />
        ) : tab === "communities" ? (
          <Table
            headers={["ID", "Name", "Description", ""]}
            rows={communities.map((c) => [
              String(c.id),
              c.name,
              c.description,
              <Button
                variant="destructive"
                size="sm"
                onClick={() =>
                  del("community", async () => {
                    await adminDeleteCommunity(c.uuid)
                    setCommunities(await adminGetCommunities())
                  })
                }
              >
                Delete
              </Button>,
            ])}
          />
        ) : tab === "threads" ? (
          <Table
            headers={["Title", "Author", "Community", "Status", "Created", ""]}
            rows={threads.map((t) => [
              t.title,
              t.username ?? "",
              t.community_name ?? "",
              t.status,
              new Date(t.created_at).toLocaleDateString(),
              <Button
                variant="destructive"
                size="sm"
                onClick={() =>
                  del("thread", async () => {
                    await adminDeleteThread(t.uuid)
                    setThreads(await adminGetThreads())
                  })
                }
              >
                Delete
              </Button>,
            ])}
          />
        ) : tab === "responds" ? (
          <Table
            headers={["Content", "Author", "Thread", "Status", "Created", ""]}
            rows={responds.map((r) => [
              stripHtml(r.content),
              r.username,
              r.thread_title,
              r.status,
              new Date(r.created_at).toLocaleDateString(),
              <Button
                variant="destructive"
                size="sm"
                onClick={() =>
                  del("respond", async () => {
                    await adminDeleteRespond(r.id)
                    setResponds(await adminGetResponds())
                  })
                }
              >
                Delete
              </Button>,
            ])}
          />
        ) : (
          <Table
            headers={["Content", "Author", "Respond ID", "Created", ""]}
            rows={comments.map((c) => [
              stripHtml(c.content),
              c.username,
              String(c.respond_id),
              new Date(c.created_at).toLocaleDateString(),
              <Button
                variant="destructive"
                size="sm"
                onClick={() =>
                  del("comment", async () => {
                    await adminDeleteComment(c.id)
                    setComments(await adminGetComments())
                  })
                }
              >
                Delete
              </Button>,
            ])}
          />
        )}
    </div>
  )
}

function Table({
  headers,
  rows,
}: {
  headers: string[]
  rows: (string | React.ReactNode)[][]
}) {
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted text-muted-foreground">
          <tr>
            {headers.map((h) => (
              <th key={h} className="px-4 py-3 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.length === 0 && (
            <tr>
              <td
                colSpan={headers.length}
                className="px-4 py-8 text-center text-muted-foreground"
              >
                Nothing found.
              </td>
            </tr>
          )}
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-muted/50">
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
