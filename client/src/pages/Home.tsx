import { useState, useRef, useEffect, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Input } from "../components/ui/input.tsx";
import { Button } from "../components/ui/button.tsx";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/card.tsx";
import { ThreadCard } from "../components/ThreadCard.tsx";
import { Search, Loader2, Bookmark, MessageSquarePlus, Hash, Inbox } from "lucide-react";
import { getFeed, getFollowedCommunities, type Thread, type Community } from "../api.ts";
import { useAuth } from "../lib/auth.tsx";

function FeedSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-border bg-card shadow-sm animate-pulse-soft">
          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="skeleton h-5 w-20" />
              <div className="skeleton h-4 w-12" />
            </div>
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-2/3" />
            <div className="flex items-center gap-3 pt-1">
              <div className="skeleton h-5 w-5 rounded-full" />
              <div className="skeleton h-3 w-24" />
              <div className="skeleton h-3 w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function Home() {
  const { user, loading: authLoading } = useAuth();
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [feed, setFeed] = useState<Thread[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [communities, setCommunities] = useState<Community[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!authLoading && user) {
      getFeed()
        .then(setFeed)
        .catch(() => setFeed([]))
        .finally(() => setFeedLoading(false));
      getFollowedCommunities(user.id).then(setCommunities).catch(() => {});
    } else if (!authLoading && !user) {
      setFeedLoading(false);
    }
  }, [authLoading, user]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/results?q=${encodeURIComponent(trimmed)}`);
    setShowSuggestions(false);
  }

  function searchIn(prefix: string) {
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/results?q=${encodeURIComponent(prefix + trimmed)}`);
    setQuery("");
    setShowSuggestions(false);
  }

  function Sidebar() {
    return (
      <aside className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-1.5">
            <Link to="/communities/create">
              <Button variant="ghost" size="sm" className="w-full justify-start rounded-lg">
                <MessageSquarePlus className="h-4 w-4" />
                Create community
              </Button>
            </Link>
            <Link to="/saved">
              <Button variant="ghost" size="sm" className="w-full justify-start rounded-lg">
                <Bookmark className="h-4 w-4" />
                Saved threads
              </Button>
            </Link>
          </CardContent>
        </Card>

        {communities.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">My Communities</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-1">
              {communities.slice(0, 8).map((c) => (
                <Link
                  key={c.uuid}
                  to={`/community/${c.uuid}`}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted/50 transition-colors"
                >
                  {c.picture ? (
                    <img src={c.picture} alt="" className="h-6 w-6 rounded object-cover" />
                  ) : (
                    <div className="flex h-6 w-6 items-center justify-center rounded bg-primary/10 text-xs font-bold text-primary">
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="truncate">{c.name}</span>
                </Link>
              ))}
              {communities.length > 8 && (
                <p className="px-3 pt-1 text-xs text-muted-foreground">+{communities.length - 8} more</p>
              )}
            </CardContent>
          </Card>
        )}
      </aside>
    )
  }

  if (authLoading) {
    return (
      <div className="flex min-h-[calc(100vh-57px)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative flex min-h-[calc(100vh-57px)] flex-col items-center justify-center px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[hsl(var(--primary)/0.08)] via-[hsl(var(--secondary)/0.04)] to-transparent pointer-events-none" />
        <div className="relative animate-fade-in text-center">
          <h1 className="mb-3 text-6xl font-bold tracking-tight bg-gradient-to-r from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))] bg-clip-text text-transparent">
            notemarket
          </h1>
          <p className="mb-10 text-lg text-muted-foreground">
            Excel in your academic journey
          </p>
          <div className="relative w-full max-w-lg mx-auto" ref={searchRef}>
            <form onSubmit={handleSubmit} className="flex w-full">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/60 pointer-events-none" />
                <Input
                  placeholder="Search threads, communities, users..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => setShowSuggestions(true)}
                  className="h-14 pl-12 pr-4 text-base rounded-l-xl rounded-r-none border-r-0"
                />
              </div>
              <Button type="submit" size="lg" className="h-14 rounded-l-none rounded-r-xl px-6">
                <Search className="h-5 w-5" />
                Search
              </Button>
            </form>
            {showSuggestions && query.trim() && (
              <div className="absolute left-0 right-0 top-full z-50 mt-2 rounded-xl border border-border/50 bg-background/95 backdrop-blur-xl py-1 shadow-lg animate-fade-in">
                <button
                  onMouseDown={() => searchIn("")}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-muted/50 transition-colors"
                >
                  <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span>Search &ldquo;<span className="font-medium">{query.trim()}</span>&rdquo; in threads</span>
                </button>
                <button
                  onMouseDown={() => searchIn("c/")}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-muted/50 transition-colors"
                >
                  <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span>Search &ldquo;<span className="font-medium">{query.trim()}</span>&rdquo; in communities</span>
                </button>
                <button
                  onMouseDown={() => searchIn("u/")}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-muted/50 transition-colors"
                >
                  <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span>Search &ldquo;<span className="font-medium">{query.trim()}</span>&rdquo; in users</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Your Feed</h1>
        <div className="mt-2 h-1 w-12 rounded-full bg-gradient-to-r from-[hsl(var(--primary))] via-[hsl(var(--secondary))] to-[hsl(var(--accent))]" />
        <p className="text-sm text-muted-foreground mt-2">
          Latest threads from across the platform
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
        <main>
          {feedLoading ? (
            <FeedSkeleton />
          ) : feed.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[hsl(var(--primary)/0.1)] to-[hsl(var(--secondary)/0.1)] mb-5 ring-1 ring-primary/10">
                <Inbox className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-1">No threads yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Threads from communities you follow will appear here. Try following some communities or create your own!
              </p>
              <div className="mt-5 flex gap-3">
                <Link to="/communities/create">
                  <Button size="sm" className="rounded-xl">
                    <Hash className="h-4 w-4" />
                    Create community
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {feed.map((t, i) => (
                <div key={t.uuid} className="animate-fade-in-up" style={{ animationDelay: `${i * 50}ms` }}>
                  <ThreadCard
                    uuid={t.uuid}
                    title={t.title}
                    content={t.content}
                    username={t.username ?? ""}
                    user_uuid={t.user_uuid ?? ""}
                    community_name={t.community_name ?? ""}
                    community_uuid={t.community_uuid ?? ""}
                    created_at={t.created_at}
                    image={t.image}
                    status={t.status}
                  />
                </div>
              ))}
            </div>
          )}
        </main>

        <Sidebar />
      </div>
    </div>
  );
}
