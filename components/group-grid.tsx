"use client"

import { useEffect, useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { GroupCard } from "./group-card"

type GroupTab = "recently-updated" | "new" | "popular" | "most-uploads" | "most-posts"

interface GroupGridProps {
  filter: GroupTab
}

export function GroupGrid({ filter }: GroupGridProps) {
  const [groups, setGroups] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchGroups = async () => {
      setLoading(true)
      const supabase = getSupabaseBrowserClient()

      let query = supabase.from("groups").select(`
          *,
          group_members(count),
          pictures(count),
          videos(count)
        `)

      // Apply sorting based on active tab
      switch (filter) {
        case "recently-updated":
          query = query.order("updated_at", { ascending: false })
          break
        case "new":
          query = query.order("created_at", { ascending: false })
          break
        case "popular":
          // Sort by member count (calculated from group_members)
          query = query.order("group_members", { ascending: false })
          break
        case "most-uploads":
          // Sort by total uploads (pictures + videos)
          query = query.order("total_uploads", { ascending: false })
          break
        case "most-posts":
          // Sort by post count from forum
          query = query.order("post_count", { ascending: false })
          break
      }

      const { data, error } = await query.limit(12)

      if (error) {
        console.error("[v0] Error fetching groups:", error)
        setGroups([])
      } else {
        setGroups(data || [])
      }
      setLoading(false)
    }

    fetchGroups()
  }, [filter])

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-48 md:h-64 bg-zinc-900 rounded-lg animate-pulse" />
        ))}
      </div>
    )
  }

  if (groups.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-sm md:text-base">No groups found. Be the first to create one!</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {groups.map((group) => (
        <GroupCard
          key={group.id}
          group={{
            id: group.id,
            name: group.name,
            description: group.description,
            memberCount: group.group_members?.[0]?.count || 0,
            imageUrl: group.avatar_url || "/placeholder.svg?height=300&width=400",
            isPrivate: group.is_private,
          }}
        />
      ))}
    </div>
  )
}
