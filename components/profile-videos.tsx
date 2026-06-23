"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { VideoGrid } from "./video-grid"

interface ProfileVideosProps {
  userId: string
}

export function ProfileVideos({ userId }: ProfileVideosProps) {
  const [videos, setVideos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadVideos()
  }, [userId])

  const loadVideos = async () => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      setLoading(false)
      return
    }

    const { data } = await supabase
      .from("videos")
      .select("*, user:user_profiles(username, avatar_url)")
      .eq("user_id", userId)
      .eq("is_public", true)
      .order("created_at", { ascending: false })

    setVideos(data || [])
    setLoading(false)
  }

  return <VideoGrid videos={videos} loading={loading} />
}
