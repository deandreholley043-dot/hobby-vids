import type { Metadata } from "next"
import { Header } from "@/components/header"
import { createBrowserClient } from "@/lib/supabase/client"
import { PictureViewer } from "@/components/picture-viewer"
import { PictureInfo } from "@/components/picture-info"

export async function generateMetadata({ params }: { params: { code: string } }): Promise<Metadata> {
  const supabase = createBrowserClient()

  if (supabase) {
    const { data: picture } = await supabase.from("pictures").select("*").eq("short_code", params.code).single()

    if (picture) {
      return {
        title: `${picture.title} - HobbyVids`,
        description: picture.description || `View ${picture.title} on HobbyVids`,
        openGraph: {
          title: picture.title,
          description: picture.description,
          type: "article",
          url: `https://hobbyvids.com/p/${params.code}`,
          images: [{ url: picture.image_url }],
        },
        twitter: {
          card: "summary_large_image",
          title: picture.title,
          description: picture.description,
          images: [picture.image_url],
        },
      }
    }
  }

  return {
    title: "Picture - HobbyVids",
    description: "View pictures on HobbyVids",
  }
}

export default async function PicturePage({ params }: { params: { code: string } }) {
  const supabase = createBrowserClient()
  let picture = null

  if (supabase) {
    const { data } = await supabase.from("pictures").select("*").eq("short_code", params.code).single()
    picture = data

    if (picture) {
      await supabase
        .from("pictures")
        .update({ views_count: (picture.views_count || 0) + 1 })
        .eq("id", picture.id)
      picture.views_count = (picture.views_count || 0) + 1
    }
  }

  // Mock data fallback
  if (!picture) {
    picture = {
      id: params.code,
      short_code: params.code,
      title: "Sample Picture",
      description: "This is a sample picture description",
      image_url: "/placeholder.svg",
      creator_username: "creator",
      views_count: 100,
      likes_count: 50,
      created_at: new Date().toISOString(),
    }
  }

  const imageStructuredData = {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    name: picture.title,
    description: picture.description,
    contentUrl: picture.image_url,
    uploadDate: picture.created_at,
    author: {
      "@type": "Person",
      name: picture.creator_username,
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(imageStructuredData) }} />
      <Header />
      <main className="container mx-auto px-4 py-8">
        <PictureViewer picture={picture} />
        <PictureInfo picture={picture} />
      </main>
    </>
  )
}
