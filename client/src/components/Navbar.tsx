import { useState, useRef, useEffect, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "./ui/button.tsx"
import { Input } from "./ui/input.tsx"
import { MessageSquarePlus, LogOut, Sun, Moon, Search, User, Shield, Bookmark } from "lucide-react"
import { useAuth } from "../lib/auth.tsx"
import { useTheme } from "../lib/use-theme.ts"

export function Navbar() {
  const { user, loading, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  async function handleLogout() {
    await logout()
    navigate("/")
  }

  function handleSearch(e: FormEvent) {
    e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) return
    navigate(`/results?q=${encodeURIComponent(trimmed)}`)
    setQuery("")
    setShowSuggestions(false)
  }

  function searchIn(prefix: string) {
    const trimmed = query.trim()
    if (!trimmed) return
    navigate(`/results?q=${encodeURIComponent(prefix + trimmed)}`)
    setQuery("")
    setShowSuggestions(false)
  }

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between gap-4 border-b border-border/50 bg-background/80 backdrop-blur-xl px-6 py-3">
      <Link to="/" className="shrink-0 text-xl font-bold tracking-tight bg-gradient-to-r from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))] bg-clip-text text-transparent">
        notemarket
      </Link>

      <div className="relative flex flex-1 max-w-md" ref={searchRef}>
        <form onSubmit={handleSearch} className="flex items-center w-full">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60 pointer-events-none" />
            <Input
              placeholder="Search threads, communities, users..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setShowSuggestions(true)}
              className="h-9 pl-9 pr-4 text-sm rounded-xl"
            />
          </div>
        </form>
        {showSuggestions && query.trim() && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1.5 rounded-xl border border-border/50 bg-background/95 backdrop-blur-xl py-1 shadow-lg animate-fade-in">
            <button
              onMouseDown={() => searchIn("")}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm hover:bg-muted/50 transition-colors"
            >
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span>Search &ldquo;<span className="font-medium">{query.trim()}</span>&rdquo; in threads</span>
            </button>
            <button
              onMouseDown={() => searchIn("c/")}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm hover:bg-muted/50 transition-colors"
            >
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span>Search &ldquo;<span className="font-medium">{query.trim()}</span>&rdquo; in communities</span>
            </button>
            <button
              onMouseDown={() => searchIn("u/")}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm hover:bg-muted/50 transition-colors"
            >
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span>Search &ldquo;<span className="font-medium">{query.trim()}</span>&rdquo; in users</span>
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggle}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted/50 transition-colors cursor-pointer"
          title={theme === "light" ? "Dark mode" : "Light mode"}
        >
          {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
        {!loading && user ? (
          <>
            <Link to="/communities/create">
              <Button variant="secondary" size="sm" className="rounded-xl">
                <MessageSquarePlus className="h-4 w-4" />
                Create
              </Button>
            </Link>
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setOpen(!open)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))] text-sm font-medium text-white shadow-sm hover:shadow-md transition-all cursor-pointer"
              >
                {user.username.charAt(0).toUpperCase()}
              </button>
              {open && (
                <div className="absolute right-0 top-full mt-1.5 w-44 rounded-xl border border-border/50 bg-background/95 backdrop-blur-xl py-1 shadow-lg animate-fade-in">
                  <div className="border-b border-border/50 px-4 py-2.5 text-xs text-muted-foreground">
                    {user.username}
                  </div>
                  <Link
                    to={`/profile/${user.uuid}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-muted/50 transition-colors"
                  >
                    <User className="h-4 w-4" />
                    Profile
                  </Link>
                  <Link
                    to="/saved"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-muted/50 transition-colors"
                  >
                    <Bookmark className="h-4 w-4" />
                    Saved
                  </Link>
                  {user.role === "Admin" && (
                    <Link
                      to="/admin"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-muted/50 transition-colors"
                    >
                      <Shield className="h-4 w-4" />
                      Admin
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-sm hover:bg-muted/50 transition-colors cursor-pointer text-destructive"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : !loading ? (
          <>
            <Link to="/login">
              <Button variant="ghost" size="sm" className="rounded-xl">Log in</Button>
            </Link>
            <Link to="/register">
              <Button variant="accent" size="sm" className="rounded-xl">Sign up</Button>
            </Link>
          </>
        ) : null}
      </div>
    </nav>
  )
}
