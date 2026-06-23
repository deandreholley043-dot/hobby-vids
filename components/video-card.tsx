import Image from "next/image"
import Link from "next/link"
import { Play } from "lucide-react"

interface VideoCardProps {
  video: {
    id: string
    title: string
    creator: string
    views: string
    uploadedAt: string
    duration: string
    thumbnail: string
    views_count?: number
    short_code?: string
  }
}

export function VideoCard({ video }: VideoCardProps) {
  const formatViews = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
    return count.toString()
  }

  const viewsDisplay = video.views_count ? formatViews(video.views_count) : video.views

  return (
    <Link href={`/v/${video.short_code || video.id}`} className="group block">
      <div className="space-y-3">
        <div className="relative aspect-video overflow-hidden rounded-md bg-muted">
          <Image
            src={video.thumbnail || "/placeholder.svg?height=720&width=1280&query=video thumbnail"}
            alt={video.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/30" />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
            <div className="rounded-full bg-white p-3">
              <Play className="h-6 w-6 fill-black text-black" />
            </div>
          </div>
          <div className="absolute bottom-2 right-2 rounded bg-black/75 px-2 py-0.5 text-xs text-white font-medium">
            {video.duration}
          </div>
        </div>

        <div className="space-y-1">
          <h3 className="line-clamp-2 font-medium leading-snug text-foreground">{video.title}</h3>
          <p className="text-sm text-muted-foreground">{video.creator}</p>
          <p className="text-xs text-muted-foreground">
            {viewsDisplay} views • {video.uploadedAt}
          </p>
        </div>
      </div>
    </Link>
  )
}
