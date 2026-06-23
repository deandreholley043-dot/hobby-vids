"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { X } from "lucide-react"

interface NewConversationDialogProps {
  userId: string
  onClose: () => void
  onSuccess: (conversationId: string) => void
}

export function NewConversationDialog({ userId, onClose, onSuccess }: NewConversationDialogProps) {
  const [users, setUsers] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredUsers, setFilteredUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()
    supabase
      .from("user_profiles")
      .select("id, username, avatar_url")
      .neq("id", userId)
      .then(({ data }) => {
        if (data) {
          setUsers(data)
          setFilteredUsers(data)
        }
      })
  }, [userId])

  useEffect(() => {
    if (searchTerm) {
      setFilteredUsers(users.filter((u) => u.username.toLowerCase().includes(searchTerm.toLowerCase())))
    } else {
      setFilteredUsers(users)
    }
  }, [searchTerm, users])

  const handleStartConversation = async (otherUserId: string) => {
    setLoading(true)
    try {
      const supabase = getSupabaseBrowserClient()

      // Check if conversation already exists
      const { data: existingParticipants } = await supabase
        .from("conversation_participants")
        .select("conversation_id")
        .eq("user_id", userId)

      if (existingParticipants) {
        for (const participant of existingParticipants) {
          const { data: otherParticipant } = await supabase
            .from("conversation_participants")
            .select("conversation_id")
            .eq("conversation_id", participant.conversation_id)
            .eq("user_id", otherUserId)
            .single()

          if (otherParticipant) {
            onSuccess(participant.conversation_id)
            return
          }
        }
      }

      // Create new conversation
      const { data: conversation, error: convError } = await supabase.from("conversations").insert({}).select().single()

      if (convError) throw convError

      // Add participants
      await supabase.from("conversation_participants").insert([
        { conversation_id: conversation.id, user_id: userId },
        { conversation_id: conversation.id, user_id: otherUserId },
      ])

      onSuccess(conversation.id)
    } catch (error) {
      console.error("Failed to create conversation:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-border rounded-lg max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">New Conversation</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <Input
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="mb-4"
        />

        <div className="space-y-2 max-h-96 overflow-y-auto">
          {filteredUsers.map((user) => (
            <button
              key={user.id}
              onClick={() => handleStartConversation(user.id)}
              disabled={loading}
              className="w-full p-3 rounded-lg hover:bg-muted/50 transition-colors flex items-center gap-3"
            >
              <div className="h-10 w-10 rounded-full bg-zinc-700 flex items-center justify-center">
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url || "/placeholder.svg"}
                    alt={user.username}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <span className="text-sm">{user.username?.[0]?.toUpperCase()}</span>
                )}
              </div>
              <span className="font-medium">{user.username}</span>
            </button>
          ))}

          {filteredUsers.length === 0 && <div className="text-center text-muted-foreground py-8">No users found</div>}
        </div>
      </div>
    </div>
  )
}
