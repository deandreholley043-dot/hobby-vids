"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { MessageSquare, Pin } from "lucide-react"

interface ForumCategoriesProps {
  userId?: string
}

export function ForumCategories({ userId }: ForumCategoriesProps) {
  const router = useRouter()
  const [categories, setCategories] = useState<any[]>([])
  const [threads, setThreads] = useState<any[]>([])

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    const loadData = async () => {
      // Load categories
      const { data: categoriesData } = await supabase
        .from("forum_categories")
        .select("*")
        .order("display_order", { ascending: true })

      if (categoriesData) {
        setCategories(categoriesData)
      }

      // Load threads
      const { data: threadsData } = await supabase
        .from("forum_threads")
        .select("*, category:category_id(name), user:user_id(username), forum_posts(count)")
        .order("is_pinned", { ascending: false })
        .order("updated_at", { ascending: false })
        .limit(50)

      if (threadsData) {
        setThreads(threadsData)
      }
    }

    loadData()
  }, [])

  return (
    <div className="space-y-6">
      {categories.map((category) => {
        const categoryThreads = threads.filter((t) => t.category_id === category.id)

        return (
          <div key={category.id} className="border border-border rounded-lg overflow-hidden">
            <div className="bg-muted px-4 py-3">
              <h2 className="text-xl font-bold">{category.name}</h2>
              {category.description && <p className="text-sm text-muted-foreground">{category.description}</p>}
            </div>

            <div className="divide-y divide-border">
              {categoryThreads.length > 0 ? (
                categoryThreads.map((thread) => (
                  <button
                    key={thread.id}
                    onClick={() => router.push(`/forum/thread/${thread.id}`)}
                    className="w-full px-4 py-3 hover:bg-muted/50 transition-colors text-left"
                  >
                    <div className="flex items-start gap-3">
                      {thread.is_pinned && <Pin className="h-4 w-4 text-red-500 flex-shrink-0 mt-1" />}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate">{thread.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          by {thread.user?.username || "Unknown"} • {thread.replies_count || 0} replies •{" "}
                          {thread.views_count || 0} views
                        </p>
                      </div>
                      <MessageSquare className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    </div>
                  </button>
                ))
              ) : (
                <div className="px-4 py-8 text-center text-muted-foreground">No threads in this category</div>
              )}
            </div>
          </div>
        )
      })}

      {categories.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">No forum categories available</div>
      )}
    </div>
  )
}
