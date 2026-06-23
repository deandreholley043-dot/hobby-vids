"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trash2, Eye } from "lucide-react"

export function AdminContent() {
  const [pictures, setPictures] = useState<any[]>([])
  const [videos, setVideos] = useState<any[]>([])

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    const loadContent = async () => {
      if (!supabase) {
        // Demo data when Supabase is not configured
        setPictures([
          { id: "1", title: "Sunset Beach", user: { username: "john_doe" }, views_count: 1234, likes_count: 89, is_public: true },
          { id: "2", title: "Mountain View", user: { username: "jane_smith" }, views_count: 567, likes_count: 45, is_public: true },
          { id: "3", title: "City Lights", user: { username: "video_creator" }, views_count: 890, likes_count: 67, is_public: false },
        ])
        setVideos([
          { id: "1", title: "Tutorial: Photography Tips", user: { username: "john_doe" }, views_count: 5678, likes_count: 234, is_public: true },
          { id: "2", title: "Travel Vlog - Japan", user: { username: "jane_smith" }, views_count: 3456, likes_count: 189, is_public: true },
        ])
        return
      }

      const { data: picturesData } = await supabase
        .from("pictures")
        .select("*, user:user_id(username)")
        .order("created_at", { ascending: false })

      if (picturesData) {
        setPictures(picturesData)
      }

      const { data: videosData } = await supabase
        .from("videos")
        .select("*, user:user_id(username)")
        .order("created_at", { ascending: false })

      if (videosData) {
        setVideos(videosData)
      }
    }

    loadContent()
  }, [])

  const deletePicture = async (id: string) => {
    if (!confirm("Are you sure you want to delete this picture?")) return

    const supabase = getSupabaseBrowserClient()
    await supabase.from("pictures").delete().eq("id", id)
    setPictures(pictures.filter((p) => p.id !== id))
  }

  const deleteVideo = async (id: string) => {
    if (!confirm("Are you sure you want to delete this video?")) return

    const supabase = getSupabaseBrowserClient()
    await supabase.from("videos").delete().eq("id", id)
    setVideos(videos.filter((v) => v.id !== id))
  }

  return (
    <Tabs defaultValue="pictures" className="w-full">
      <TabsList>
        <TabsTrigger value="pictures">Pictures ({pictures.length})</TabsTrigger>
        <TabsTrigger value="videos">Videos ({videos.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="pictures">
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-4">Title</th>
                <th className="text-left p-4">User</th>
                <th className="text-left p-4">Views</th>
                <th className="text-left p-4">Likes</th>
                <th className="text-left p-4">Public</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {pictures.map((picture) => (
                <tr key={picture.id} className="hover:bg-muted/50">
                  <td className="p-4 font-medium">{picture.title}</td>
                  <td className="p-4">{picture.user?.username || "Unknown"}</td>
                  <td className="p-4">{picture.views_count || 0}</td>
                  <td className="p-4">{picture.likes_count || 0}</td>
                  <td className="p-4">{picture.is_public ? "Yes" : "No"}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="bg-transparent">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => deletePicture(picture.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {pictures.length === 0 && <div className="text-center py-12 text-muted-foreground">No pictures found</div>}
        </div>
      </TabsContent>

      <TabsContent value="videos">
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-4">Title</th>
                <th className="text-left p-4">User</th>
                <th className="text-left p-4">Views</th>
                <th className="text-left p-4">Likes</th>
                <th className="text-left p-4">Public</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {videos.map((video) => (
                <tr key={video.id} className="hover:bg-muted/50">
                  <td className="p-4 font-medium">{video.title}</td>
                  <td className="p-4">{video.user?.username || "Unknown"}</td>
                  <td className="p-4">{video.views_count || 0}</td>
                  <td className="p-4">{video.likes_count || 0}</td>
                  <td className="p-4">{video.is_public ? "Yes" : "No"}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="bg-transparent">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => deleteVideo(video.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {videos.length === 0 && <div className="text-center py-12 text-muted-foreground">No videos found</div>}
        </div>
      </TabsContent>
    </Tabs>
  )
}
