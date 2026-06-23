import { NextResponse } from "next/server"
import { createBrowserClient } from "@/lib/supabase/client"

export async function GET() {
  const baseUrl = "https://hobbyvids.com"
  const supabase = createBrowserClient()

  let videos: any[] = []
  let pictures: any[] = []

  if (supabase) {
    const { data: videosData } = await supabase.from("videos").select("short_code, updated_at").eq("is_public", true)
    videos = videosData || []

    const { data: picturesData } = await supabase
      .from("pictures")
      .select("short_code, updated_at")
      .eq("is_public", true)
    pictures = picturesData || []
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/videos</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/galleries</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/groups</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>
  ${videos
    .map(
      (video) => `
  <url>
    <loc>${baseUrl}/v/${video.short_code}</loc>
    <lastmod>${new Date(video.updated_at).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`,
    )
    .join("")}
  ${pictures
    .map(
      (picture) => `
  <url>
    <loc>${baseUrl}/p/${picture.short_code}</loc>
    <lastmod>${new Date(picture.updated_at).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`,
    )
    .join("")}
</urlset>`

  return new NextResponse(sitemap, {
    headers: {
      "Content-Type": "application/xml",
    },
  })
}
