"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { VideoGrid } from "@/components/video-grid"
import { Rss, Film } from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Skeleton } from "@/components/ui/skeleton"

type FilterType = "home" | "newest" | "watching" | "favorites" | "most_viewed"

const mockVideos = [
  {
    id: "1",
    title: "Sample Video 1",
    thumbnail_url: "/video-thumbnail.png",
    view_count: 1250,
    created_at: new Date().toISOString(),
    duration: "10:35",
    user: { username: "creator1", avatar_url: null },
  },
  {
    id: "2",
    title: "Sample Video 2",
    thumbnail_url: "/video-thumbnail.png",
    view_count: 980,
    created_at: new Date().toISOString(),
    duration: "8:20",
    user: { username: "creator2", avatar_url: null },
  },
  {
    id: "3",
    title: "Sample Video 3",
    thumbnail_url: "/video-thumbnail.png",
    view_count: 2100,
    created_at: new Date().toISOString(),
    duration: "15:42",
    user: { username: "creator3", avatar_url: null },
  },
]

const tabs = [
  { id: "home", label: "HOME" },
  { id: "newest", label: "NEWEST" },
  { id: "watching", label: "BEING WATCHED NOW" },
  { id: "favorites", label: "FAVORITES" },
  { id: "most_viewed", label: "MOST VIEWED" },
  { id: "more", label: "MORE" },
]

export function VideosContent() {
  const [activeTab, setActiveTab] = useState("home")
  const [videos, setVideos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadVideos()
  }, [activeTab])

  async function loadVideos() {
    setLoading(true)
    const supabase = createBrowserClient()

    if (!supabase) {
      setVideos(mockVideos)
      setLoading(false)
      return
    }

    let query = supabase
      .from("videos")
      .select(`
        *,
        user:user_profiles(username, avatar_url)
      `)
      .eq("is_public", true)

    switch (activeTab) {
      case "newest":
        query = query.order("created_at", { ascending: false })
        break
      case "most_viewed":
        query = query.order("views_count", { ascending: false })
        break
      case "watching":
        query = query.order("updated_at", { ascending: false })
        break
      case "favorites":
        query = query.order("likes_count", { ascending: false })
        break
      default:
        query = query.order("created_at", { ascending: false })
    }

    const { data } = await query.limit(24)
    setVideos(data || [])
    setLoading(false)
  }

  function handleRandomVideo() {
    if (videos.length > 0) {
      const randomVideo = videos[Math.floor(Math.random() * videos.length)]
      window.location.href = `/video/${randomVideo.id}`
    }
  }

  return (
    <main className="min-h-screen bg-background pt-[108px]">
      <div className="border-b border-border bg-muted/20 px-4 py-8 text-center md:py-12">
        <h1 className="mb-3 text-3xl font-bold text-foreground md:text-4xl">Find Videos</h1>
        <p className="mx-auto max-w-3xl text-sm text-muted-foreground md:text-base">
          Open your mind, expand your horizons, find your new favorite passion, plus some you would never dream of!
        </p>
      </div>

      <div className="border-b border-border bg-background">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 py-4 md:flex-row">
          <div className="flex w-full items-center gap-1 overflow-x-auto md:w-auto md:gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap border-b-2 px-3 py-2 text-xs font-medium transition-colors md:px-4 md:text-sm ${
                  activeTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex w-full items-center gap-2 md:w-auto">
            <Button
              variant="outline"
              onClick={handleRandomVideo}
              disabled={loading || videos.length === 0}
              className="flex-1 md:flex-none bg-transparent"
            >
              <Film className="mr-2 h-4 w-4" />
              RANDOM VIDEO
            </Button>
            <Button variant="ghost" size="icon">
              <Rss className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 md:py-8">
        <h2 className="mb-4 text-xl font-semibold text-foreground md:mb-6 md:text-2xl">
          {activeTab === "newest" && "Newest Videos"}
          {activeTab === "most_viewed" && "Most Viewed Videos"}
          {activeTab === "watching" && "Being Watched Now"}
          {activeTab === "favorites" && "Favorite Videos"}
          {activeTab === "home" && "Most Recent Videos"}
          {activeTab === "more" && "More Videos"}
        </h2>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-video w-full rounded-md" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <VideoGrid videos={videos} loading={false} />
        )}
      </div>
    </main>
  )
}
