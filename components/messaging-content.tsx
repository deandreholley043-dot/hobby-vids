"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { ConversationList } from "./conversation-list"
import { MessageThread } from "./message-thread"
import { NewConversationDialog } from "./new-conversation-dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export function MessagingContent() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [showNewConversation, setShowNewConversation] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push("/auth/login")
        return
      }
      setUser(data.user)
    })
  }, [router])

  const handleConversationCreated = (conversationId: string) => {
    setSelectedConversation(conversationId)
    setShowNewConversation(false)
    setRefreshKey((prev) => prev + 1)
  }

  if (!user) {
    return <div className="container mx-auto px-4 py-12 text-center">Loading...</div>
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="flex gap-4 h-[calc(100vh-200px)]">
        {/* Conversations List */}
        <div className="w-80 border-r border-border pr-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Messages</h2>
            <Button size="icon" onClick={() => setShowNewConversation(true)} className="bg-red-600 hover:bg-red-700">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <ConversationList
            key={refreshKey}
            userId={user.id}
            selectedId={selectedConversation}
            onSelect={setSelectedConversation}
          />
        </div>

        {/* Message Thread */}
        <div className="flex-1">
          {selectedConversation ? (
            <MessageThread conversationId={selectedConversation} userId={user.id} />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              Select a conversation to start messaging
            </div>
          )}
        </div>
      </div>

      {showNewConversation && (
        <NewConversationDialog
          userId={user.id}
          onClose={() => setShowNewConversation(false)}
          onSuccess={handleConversationCreated}
        />
      )}
    </main>
  )
}
