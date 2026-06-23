import type { Metadata } from "next"
import { Header } from "@/components/header"
import { createBrowserClient } from "@/lib/supabase/client"
import { VideoPlayer } from "@/components/video-player"
import { VideoInfo } from "@/components/video-info"

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const supabase = createBrowserClient()

  if (supabase) {
    const { data: video } = await supabase.from("videos").select("*").eq("id", params.id).single()

    if (video) {
      return {
        title: `${video.title} - HobbyVids`,
        description: video.description || `Watch ${video.title} on HobbyVids`,
        openGraph: {
          title: video.title,
          description: video.description,
          type: "video.other",
          url: `https://hobbyvids.com/video/${params.id}`,
          images: [{ url: video.thumbnail_url }],
        },
        twitter: {
          card: "player",
          title: video.title,
          description: video.description,
          images: [video.thumbnail_url],
        },
      }
    }
  }

  return {
    title: "Video - HobbyVids",
    description: "Watch videos on HobbyVids",
  }
}

export default async function VideoPage({ params }: { params: { id: string } }) {
  const supabase = createBrowserClient()
  let video = null

  if (supabase) {
    const { data } = await supabase.from("videos").select("*").eq("id", params.id).single()
    video = data
  }

  // Mock data fallback
  if (!video) {
    video = {
      id: params.id,
      title: "Sample Video",
      description: "This is a sample video description",
      video_url: "/placeholder.svg",
      thumbnail_url: "/video-thumbnail.png",
      creator_username: "creator",
      views: 1000,
      created_at: new Date().toISOString(),
      duration: "10:30",
    }
  }

  const videoStructuredData = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    description: video.description,
    thumbnailUrl: video.thumbnail_url,
    uploadDate: video.created_at,
    duration: `PT${video.duration}`,
    contentUrl: video.video_url,
    embedUrl: `https://hobbyvids.com/video/${params.id}`,
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(videoStructuredData) }} />
      <Header />
      <main className="container mx-auto px-4 py-8">
        <VideoPlayer video={video} />
        <VideoInfo video={video} />
      </main>
    </>
  )
}
