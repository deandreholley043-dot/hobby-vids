"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { GroupGrid } from "./group-grid"

interface ProfileGroupsProps {
  userId: string
}

export function ProfileGroups({ userId }: ProfileGroupsProps) {
  const [groups, setGroups] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadGroups()
  }, [userId])

  const loadGroups = async () => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      setLoading(false)
      return
    }

    const { data } = await supabase.from("group_members").select("groups(*)").eq("user_id", userId)

    const groupData = data?.map((item: any) => item.groups) || []
    setGroups(groupData)
    setLoading(false)
  }

  return <GroupGrid groups={groups} loading={loading} />
}
