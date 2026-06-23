"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { PictureGrid } from "./picture-grid"

interface ProfilePicturesProps {
  userId: string
}

export function ProfilePictures({ userId }: ProfilePicturesProps) {
  const [pictures, setPictures] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPictures()
  }, [userId])

  const loadPictures = async () => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      setLoading(false)
      return
    }

    const { data } = await supabase
      .from("pictures")
      .select("*, user:user_profiles(username, avatar_url)")
      .eq("user_id", userId)
      .eq("is_public", true)
      .order("created_at", { ascending: false })

    setPictures(data || [])
    setLoading(false)
  }

  return <PictureGrid pictures={pictures} loading={loading} />
}
