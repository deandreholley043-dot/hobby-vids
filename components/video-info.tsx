import { Eye, Calendar } from "lucide-react"

interface VideoInfoProps {
  video: {
    title: string
    description?: string
    creator_username: string
    views: number
    created_at: string
  }
}

export function VideoInfo({ video }: VideoInfoProps) {
  return (
    <div className="mt-6 space-y-4">
      <h1 className="text-3xl font-bold text-foreground">{video.title}</h1>

      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Eye className="h-4 w-4" />
          <span>{video.views.toLocaleString()} views</span>
        </div>
        <div className="flex items-center gap-1">
          <Calendar className="h-4 w-4" />
          <span>{new Date(video.created_at).toLocaleDateString()}</span>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        <p className="text-sm font-medium text-foreground">Uploaded by</p>
        <p className="text-lg text-primary">{video.creator_username}</p>
      </div>

      {video.description && (
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm text-foreground">{video.description}</p>
        </div>
      )}
    </div>
  )
}
