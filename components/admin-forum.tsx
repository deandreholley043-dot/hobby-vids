"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Pin, Lock, Trash2, Plus } from "lucide-react"

export function AdminForum() {
  const [categories, setCategories] = useState<any[]>([])
  const [threads, setThreads] = useState<any[]>([])
  const [newCategory, setNewCategory] = useState({ name: "", description: "" })

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    const loadData = async () => {
      if (!supabase) {
        // Demo data when Supabase is not configured
        setCategories([
          { id: "1", name: "General Discussion", description: "Talk about anything" },
          { id: "2", name: "Photography", description: "Share photography tips and tricks" },
          { id: "3", name: "Video Production", description: "Discuss video production techniques" },
        ])
        setThreads([
          { id: "1", title: "Welcome to HobbyVids Forum!", user: { username: "admin" }, replies_count: 45, views_count: 1234, is_pinned: true, is_locked: false },
          { id: "2", title: "Best camera for beginners?", user: { username: "john_doe" }, replies_count: 23, views_count: 567, is_pinned: false, is_locked: false },
          { id: "3", title: "Video editing software recommendations", user: { username: "jane_smith" }, replies_count: 18, views_count: 890, is_pinned: false, is_locked: true },
        ])
        return
      }

      const { data: categoriesData } = await supabase.from("forum_categories").select("*").order("display_order")

      if (categoriesData) {
        setCategories(categoriesData)
      }

      const { data: threadsData } = await supabase
        .from("forum_threads")
        .select("*, user:user_id(username)")
        .order("created_at", { ascending: false })

      if (threadsData) {
        setThreads(threadsData)
      }
    }

    loadData()
  }, [])

  const addCategory = async () => {
    if (!newCategory.name) return

    const supabase = getSupabaseBrowserClient()
    const { data } = await supabase
      .from("forum_categories")
      .insert({
        name: newCategory.name,
        description: newCategory.description,
        display_order: categories.length,
      })
      .select()
      .single()

    if (data) {
      setCategories([...categories, data])
      setNewCategory({ name: "", description: "" })
    }
  }

  const togglePin = async (threadId: string, currentStatus: boolean) => {
    const supabase = getSupabaseBrowserClient()
    await supabase.from("forum_threads").update({ is_pinned: !currentStatus }).eq("id", threadId)

    setThreads(threads.map((t) => (t.id === threadId ? { ...t, is_pinned: !currentStatus } : t)))
  }

  const toggleLock = async (threadId: string, currentStatus: boolean) => {
    const supabase = getSupabaseBrowserClient()
    await supabase.from("forum_threads").update({ is_locked: !currentStatus }).eq("id", threadId)

    setThreads(threads.map((t) => (t.id === threadId ? { ...t, is_locked: !currentStatus } : t)))
  }

  const deleteThread = async (threadId: string) => {
    if (!confirm("Are you sure you want to delete this thread?")) return

    const supabase = getSupabaseBrowserClient()
    await supabase.from("forum_threads").delete().eq("id", threadId)
    setThreads(threads.filter((t) => t.id !== threadId))
  }

  return (
    <div className="space-y-6">
      {/* Categories Management */}
      <div>
        <h2 className="text-xl font-bold mb-4">Forum Categories</h2>
        <div className="flex gap-2 mb-4">
          <Input
            placeholder="Category name"
            value={newCategory.name}
            onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
          />
          <Input
            placeholder="Description"
            value={newCategory.description}
            onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
          />
          <Button onClick={addCategory} className="bg-red-600 hover:bg-red-700">
            <Plus className="h-4 w-4 mr-2" />
            Add
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat) => (
            <div key={cat.id} className="border border-border rounded-lg p-4">
              <h3 className="font-semibold">{cat.name}</h3>
              <p className="text-sm text-muted-foreground">{cat.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Threads Management */}
      <div>
        <h2 className="text-xl font-bold mb-4">Forum Threads</h2>
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-4">Title</th>
                <th className="text-left p-4">User</th>
                <th className="text-left p-4">Replies</th>
                <th className="text-left p-4">Views</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {threads.map((thread) => (
                <tr key={thread.id} className="hover:bg-muted/50">
                  <td className="p-4 font-medium">{thread.title}</td>
                  <td className="p-4">{thread.user?.username || "Unknown"}</td>
                  <td className="p-4">{thread.replies_count || 0}</td>
                  <td className="p-4">{thread.views_count || 0}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      {thread.is_pinned && <Pin className="h-4 w-4 text-red-500" />}
                      {thread.is_locked && <Lock className="h-4 w-4 text-yellow-500" />}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => togglePin(thread.id, thread.is_pinned)}
                        className="bg-transparent"
                      >
                        {thread.is_pinned ? "Unpin" : "Pin"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleLock(thread.id, thread.is_locked)}
                        className="bg-transparent"
                      >
                        {thread.is_locked ? "Unlock" : "Lock"}
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => deleteThread(thread.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {threads.length === 0 && <div className="text-center py-12 text-muted-foreground">No threads found</div>}
        </div>
      </div>
    </div>
  )
}
