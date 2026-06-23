"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { X } from "lucide-react"
import { RichTextEditor } from "./rich-text-editor"

interface CreateThreadDialogProps {
  userId?: string
  onClose: () => void
  onSuccess: () => void
}

export function CreateThreadDialog({ userId, onClose, onSuccess }: CreateThreadDialogProps) {
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    categoryId: "",
    content: "",
    formattedContent: null as any,
    images: [] as string[],
  })

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()
    supabase
      .from("forum_categories")
      .select("*")
      .order("display_order", { ascending: true })
      .then(({ data }) => {
        if (data) setCategories(data)
      })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return

    setError(null)
    setLoading(true)

    try {
      const supabase = getSupabaseBrowserClient()

      // Create thread
      const { data: thread, error: threadError } = await supabase
        .from("forum_threads")
        .insert({
          category_id: formData.categoryId,
          user_id: userId,
          title: formData.title,
        })
        .select()
        .single()

      if (threadError) throw threadError

      // Create first post
      const { error: postError } = await supabase.from("forum_posts").insert({
        thread_id: thread.id,
        user_id: userId,
        content: formData.content,
        formatted_content: formData.formattedContent,
        images: formData.images.length > 0 ? formData.images : null,
      })

      if (postError) throw postError

      onSuccess()
    } catch (err: any) {
      setError(err.message || "Failed to create thread")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-lg max-w-3xl w-full p-6 my-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Create Thread</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {error && <div className="bg-red-500/10 border border-red-500 text-red-500 rounded p-3 mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="categoryId">Category</Label>
            <select
              id="categoryId"
              required
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              className="w-full h-10 px-3 rounded-md border border-input bg-background"
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="title">Thread Title</Label>
            <Input
              id="title"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter thread title"
            />
          </div>

          <div>
            <Label>Content</Label>
            <RichTextEditor
              value={formData.content}
              onChange={(content, formatted, images) =>
                setFormData({ ...formData, content, formattedContent: formatted, images })
              }
            />
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 bg-red-600 hover:bg-red-700">
              {loading ? "Creating..." : "Create Thread"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
