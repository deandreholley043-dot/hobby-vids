"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"

interface ConversationListProps {
  userId: string
  selectedId: string | null
  onSelect: (id: string) => void
}

export function ConversationList({ userId, selectedId, onSelect }: ConversationListProps) {
  const [conversations, setConversations] = useState<any[]>([])

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    const loadConversations = async () => {
      const { data } = await supabase
        .from("conversation_participants")
        .select(
          `
          conversation_id,
          conversations (
            id,
            updated_at
          )
        `,
        )
        .eq("user_id", userId)

      if (data) {
        const convIds = data.map((d: any) => d.conversation_id)

        // Get other participants and last message for each conversation
        const conversationsWithDetails = await Promise.all(
          convIds.map(async (convId: string) => {
            // Get other participant
            const { data: participants } = await supabase
              .from("conversation_participants")
              .select("user_id, user_profiles(username, avatar_url)")
              .eq("conversation_id", convId)
              .neq("user_id", userId)

            // Get last message
            const { data: lastMessage } = await supabase
              .from("messages")
              .select("content, created_at, media_type")
              .eq("conversation_id", convId)
              .order("created_at", { ascending: false })
              .limit(1)
              .single()

            return {
              id: convId,
              otherUser: participants?.[0]?.user_profiles || { username: "Unknown", avatar_url: null },
              lastMessage: lastMessage || null,
            }
          }),
        )

        setConversations(conversationsWithDetails.filter(Boolean))
      }
    }

    loadConversations()

    // Subscribe to new messages
    const channel = supabase
      .channel("conversations")
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => {
        loadConversations()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId])

  return (
    <div className="space-y-2">
      {conversations.map((conv) => (
        <button
          key={conv.id}
          onClick={() => onSelect(conv.id)}
          className={`w-full p-3 rounded-lg text-left transition-colors ${
            selectedId === conv.id ? "bg-muted" : "hover:bg-muted/50"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-zinc-700 flex items-center justify-center flex-shrink-0">
              {conv.otherUser.avatar_url ? (
                <img
                  src={conv.otherUser.avatar_url || "/placeholder.svg"}
                  alt={conv.otherUser.username}
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <span className="text-sm">{conv.otherUser.username?.[0]?.toUpperCase()}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{conv.otherUser.username}</p>
              {conv.lastMessage && (
                <p className="text-sm text-muted-foreground truncate">
                  {conv.lastMessage.media_type ? `Sent a ${conv.lastMessage.media_type}` : conv.lastMessage.content}
                </p>
              )}
            </div>
          </div>
        </button>
      ))}

      {conversations.length === 0 && <div className="text-center text-muted-foreground py-8">No conversations yet</div>}
    </div>
  )
}
