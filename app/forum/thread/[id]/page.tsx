import { Header } from "@/components/header"
import { ThreadContent } from "@/components/thread-content"

export default function ThreadPage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <ThreadContent threadId={params.id} />
    </div>
  )
}
