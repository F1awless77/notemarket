import { useState, useRef, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "./ui/button.tsx"
import { MessageSquarePlus, LogOut } from "lucide-react"
import { useAuth } from "../lib/auth.tsx"

export function Navbar() {
  const { user, loading, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  async function handleLogout() {
    await logout()
    navigate("/")
  }

  return (
    <nav className="flex items-center justify-between border-b border-border px-6 py-3">
      <Link to="/" className="text-xl font-bold tracking-tight">
        notemarket
      </Link>
      <div className="flex items-center gap-2">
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
