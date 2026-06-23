"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { RichTextEditor } from "./rich-text-editor"

interface ThreadContentProps {
  threadId: string
}

export function ThreadContent({ threadId }: ThreadContentProps) {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [thread, setThread] = useState<any>(null)
  const [posts, setPosts] = useState<any[]>([])
  const [replyContent, setReplyContent] = useState("")
  const [replyFormatted, setReplyFormatted] = useState<any>(null)
  const [replyImages, setReplyImages] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    supabase.auth.getUser().then(({ data }) => setUser(data.user))

    const loadThread = async () => {
      // Load thread
      const { data: threadData } = await supabase
        .from("forum_threads")
        .select("*, category:category_id(name), user:user_id(username, avatar_url)")
        .eq("id", threadId)
        .single()

      if (threadData) {
        setThread(threadData)

        // Increment view count
        await supabase
          .from("forum_threads")
          .update({ views_count: (threadData.views_count || 0) + 1 })
          .eq("id", threadId)
      }

      // Load posts
      const { data: postsData } = await supabase
        .from("forum_posts")
        .select("*, user:user_id(username, avatar_url)")
        .eq("thread_id", threadId)
        .order("created_at", { ascending: true })

      if (postsData) {
        setPosts(postsData)
      }
    }

    loadThread()
  }, [threadId])

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !replyContent.trim()) return

    setLoading(true)
    try {
      const supabase = getSupabaseBrowserClient()

      await supabase.from("forum_posts").insert({
        thread_id: threadId,
        user_id: user.id,
        content: replyContent,
        formatted_content: replyFormatted,
        images: replyImages.length > 0 ? replyImages : null,
      })

      // Update thread reply count
      await supabase
        .from("forum_threads")
        .update({
          replies_count: (thread.replies_count || 0) + 1,
          updated_at: new Date().toISOString(),
        })
        .eq("id", threadId)

      // Reload posts
      const { data: postsData } = await supabase
        .from("forum_posts")
        .select("*, user:user_id(username, avatar_url)")
        .eq("thread_id", threadId)
        .order("created_at", { ascending: true })

      if (postsData) {
        setPosts(postsData)
      }

      setReplyContent("")
      setReplyFormatted(null)
      setReplyImages([])
    } catch (error) {
      console.error("Failed to post reply:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!thread) {
    return <div className="container mx-auto px-4 py-12 text-center">Loading...</div>
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <Button variant="ghost" onClick={() => router.push("/forum")} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Forum
      </Button>

      <div className="bg-card border border-border rounded-lg p-6 mb-6">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-full bg-zinc-700 flex items-center justify-center flex-shrink-0">
            {thread.user?.avatar_url ? (
              <img
                src={thread.user.avatar_url || "/placeholder.svg"}
                alt={thread.user.username}
                className="h-12 w-12 rounded-full object-cover"
              />
            ) : (
              <span className="text-lg">{thread.user?.username?.[0]?.toUpperCase()}</span>
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold mb-2">{thread.title}</h1>
            <p className="text-sm text-muted-foreground">
              Posted by {thread.user?.username || "Unknown"} in {thread.category?.name || "Unknown Category"} •{" "}
              {thread.views_count || 0} views
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4 mb-6">
        {posts.map((post) => (
          <div key={post.id} className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-full bg-zinc-700 flex items-center justify-center flex-shrink-0">
                {post.user?.avatar_url ? (
                  <img
                    src={post.user.avatar_url || "/placeholder.svg"}
                    alt={post.user.username}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <span>{post.user?.username?.[0]?.toUpperCase()}</span>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold">{post.user?.username || "Unknown"}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(post.created_at).toLocaleDateString()}
                  </span>
                </div>
                {post.formatted_content ? (
                  <div dangerouslySetInnerHTML={{ __html: post.formatted_content.html }} />
                ) : (
                  <p>{post.content}</p>
                )}
                {post.images && post.images.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {post.images.map((img: string, idx: number) => (
                      <img
                        key={idx}
                        src={img || "/placeholder.svg"}
                        alt="Post attachment"
                        className="max-w-md rounded"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {user ? (
        <form onSubmit={handleReply} className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Post Reply</h3>
          <RichTextEditor
            value={replyContent}
            onChange={(content, formatted, images) => {
              setReplyContent(content)
              setReplyFormatted(formatted)
              setReplyImages(images)
            }}
          />
          <Button type="submit" disabled={loading} className="mt-4 bg-red-600 hover:bg-red-700">
            {loading ? "Posting..." : "Post Reply"}
          </Button>
        </form>
      ) : (
        <div className="bg-card border border-border rounded-lg p-6 text-center text-muted-foreground">
          Please log in to reply to this thread
        </div>
      )}
    </main>
  )
}
