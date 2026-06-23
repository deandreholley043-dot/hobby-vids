"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Plus, Eye, ImageIcon } from "lucide-react"
import { CreateGalleryDialog } from "./create-gallery-dialog"
import { Skeleton } from "@/components/ui/skeleton"
import Link from "next/link"

interface ProfileGalleriesProps {
  userId: string
  isOwnProfile: boolean
}

export function ProfileGalleries({ userId, isOwnProfile }: ProfileGalleriesProps) {
  const [galleries, setGalleries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  useEffect(() => {
    loadGalleries()
  }, [userId])

  const loadGalleries = async () => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      // Mock data for preview
      setGalleries([
        {
          id: "1",
          title: "My Travel Photos",
          description: "Collection of my favorite travel moments",
          cover_image_url: "/placeholder.svg?height=300&width=400",
          items_count: 24,
          views_count: 156,
          is_public: true,
        },
        {
          id: "2",
          title: "Nature Photography",
          description: "Beautiful landscapes and wildlife",
          cover_image_url: "/placeholder.svg?height=300&width=400",
          items_count: 18,
          views_count: 89,
          is_public: true,
        },
      ])
      setLoading(false)
      return
    }

    const { data } = await supabase
      .from("user_galleries")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })

    setGalleries(data || [])
    setLoading(false)
  }

  const handleCreateGallery = () => {
    loadGalleries()
    setShowCreateDialog(false)
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="overflow-hidden bg-zinc-900 border-zinc-800">
            <Skeleton className="w-full h-48 bg-zinc-800" />
            <div className="p-4 space-y-2">
              <Skeleton className="h-5 w-3/4 bg-zinc-800" />
              <Skeleton className="h-4 w-full bg-zinc-800" />
            </div>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div>
      {isOwnProfile && (
        <div className="mb-6 flex justify-end">
          <Button onClick={() => setShowCreateDialog(true)} className="bg-red-600 hover:bg-red-700">
            <Plus className="h-4 w-4 mr-2" />
            Create Gallery
          </Button>
        </div>
      )}

      {galleries.length === 0 ? (
        <Card className="p-12 text-center bg-zinc-900 border-zinc-800">
          <ImageIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">No galleries yet</h3>
          <p className="text-muted-foreground mb-4">
            {isOwnProfile
              ? "Create your first gallery to organize your media"
              : "This user hasn't created any galleries"}
          </p>
          {isOwnProfile && (
            <Button onClick={() => setShowCreateDialog(true)} className="bg-red-600 hover:bg-red-700">
              <Plus className="h-4 w-4 mr-2" />
              Create Gallery
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {galleries.map((gallery) => (
            <Link key={gallery.id} href={`/gallery/${gallery.id}`}>
              <Card className="overflow-hidden bg-zinc-900 border-zinc-800 hover:border-red-600 transition-colors cursor-pointer">
                <div className="aspect-video bg-zinc-800 relative overflow-hidden">
                  {gallery.cover_image_url ? (
                    <img
                      src={gallery.cover_image_url || "/placeholder.svg"}
                      alt={gallery.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <ImageIcon className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold mb-1 truncate">{gallery.title}</h3>
                  {gallery.description && (
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{gallery.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <ImageIcon className="h-3 w-3" />
                      {gallery.items_count} items
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {gallery.views_count} views
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {showCreateDialog && (
        <CreateGalleryDialog
          userId={userId}
          onClose={() => setShowCreateDialog(false)}
          onCreate={handleCreateGallery}
        />
      )}
    </div>
  )
}
