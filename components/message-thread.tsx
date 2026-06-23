"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send, ImageIcon, VideoIcon, X } from "lucide-react"

interface MessageThreadProps {
  conversationId: string
  userId: string
}

export function MessageThread({ conversationId, userId }: MessageThreadProps) {
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    const loadMessages = async () => {
      const { data } = await supabase
        .from("messages")
        .select("*, sender:sender_id(username, avatar_url)")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true })

      if (data) {
        setMessages(data)
      }
    }

    loadMessages()

    // Subscribe to new messages
    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        () => {
          loadMessages()
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [conversationId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    setFile(selectedFile)

    if (selectedFile.type.startsWith("image/")) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(selectedFile)
    } else {
      setPreview(null)
    }
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if ((!newMessage.trim() && !file) || sending) return

    setSending(true)
    try {
      const supabase = getSupabaseBrowserClient()
      let mediaUrl = null
      let mediaType = null

      // Upload file if present
      if (file) {
        const fileExt = file.name.split(".").pop()
        const fileName = `${userId}/${Date.now()}.${fileExt}`
        const storageBucket = file.type.startsWith("image/") ? "pictures" : "videos"

        const { error: uploadError } = await supabase.storage.from(storageBucket).upload(fileName, file)

        if (uploadError) throw uploadError

        const {
          data: { publicUrl },
        } = supabase.storage.from(storageBucket).getPublicUrl(fileName)

        mediaUrl = publicUrl
        mediaType = file.type.startsWith("image/") ? "image" : "video"
      }

      // Send message
      await supabase.from("messages").insert({
        conversation_id: conversationId,
        sender_id: userId,
        content: newMessage.trim() || null,
        media_url: mediaUrl,
        media_type: mediaType,
      })

      setNewMessage("")
      setFile(null)
      setPreview(null)
    } catch (error) {
      console.error("Failed to send message:", error)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => {
          const isOwn = message.sender_id === userId

          return (
            <div key={message.id} className={`flex gap-3 ${isOwn ? "flex-row-reverse" : ""}`}>
              <div className="h-8 w-8 rounded-full bg-zinc-700 flex items-center justify-center flex-shrink-0">
                {message.sender?.avatar_url ? (
                  <img
                    src={message.sender.avatar_url || "/placeholder.svg"}
                    alt={message.sender.username}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="text-xs">{message.sender?.username?.[0]?.toUpperCase()}</span>
                )}
              </div>
              <div className={`max-w-md ${isOwn ? "items-end" : ""}`}>
                <div className={`rounded-lg p-3 ${isOwn ? "bg-red-600 text-white" : "bg-muted"}`}>
                  {message.media_url && (
                    <div className="mb-2" onContextMenu={(e) => e.preventDefault()}>
                      {message.media_type === "image" ? (
                        <img
                          src={message.media_url || "/placeholder.svg"}
                          alt="Attachment"
                          className="rounded max-w-xs select-none"
                          draggable={false}
                          onContextMenu={(e) => e.preventDefault()}
                        />
                      ) : (
                        <video 
                          src={message.media_url} 
                          controls 
                          controlsList="nodownload noremoteplayback"
                          disablePictureInPicture
                          className="rounded max-w-xs select-none"
                          onContextMenu={(e) => e.preventDefault()}
                        />
                      )}
                    </div>
                  )}
                  {message.content && <p className="text-sm">{message.content}</p>}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(message.created_at).toLocaleTimeString()}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="border-t border-border p-4">
        {preview && (
          <div className="relative inline-block mb-2">
            <img src={preview || "/placeholder.svg"} alt="Preview" className="h-20 rounded" />
            <Button
              type="button"
              size="icon"
              variant="destructive"
              className="absolute -top-2 -right-2 h-6 w-6"
              onClick={() => {
                setFile(null)
                setPreview(null)
              }}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        )}
        <div className="flex gap-2">
          <label htmlFor="file-image">
            <Button type="button" size="icon" variant="outline" asChild>
              <span>
                <ImageIcon className="h-4 w-4" />
              </span>
            </Button>
            <input
              id="file-image"
              type="file"
              className="hidden"
              accept="image/jpeg,image/jpg,image/png"
              onChange={handleFileChange}
            />
          </label>

          <label htmlFor="file-video">
            <Button type="button" size="icon" variant="outline" asChild>
              <span>
                <VideoIcon className="h-4 w-4" />
              </span>
            </Button>
            <input
              id="file-video"
              type="file"
              className="hidden"
              accept="video/mp4,video/quicktime,video/x-ms-wmv,video/x-matroska"
              onChange={handleFileChange}
            />
          </label>

          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1"
          />

          <Button type="submit" disabled={sending} className="bg-red-600 hover:bg-red-700">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  )
}
