"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Shield, Ban, Search } from "lucide-react"
import { BanUserDialog } from "./ban-user-dialog"

export function AdminUsers() {
  const [users, setUsers] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredUsers, setFilteredUsers] = useState<any[]>([])
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [showBanDialog, setShowBanDialog] = useState(false)

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    const loadUsers = async () => {
      if (!supabase) {
        // Demo data when Supabase is not configured
        const demoUsers = [
          { id: "1", username: "admin", email: "admin@hobbyvids.com", region: "Global", is_admin: true, login_logs: [{ count: 42 }] },
          { id: "2", username: "john_doe", email: "john@example.com", region: "United States", is_admin: false, login_logs: [{ count: 15 }] },
          { id: "3", username: "jane_smith", email: "jane@example.com", region: "United Kingdom", is_admin: false, login_logs: [{ count: 28 }] },
          { id: "4", username: "video_creator", email: "creator@example.com", region: "Canada", is_admin: false, login_logs: [{ count: 7 }] },
        ]
        setUsers(demoUsers)
        setFilteredUsers(demoUsers)
        return
      }

      const { data } = await supabase.from("user_profiles").select("*, login_logs(count)").order("created_at", {
        ascending: false,
      })

      if (data) {
        setUsers(data)
        setFilteredUsers(data)
      }
    }

    loadUsers()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      setFilteredUsers(
        users.filter(
          (u) =>
            u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.email.toLowerCase().includes(searchTerm.toLowerCase()),
        ),
      )
    } else {
      setFilteredUsers(users)
    }
  }, [searchTerm, users])

  const toggleAdmin = async (userId: string, currentStatus: boolean) => {
    const supabase = getSupabaseBrowserClient()
    await supabase.from("user_profiles").update({ is_admin: !currentStatus }).eq("id", userId)

    setUsers(users.map((u) => (u.id === userId ? { ...u, is_admin: !currentStatus } : u)))
  }

  const handleBanClick = (user: any) => {
    setSelectedUser(user)
    setShowBanDialog(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="border border-border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="text-left p-4">Username</th>
              <th className="text-left p-4">Email</th>
              <th className="text-left p-4">Region</th>
              <th className="text-left p-4">Logins</th>
              <th className="text-left p-4">Admin</th>
              <th className="text-left p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredUsers.map((user) => (
              <tr key={user.id} className="hover:bg-muted/50">
                <td className="p-4 font-medium">{user.username}</td>
                <td className="p-4">{user.email}</td>
                <td className="p-4">{user.region}</td>
                <td className="p-4">{user.login_logs?.[0]?.count || 0}</td>
                <td className="p-4">{user.is_admin ? <Shield className="h-4 w-4 text-red-500" /> : "-"}</td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleAdmin(user.id, user.is_admin)}
                      className="bg-transparent"
                    >
                      {user.is_admin ? "Remove Admin" : "Make Admin"}
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleBanClick(user)}>
                      <Ban className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredUsers.length === 0 && <div className="text-center py-12 text-muted-foreground">No users found</div>}
      </div>

      {selectedUser && (
        <BanUserDialog
          open={showBanDialog}
          onOpenChange={setShowBanDialog}
          user={selectedUser}
          onBanComplete={() => {
            setShowBanDialog(false)
            setSelectedUser(null)
          }}
        />
      )}
    </div>
  )
}
