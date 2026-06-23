import { Header } from "@/components/header"
import { VideosContent } from "@/components/videos-content"

export default function VideosPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <VideosContent />
    </div>
  )
}
