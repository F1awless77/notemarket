import { useState, useRef, useEffect, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "./ui/button.tsx"
import { Input } from "./ui/input.tsx"
import { MessageSquarePlus, LogOut, Sun, Moon, Search, User, Shield } from "lucide-react"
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
    <nav className="flex items-center justify-between gap-4 border-b border-border px-6 py-3">
      <Link to="/" className="shrink-0 text-xl font-bold tracking-tight">
        notemarket
      </Link>

      <div className="relative flex flex-1 max-w-md" ref={searchRef}>
        <form onSubmit={handleSearch} className="flex items-center w-full">
          <Input
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            className="h-8 rounded-r-none text-sm"
          />
          <Button type="submit" size="sm" variant="ghost" className="h-8 rounded-l-none border border-l-0 border-border">
            <Search className="h-4 w-4" />
          </Button>
        </form>
        {showSuggestions && query.trim() && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-md border border-border bg-background py-1 shadow-lg">
            <button
              onMouseDown={() => searchIn("")}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
            >
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              Search &ldquo;<span className="font-medium">{query.trim()}</span>&rdquo; in threads
            </button>
            <button
              onMouseDown={() => searchIn("c/")}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
            >
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              Search &ldquo;<span className="font-medium">{query.trim()}</span>&rdquo; in communities
            </button>
            <button
              onMouseDown={() => searchIn("u/")}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
            >
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              Search &ldquo;<span className="font-medium">{query.trim()}</span>&rdquo; in users
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggle}
          className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted cursor-pointer"
          title={theme === "light" ? "Dark mode" : "Light mode"}
        >
          {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
        {!loading && user ? (
          <>
            <Link to="/communities/create">
              <Button variant="outline" size="sm">
                <MessageSquarePlus className="h-4 w-4" />
                Create
              </Button>
            </Link>
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setOpen(!open)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary hover:bg-primary/20 cursor-pointer"
              >
                {user.username.charAt(0).toUpperCase()}
              </button>
              {open && (
                <div className="absolute right-0 top-full mt-1 w-44 rounded-md border border-border bg-background py-1 shadow-lg">
                  <div className="border-b border-border px-3 py-2 text-xs text-muted-foreground">
                    {user.username}
                  </div>
                  <Link
                    to={`/profile/${user.uuid}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
                  >
                    <User className="h-4 w-4" />
                    Profile
                  </Link>
                  {user.role === "Admin" && (
                    <Link
                      to="/admin"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
                    >
                      <Shield className="h-4 w-4" />
                      Admin
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted cursor-pointer"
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
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link to="/register">
              <Button size="sm">Sign up</Button>
            </Link>
          </>
        ) : null}
      </div>
    </nav>
  )
}
