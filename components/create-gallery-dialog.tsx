"use client"

import type React from "react"

import { useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"

interface CreateGalleryDialogProps {
  userId: string
  onClose: () => void
  onCreate: () => void
}

export function CreateGalleryDialog({ userId, onClose, onCreate }: CreateGalleryDialogProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [isPublic, setIsPublic] = useState(true)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      console.log("Supabase not configured - would create gallery:", { title, description, isPublic })
      setLoading(false)
      onCreate()
      return
    }

    const { error } = await supabase.from("user_galleries").insert({
      user_id: userId,
      title,
      description,
      is_public: isPublic,
    })

    if (error) {
      console.error("Error creating gallery:", error)
    } else {
      onCreate()
    }

    setLoading(false)
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-zinc-800">
        <DialogHeader>
          <DialogTitle>Create New Gallery</DialogTitle>
          <DialogDescription>Create a new gallery to organize your pictures and videos</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Gallery Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter gallery title"
              required
              className="bg-zinc-800 border-zinc-700"
            />
          </div>

          <div>
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your gallery"
              className="bg-zinc-800 border-zinc-700"
              rows={3}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox id="public" checked={isPublic} onCheckedChange={(checked) => setIsPublic(checked as boolean)} />
            <Label htmlFor="public" className="cursor-pointer">
              Make this gallery public
            </Label>
          </div>

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !title.trim()} className="bg-red-600 hover:bg-red-700">
              {loading ? "Creating..." : "Create Gallery"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
