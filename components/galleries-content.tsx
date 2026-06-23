"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { PictureCard } from "@/components/picture-card"
import { Grid, Rss } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

const tabs = [
  { id: "home", label: "HOME" },
  { id: "newest", label: "NEWEST" },
  { id: "most-viewed", label: "MOST VIEWED" },
  { id: "favorites", label: "FAVORITES" },
  { id: "more", label: "MORE" },
]

// Mock data for preview when Supabase isn't configured
const mockGalleries = [
  {
    id: "1",
    title: "Urban Architecture Collection",
    creator: "James Chen",
    likes: "12.4K",
    uploadedAt: "1 day ago",
    thumbnail: "/modern-architecture-sunset-cityscape.jpg",
  },
  {
    id: "2",
    title: "Portrait Photography Series",
    creator: "Emma Wilson",
    likes: "8.2K",
    uploadedAt: "3 days ago",
    thumbnail: "/natural-light-portrait.png",
  },
  {
    id: "3",
    title: "Minimalist Interiors",
    creator: "Design Studio Co",
    likes: "15.1K",
    uploadedAt: "5 days ago",
    thumbnail: "/minimalist-white-interior.png",
  },
  {
    id: "4",
    title: "Wildlife Photography",
    creator: "Nature Lens",
    likes: "22.3K",
    uploadedAt: "2 days ago",
    thumbnail: "/wildlife-animal-nature-photography.jpg",
  },
  {
    id: "5",
    title: "Abstract Digital Art",
    creator: "Digital Art Lab",
    likes: "9.7K",
    uploadedAt: "1 week ago",
    thumbnail: "/abstract-colorful-gradient-art.jpg",
  },
  {
    id: "6",
    title: "Street Photography NYC",
    creator: "Urban Stories",
    likes: "18.5K",
    uploadedAt: "4 days ago",
    thumbnail: "/street-photography-new-york-city.jpg",
  },
  {
    id: "7",
    title: "Tokyo Night Lights",
    creator: "Asia Explorer",
    likes: "20.1K",
    uploadedAt: "6 days ago",
    thumbnail: "/tokyo-neon-lights-night-city.jpg",
  },
  {
    id: "8",
    title: "Futuristic Technology",
    creator: "Tech Vision",
    likes: "11.3K",
    uploadedAt: "3 days ago",
    thumbnail: "/futuristic-ai-technology-blue.jpg",
  },
]

export function GalleriesContent() {
  const [activeTab, setActiveTab] = useState("home")
  const [galleries, setGalleries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchGalleries() {
      const supabase = createBrowserClient()

      // If Supabase isn't configured, use mock data
      if (!supabase) {
        setGalleries(mockGalleries)
        setLoading(false)
        return
      }

      try {
        let query = supabase.from("pictures").select("*")

        // Apply filters based on active tab
        switch (activeTab) {
          case "newest":
            query = query.order("created_at", { ascending: false })
            break
          case "most-viewed":
            query = query.order("views", { ascending: false })
            break
          case "favorites":
            query = query.order("likes", { ascending: false })
            break
          default:
            query = query.order("created_at", { ascending: false })
        }

        const { data, error } = await query.limit(20)

        if (error) throw error

        // Transform data to match component props
        const transformedData = data?.map((item: any) => ({
          id: item.id,
          title: item.title || "Untitled",
          creator: item.user_id || "Anonymous",
          likes: item.likes?.toString() || "0",
          uploadedAt: new Date(item.created_at).toLocaleDateString(),
          thumbnail: item.file_url || "/placeholder.svg",
        }))

        setGalleries(transformedData || [])
      } catch (error) {
        console.error("Error fetching galleries:", error)
        // Fall back to mock data on error
        setGalleries(mockGalleries)
      } finally {
        setLoading(false)
      }
    }

    fetchGalleries()
  }, [activeTab])

  const handleRandomGallery = () => {
    const randomIndex = Math.floor(Math.random() * galleries.length)
    const randomGallery = galleries[randomIndex]
    window.location.href = `/picture/${randomGallery.id}`
  }

  return (
    <main className="min-h-screen bg-background pt-[108px]">
      {/* Hero Section */}
      <div className="border-b border-border bg-muted/20 px-4 py-8 text-center md:py-12">
        <h1 className="mb-3 text-3xl font-bold text-foreground md:text-4xl">Browse Galleries</h1>
        <p className="mx-auto max-w-3xl text-sm text-muted-foreground md:text-base">
          Explore curated collections of stunning images from talented creators around the world. Discover art,
          photography, and visual inspiration.
        </p>
      </div>

      {/* Tabs and Actions */}
      <div className="border-b border-border bg-background">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 py-4 md:flex-row">
          {/* Tabs - Scrollable on mobile */}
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

          {/* Action Buttons */}
          <div className="flex w-full items-center gap-2 md:w-auto">
            <Button
              variant="outline"
              onClick={handleRandomGallery}
              disabled={loading || galleries.length === 0}
              className="flex-1 md:flex-none bg-transparent"
            >
              <Grid className="mr-2 h-4 w-4" />
              RANDOM GALLERY
            </Button>
            <Button variant="ghost" size="icon">
              <Rss className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="container mx-auto px-4 py-6 md:py-8">
        <h2 className="mb-4 text-xl font-semibold text-foreground md:mb-6 md:text-2xl">
          {activeTab === "newest" && "Newest Galleries"}
          {activeTab === "most-viewed" && "Most Viewed Galleries"}
          {activeTab === "favorites" && "Favorite Galleries"}
          {activeTab === "home" && "Featured Galleries"}
          {activeTab === "more" && "More Galleries"}
        </h2>

        {/* Gallery Grid */}
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-[3/4] w-full rounded-md" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : galleries.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {galleries.map((gallery) => (
              <PictureCard key={gallery.id} picture={gallery} />
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">No galleries found</p>
          </div>
        )}
      </div>
    </main>
  )
}
