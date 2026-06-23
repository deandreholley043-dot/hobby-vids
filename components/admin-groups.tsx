"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Lock, Globe, Trash2 } from "lucide-react"

export function AdminGroups() {
  const [groups, setGroups] = useState<any[]>([])

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    const loadGroups = async () => {
      if (!supabase) {
        // Demo data when Supabase is not configured
        const demoGroups = [
          { id: "1", name: "Photography Enthusiasts", creator: { username: "john_doe" }, group_members: [{ count: 156 }], is_private: false, created_at: "2024-01-15" },
          { id: "2", name: "Film Makers Club", creator: { username: "jane_smith" }, group_members: [{ count: 89 }], is_private: true, created_at: "2024-02-20" },
          { id: "3", name: "Nature Videos", creator: { username: "video_creator" }, group_members: [{ count: 234 }], is_private: false, created_at: "2024-03-05" },
        ]
        setGroups(demoGroups)
        return
      }

      const { data } = await supabase
        .from("groups")
        .select("*, creator:created_by(username), group_members(count)")
        .order("created_at", { ascending: false })

      if (data) {
        setGroups(data)
      }
    }

    loadGroups()
  }, [])

  const deleteGroup = async (groupId: string) => {
    if (!confirm("Are you sure you want to delete this group?")) return

    const supabase = getSupabaseBrowserClient()
    await supabase.from("groups").delete().eq("id", groupId)
    setGroups(groups.filter((g) => g.id !== groupId))
  }

  return (
    <div className="space-y-4">
      <div className="border border-border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="text-left p-4">Group Name</th>
              <th className="text-left p-4">Creator</th>
              <th className="text-left p-4">Members</th>
              <th className="text-left p-4">Privacy</th>
              <th className="text-left p-4">Created</th>
              <th className="text-left p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {groups.map((group) => (
              <tr key={group.id} className="hover:bg-muted/50">
                <td className="p-4 font-medium">{group.name}</td>
                <td className="p-4">{group.creator?.username || "Unknown"}</td>
                <td className="p-4">{group.group_members?.[0]?.count || 0}</td>
                <td className="p-4">
                  {group.is_private ? (
                    <span className="flex items-center gap-1 text-sm">
                      <Lock className="h-4 w-4" /> Private
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-sm">
                      <Globe className="h-4 w-4" /> Public
                    </span>
                  )}
                </td>
                <td className="p-4">{new Date(group.created_at).toLocaleDateString()}</td>
                <td className="p-4">
                  <Button size="sm" variant="destructive" onClick={() => deleteGroup(group.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {groups.length === 0 && <div className="text-center py-12 text-muted-foreground">No groups found</div>}
      </div>
    </div>
  )
}
