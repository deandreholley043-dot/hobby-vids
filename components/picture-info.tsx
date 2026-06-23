import { Heart, Calendar } from "lucide-react"

interface PictureInfoProps {
  picture: {
    title: string
    description?: string
    creator_username: string
    likes: number
    created_at: string
  }
}

export function PictureInfo({ picture }: PictureInfoProps) {
  return (
    <div className="mt-6 space-y-4">
      <h1 className="text-3xl font-bold text-foreground">{picture.title}</h1>

      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Heart className="h-4 w-4" />
          <span>{picture.likes.toLocaleString()} likes</span>
        </div>
        <div className="flex items-center gap-1">
          <Calendar className="h-4 w-4" />
          <span>{new Date(picture.created_at).toLocaleDateString()}</span>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        <p className="text-sm font-medium text-foreground">Uploaded by</p>
        <p className="text-lg text-primary">{picture.creator_username}</p>
      </div>

      {picture.description && (
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm text-foreground">{picture.description}</p>
        </div>
      )}
    </div>
  )
}
