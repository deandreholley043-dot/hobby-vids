import Image from "next/image"
import { getResponsiveImageUrl, getImageSrcSet, getImageSizes, type PictureWithVariants } from "@/lib/utils/responsive-image"

interface PictureViewerProps {
  picture: {
    id: string
    title: string
    image_url?: string
    url?: string
    thumbnail_url?: string | null
    variants?: { [key: string]: string } | null
    width?: number | null
    height?: number | null
  }
}

export function PictureViewer({ picture }: PictureViewerProps) {
  // Build responsive image data
  const pictureData: PictureWithVariants = {
    url: picture.url || picture.image_url || "",
    thumbnail_url: picture.thumbnail_url,
    variants: picture.variants,
    width: picture.width,
    height: picture.height,
  }

  const viewerUrl = getResponsiveImageUrl(pictureData, "qhd") // 1920px for viewer
  const srcSet = getImageSrcSet(pictureData)
  const sizes = getImageSizes("viewer")

  // Calculate aspect ratio if dimensions are known
  const aspectRatio = picture.width && picture.height 
    ? picture.width / picture.height 
    : 4 / 3

  return (
    <div className="relative mx-auto max-w-4xl overflow-hidden rounded-lg">
      {srcSet ? (
        // Use native img with srcset for responsive loading
        <img
          src={viewerUrl}
          srcSet={srcSet}
          sizes={sizes}
          alt={picture.title}
          className="h-auto w-full object-contain"
          style={{ aspectRatio }}
        />
      ) : (
        // Fall back to Next.js Image for non-processed images
        <Image
          src={picture.image_url || picture.url || "/placeholder.svg"}
          alt={picture.title}
          width={1200}
          height={Math.round(1200 / aspectRatio)}
          className="h-auto w-full object-contain"
          priority
        />
      )}
    </div>
  )
}
