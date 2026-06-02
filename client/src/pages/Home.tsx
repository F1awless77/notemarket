import { useState, useRef, useEffect, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "../components/ui/input.tsx";
import { Button } from "../components/ui/button.tsx";
import { ThreadCard } from "../components/ThreadCard.tsx";
import { Search, Loader2 } from "lucide-react";
import { getFeed, type Thread } from "../api.ts";
import { useAuth } from "../lib/auth.tsx";

export function Home() {
  const { user, loading: authLoading } = useAuth();
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [feed, setFeed] = useState<Thread[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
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

  if (authLoading || feedLoading) {
    return (
      <div className="flex min-h-[calc(100vh-57px)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (user && feed.length > 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">Your feed</h1>
        <div className="flex flex-col gap-4">
          {feed.map((t) => (
            <ThreadCard
              key={t.uuid}
              uuid={t.uuid}
              title={t.title}
              content={t.content}
              username={t.username ?? ""}
              user_uuid={t.user_uuid ?? ""}
              community_name={t.community_name ?? ""}
              community_uuid={t.community_uuid ?? ""}
              created_at={t.created_at}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-57px)] flex-col items-center justify-center px-4">
      <h1 className="mb-2 text-5xl font-bold tracking-tight">notemarket</h1>
      <p className="mb-8 text-lg text-muted-foreground">
        Excel in your academic journey
      </p>
      <div className="relative w-full max-w-lg" ref={searchRef}>
        <form onSubmit={handleSubmit} className="flex w-full">
          <Input
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            className="h-12 flex-1 rounded-r-none text-base"
          />
          <Button type="submit" size="lg" className="h-12 rounded-l-none">
            <Search className="h-5 w-5" />
            Search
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
    </div>
  );
}
