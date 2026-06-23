import { VideoCard } from "@/components/video-card"
import { Skeleton } from "@/components/ui/skeleton"

interface VideoGridProps {
  videos: any[]
  loading: boolean
}

export function VideoGrid({ videos, loading }: VideoGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-video w-full rounded-md" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    )
  }

  if (videos.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No videos found</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {videos.map((video) => (
        <VideoCard
          key={video.id}
          video={{
            id: video.id,
            title: video.title,
            creator: video.user?.username || "Anonymous",
            views: `${video.views_count || 0}`,
            views_count: video.views_count || 0,
            uploadedAt: new Date(video.created_at).toLocaleDateString(),
            duration: video.duration ? `${Math.floor(video.duration / 60)}:${String(video.duration % 60).padStart(2, "0")}` : "0:00",
            thumbnail: video.thumbnail_url || "/placeholder.svg",
            short_code: video.short_code,
          }}
        />
      ))}
    </div>
  )
}
