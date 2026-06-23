import { Header } from "@/components/header"
import { MessagingContent } from "@/components/messaging-content"

export default function ChatPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <MessagingContent />
    </div>
  )
}
