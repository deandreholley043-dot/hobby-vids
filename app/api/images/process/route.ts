import { createClient } from "@supabase/supabase-js"
import sharp from "sharp"
import { NextResponse } from "next/server"

// Platform-generated size variants (width in px)
const SIZE_VARIANTS = [150, 300, 400, 720, 1080, 1280, 1920, 2560, 3840] as const

// Compression targets per format
const COMPRESSION = {
  jpeg: { quality: 78 },   // 70-85% range, using 78 as sweet spot
  webp: { quality: 72 },   // 60-80% range, using 72 as sweet spot
  png: { compressionLevel: 9, effort: 10 }, // lossless but optimized
}

export async function POST(request: Request) {
  try {
    const { imageUrl, pictureId, userId, originalFormat } = await request.json()

    if (!imageUrl || !pictureId || !userId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    )

    // Fetch the original image from Supabase storage
    const imageResponse = await fetch(imageUrl)
    if (!imageResponse.ok) {
      return NextResponse.json({ error: "Failed to fetch original image" }, { status: 400 })
    }

    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer())
    const metadata = await sharp(imageBuffer).metadata()
    const originalWidth = metadata.width || 0
    const originalHeight = metadata.height || 0
    const detectedFormat = metadata.format || "jpeg"

    // Only generate variants for sizes smaller than the original
    const applicableSizes = SIZE_VARIANTS.filter((w) => w < originalWidth)

    const variants: Record<string, { url: string; width: number; height: number; format: string; size: number }> = {}

    // Generate WebP variants for each applicable size
    for (const targetWidth of applicableSizes) {
      const resized = sharp(imageBuffer)
        .resize(targetWidth, null, {
          fit: "inside",
          withoutEnlargement: true,
        })

      // Generate WebP variant (primary delivery format)
      const webpBuffer = await resized.clone().webp({ quality: COMPRESSION.webp.quality }).toBuffer()
      const webpPath = `processed/${userId}/${pictureId}/w${targetWidth}.webp`

      const { error: webpUploadError } = await supabase.storage
        .from("media")
        .upload(webpPath, webpBuffer, {
          contentType: "image/webp",
          upsert: true,
        })

      if (!webpUploadError) {
        const { data: { publicUrl } } = supabase.storage.from("media").getPublicUrl(webpPath)
        variants[`w${targetWidth}_webp`] = {
          url: publicUrl,
          width: targetWidth,
          height: Math.round((targetWidth / originalWidth) * originalHeight),
          format: "webp",
          size: webpBuffer.length,
        }
      }

      // Also generate format-matched variant (JPEG or PNG) for fallback
      let fallbackBuffer: Buffer
      let fallbackContentType: string
      let fallbackExt: string

      if (detectedFormat === "png" || originalFormat === "png") {
        fallbackBuffer = await resized.clone().png({
          compressionLevel: COMPRESSION.png.compressionLevel,
          effort: COMPRESSION.png.effort,
        }).toBuffer()
        fallbackContentType = "image/png"
        fallbackExt = "png"
      } else {
        fallbackBuffer = await resized.clone().jpeg({
          quality: COMPRESSION.jpeg.quality,
          mozjpeg: true,
        }).toBuffer()
        fallbackContentType = "image/jpeg"
        fallbackExt = "jpg"
      }

      const fallbackPath = `processed/${userId}/${pictureId}/w${targetWidth}.${fallbackExt}`
      const { error: fallbackUploadError } = await supabase.storage
        .from("media")
        .upload(fallbackPath, fallbackBuffer, {
          contentType: fallbackContentType,
          upsert: true,
        })

      if (!fallbackUploadError) {
        const { data: { publicUrl } } = supabase.storage.from("media").getPublicUrl(fallbackPath)
        variants[`w${targetWidth}_${fallbackExt}`] = {
          url: publicUrl,
          width: targetWidth,
          height: Math.round((targetWidth / originalWidth) * originalHeight),
          format: fallbackExt,
          size: fallbackBuffer.length,
        }
      }
    }

    // Generate thumbnail (150px WebP, always created)
    const thumbBuffer = await sharp(imageBuffer)
      .resize(150, 150, { fit: "cover", position: "centre" })
      .webp({ quality: COMPRESSION.webp.quality })
      .toBuffer()

    const thumbPath = `processed/${userId}/${pictureId}/thumb.webp`
    const { error: thumbUploadError } = await supabase.storage
      .from("media")
      .upload(thumbPath, thumbBuffer, {
        contentType: "image/webp",
        upsert: true,
      })

    let thumbnailUrl = null
    if (!thumbUploadError) {
      const { data: { publicUrl } } = supabase.storage.from("media").getPublicUrl(thumbPath)
      thumbnailUrl = publicUrl
    }

    // Compress the original too (keep original dimensions, optimize file size)
    let compressedOriginalUrl = imageUrl
    const compressedOriginal = sharp(imageBuffer).resize(originalWidth, originalHeight, { fit: "inside" })

    const compressedWebp = await compressedOriginal.clone().webp({ quality: COMPRESSION.webp.quality }).toBuffer()
    const compressedPath = `processed/${userId}/${pictureId}/original.webp`
    const { error: compressedError } = await supabase.storage
      .from("media")
      .upload(compressedPath, compressedWebp, {
        contentType: "image/webp",
        upsert: true,
      })

    if (!compressedError) {
      const { data: { publicUrl } } = supabase.storage.from("media").getPublicUrl(compressedPath)
      compressedOriginalUrl = publicUrl
      variants["original_webp"] = {
        url: publicUrl,
        width: originalWidth,
        height: originalHeight,
        format: "webp",
        size: compressedWebp.length,
      }
    }

    // Update the pictures record with metadata and variants
    const { error: updateError } = await supabase
      .from("pictures")
      .update({
        thumbnail_url: thumbnailUrl,
        width: originalWidth,
        height: originalHeight,
        original_format: detectedFormat,
        variants,
      })
      .eq("id", pictureId)

    if (updateError) {
      console.error("Failed to update picture record:", updateError)
      return NextResponse.json({ error: "Failed to update picture record" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      thumbnailUrl,
      width: originalWidth,
      height: originalHeight,
      variantCount: Object.keys(variants).length,
      variants,
    })
  } catch (error: any) {
    console.error("Image processing error:", error)
    return NextResponse.json({ error: error.message || "Image processing failed" }, { status: 500 })
  }
}
