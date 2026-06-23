import Image from "next/image"
import Link from "next/link"
import { Heart, Download } from "lucide-react"
import { getThumbnailUrl, getImageSrcSet, getImageSizes, type PictureWithVariants } from "@/lib/utils/responsive-image"

interface PictureCardProps {
  picture: {
    id: string
    title: string
    creator: string
    likes: string
    uploadedAt: string
    thumbnail: string
    views_count?: number
    likes_count?: number
    short_code?: string
    // Responsive image fields
    url?: string
    thumbnail_url?: string | null
    variants?: { [key: string]: string } | null
    width?: number | null
    height?: number | null
  }
}

export function PictureCard({ picture }: PictureCardProps) {
  const formatCount = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
    return count.toString()
  }

  const likesDisplay = picture.likes_count ? formatCount(picture.likes_count) : picture.likes
  const viewsDisplay = picture.views_count ? formatCount(picture.views_count) : "0"

  // Build responsive image data
  const pictureData: PictureWithVariants = {
    url: picture.url || picture.thumbnail,
    thumbnail_url: picture.thumbnail_url,
    variants: picture.variants,
    width: picture.width,
    height: picture.height,
  }

  const thumbnailUrl = getThumbnailUrl(pictureData)
  const srcSet = getImageSrcSet(pictureData)
  const sizes = getImageSizes("card")

  return (
    <Link href={`/p/${picture.short_code || picture.id}`} className="group block">
      <div className="space-y-3">
        <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-muted">
          {srcSet ? (
            // Use native img with srcset for responsive loading
            <img
              src={thumbnailUrl}
              srcSet={srcSet}
              sizes={sizes}
              alt={picture.title}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            // Fall back to Next.js Image for non-processed images
            <Image
              src={thumbnailUrl || "/placeholder.svg"}
              alt={picture.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" />
          <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 transition-opacity group-hover:opacity-100">
            <button className="rounded-full bg-white p-3 hover:bg-gray-100">
              <Heart className="h-5 w-5 text-black" />
            </button>
            <button className="rounded-full bg-white p-3 hover:bg-gray-100">
              <Download className="h-5 w-5 text-black" />
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <h3 className="line-clamp-2 font-medium leading-snug text-foreground">{picture.title}</h3>
          <p className="text-sm text-muted-foreground">{picture.creator}</p>
          <p className="text-xs text-muted-foreground">
            {viewsDisplay} views • {likesDisplay} likes • {picture.uploadedAt}
          </p>
        </div>
      </div>
    </Link>
  )
}
