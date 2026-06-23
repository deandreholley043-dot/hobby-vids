"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Mail, Search, Trash2, Archive, Star, RefreshCw, Send, ImageIcon, VideoIcon, X, LinkIcon } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface ProfileInboxProps {
  userId: string
}

export function ProfileInbox({ userId }: ProfileInboxProps) {
  const [messages, setMessages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"all" | "unread" | "starred">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [showCompose, setShowCompose] = useState(false)
  const [recipient, setRecipient] = useState("")
  const [messageContent, setMessageContent] = useState("")
  const [videoLink, setVideoLink] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    loadMessages()
  }, [userId, filter])

  const loadMessages = async () => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      setLoading(false)
      return
    }

    let query = supabase
      .from("messages")
      .select(`
        *,
        sender:sender_id(username, avatar_url),
        conversation:conversation_id(*)
      `)
      .or(`sender_id.eq.${userId},conversation_id.in.(SELECT id FROM conversations WHERE user_id = ${userId})`)
      .order("created_at", { ascending: false })
      .limit(50)

    if (filter === "unread") {
      query = query.eq("is_read", false)
    }

    const { data } = await query
    setMessages(data || [])
    setLoading(false)
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setImageFile(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSendMessage = async () => {
    if (!recipient || (!messageContent && !videoLink && !imageFile)) return

    setSending(true)
    try {
      const supabase = getSupabaseBrowserClient()
      if (!supabase) return

      const { data: recipientData } = await supabase
        .from("user_profiles")
        .select("id")
        .eq("username", recipient)
        .single()

      if (!recipientData) {
        alert("User not found")
        return
      }

      const { data: existingConv } = await supabase
        .from("conversations")
        .select("id")
        .or(
          `and(user_id.eq.${userId},recipient_id.eq.${recipientData.id}),and(user_id.eq.${recipientData.id},recipient_id.eq.${userId})`,
        )
        .single()

      let conversationId = existingConv?.id

      if (!conversationId) {
        const { data: newConv } = await supabase
          .from("conversations")
          .insert({
            user_id: userId,
            recipient_id: recipientData.id,
          })
          .select("id")
          .single()

        conversationId = newConv?.id
      }

      let attachmentUrl = null
      let attachmentType = null

      if (imageFile) {
        const fileExt = imageFile.name.split(".").pop()
        const fileName = `${userId}/${Date.now()}.${fileExt}`

        const { error: uploadError } = await supabase.storage.from("pictures").upload(fileName, imageFile)

        if (!uploadError) {
          const {
            data: { publicUrl },
          } = supabase.storage.from("pictures").getPublicUrl(fileName)
          attachmentUrl = publicUrl
          attachmentType = "image"
        }
      }

      let finalContent = messageContent
      if (videoLink) {
        finalContent = finalContent ? `${finalContent}\n\nVideo: ${videoLink}` : `Video: ${videoLink}`
      }

      await supabase.from("messages").insert({
        conversation_id: conversationId,
        sender_id: userId,
        content: finalContent,
        attachment_url: attachmentUrl,
        attachment_type: attachmentType,
      })

      setRecipient("")
      setMessageContent("")
      setVideoLink("")
      setImageFile(null)
      setImagePreview(null)
      setShowCompose(false)
      loadMessages()
    } catch (error) {
      console.error("Failed to send message:", error)
    } finally {
      setSending(false)
    }
  }

  const filteredMessages = messages.filter(
    (msg) =>
      msg.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.sender?.username?.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="space-y-4">
      {/* Inbox Header */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Button
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
            className={filter === "all" ? "bg-red-600 hover:bg-red-700" : ""}
          >
            All Messages
          </Button>
          <Button
            variant={filter === "unread" ? "default" : "outline"}
            onClick={() => setFilter("unread")}
            className={filter === "unread" ? "bg-red-600 hover:bg-red-700" : ""}
          >
            Unread
          </Button>
          <Button
            variant={filter === "starred" ? "default" : "outline"}
            onClick={() => setFilter("starred")}
            className={filter === "starred" ? "bg-red-600 hover:bg-red-700" : ""}
          >
            <Star className="h-4 w-4 mr-2" />
            Starred
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={loadMessages}>
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Dialog open={showCompose} onOpenChange={setShowCompose}>
            <DialogTrigger asChild>
              <Button className="bg-red-600 hover:bg-red-700">
                <Mail className="h-4 w-4 mr-2" />
                Compose
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl">
              <DialogHeader>
                <DialogTitle>New Message</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">To (Username)</label>
                  <Input
                    placeholder="Enter username"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Message</label>
                  <Textarea
                    placeholder="Write your message..."
                    value={messageContent}
                    onChange={(e) => setMessageContent(e.target.value)}
                    rows={4}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Video Link (Optional)</label>
                  <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Paste video URL (YouTube, Vimeo, etc.)"
                      value={videoLink}
                      onChange={(e) => setVideoLink(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Attach Picture (Optional)</label>
                  <div className="flex gap-2 items-center">
                    <label htmlFor="inbox-image" className="cursor-pointer">
                      <Button type="button" variant="outline" asChild>
                        <span>
                          <ImageIcon className="h-4 w-4 mr-2" />
                          Choose Image
                        </span>
                      </Button>
                      <input
                        id="inbox-image"
                        type="file"
                        className="hidden"
                        accept="image/jpeg,image/jpg,image/png"
                        onChange={handleImageChange}
                      />
                    </label>
                    {imagePreview && (
                      <div className="relative">
                        <img
                          src={imagePreview || "/placeholder.svg"}
                          alt="Preview"
                          className="h-20 rounded border border-zinc-700"
                        />
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          className="absolute -top-2 -right-2 h-6 w-6"
                          onClick={() => {
                            setImageFile(null)
                            setImagePreview(null)
                          }}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowCompose(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSendMessage}
                    disabled={sending || !recipient}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Send Message
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search messages..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Messages List */}
      <div className="space-y-2">
        {loading ? (
          <div className="text-center py-8 text-muted-foreground">Loading messages...</div>
        ) : filteredMessages.length === 0 ? (
          <Card className="p-8 text-center bg-zinc-900 border-zinc-800">
            <Mail className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">No messages found</p>
          </Card>
        ) : (
          filteredMessages.map((message) => (
            <Card
              key={message.id}
              className="p-4 bg-zinc-900 border-zinc-800 hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  {/* Avatar */}
                  <div className="flex-shrink-0">
                    {message.sender?.avatar_url ? (
                      <img
                        src={message.sender.avatar_url || "/placeholder.svg"}
                        alt={message.sender.username}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-zinc-700 flex items-center justify-center">
                        <span className="text-sm font-bold">{message.sender?.username?.charAt(0).toUpperCase()}</span>
                      </div>
                    )}
                  </div>

                  {/* Message Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold">{message.sender?.username}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(message.created_at).toLocaleDateString()}
                      </span>
                      {!message.is_read && <span className="px-2 py-0.5 text-xs bg-red-600 rounded-full">New</span>}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{message.content}</p>
                    {message.attachment_url && (
                      <div className="mt-2 text-xs text-blue-400 flex items-center gap-1">
                        {message.attachment_type === "image" ? (
                          <>
                            <ImageIcon className="h-3 w-3" />
                            Picture attached
                          </>
                        ) : (
                          <>
                            <VideoIcon className="h-3 w-3" />
                            Video attached
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Star className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Archive className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-300">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
