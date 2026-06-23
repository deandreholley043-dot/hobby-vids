import type { Metadata } from "next"
import { Header } from "@/components/header"
import { createBrowserClient } from "@/lib/supabase/client"
import { PictureViewer } from "@/components/picture-viewer"
import { PictureInfo } from "@/components/picture-info"

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const supabase = createBrowserClient()

  if (supabase) {
    const { data: picture } = await supabase.from("pictures").select("*").eq("id", params.id).single()

    if (picture) {
      return {
        title: `${picture.title} - HobbyVids`,
        description: picture.description || `View ${picture.title} on HobbyVids`,
        openGraph: {
          title: picture.title,
          description: picture.description,
          type: "article",
          url: `https://hobbyvids.com/picture/${params.id}`,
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

export default async function PicturePage({ params }: { params: { id: string } }) {
  const supabase = createBrowserClient()
  let picture = null

  if (supabase) {
    const { data } = await supabase.from("pictures").select("*").eq("id", params.id).single()
    picture = data
  }

  // Mock data fallback
  if (!picture) {
    picture = {
      id: params.id,
      title: "Sample Picture",
      description: "This is a sample picture description",
      image_url: "/placeholder.svg",
      creator_username: "creator",
      likes: 100,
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
