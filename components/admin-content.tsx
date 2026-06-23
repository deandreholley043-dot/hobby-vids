"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AdminUsers } from "./admin-users"
import { AdminGroups } from "./admin-groups"
import { AdminContent as AdminContentManagement } from "./admin-content-management"
import { AdminAnalytics } from "./admin-analytics"
import { AdminForum } from "./admin-forum"
import { AdminBanManagement } from "./admin-ban-management"
import { StatCounter } from "./stat-counter"

export function AdminContent() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [demoMode, setDemoMode] = useState(false)

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    const checkAdmin = async () => {
      // If Supabase is not configured, enable demo mode
      if (!supabase) {
        setDemoMode(true)
        setIsAdmin(true)
        setLoading(false)
        return
      }

      const {
        data: { user: authUser },
      } = await supabase.auth.getUser()

      if (!authUser) {
        // For demo purposes, allow access without login
        setDemoMode(true)
        setIsAdmin(true)
        setLoading(false)
        return
      }

      const { data: profile } = await supabase.from("user_profiles").select("is_admin").eq("id", authUser.id).single()

      if (!profile?.is_admin) {
        router.push("/")
        return
      }

      setUser(authUser)
      setIsAdmin(true)
      setLoading(false)
    }

    checkAdmin()
  }, [router])

  if (loading) {
    return <div className="container mx-auto px-4 py-12 text-center">Loading...</div>
  }

  if (!isAdmin) {
    return null
  }

  return (
    <main className="container mx-auto px-4 py-8">
      {demoMode && (
        <div className="mb-6 p-4 bg-primary/20 border border-primary rounded-lg">
          <p className="text-sm text-center">
            <strong>Demo Mode:</strong> Connect Supabase to manage real data. 
            Admin credentials: username <code className="bg-muted px-1 rounded">admin</code> / password <code className="bg-muted px-1 rounded">admin</code>
          </p>
        </div>
      )}
      
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      {/* Site Statistics */}
      <div className="mb-8">
        <StatCounter />
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="groups">Groups</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="forum">Forum</TabsTrigger>
          <TabsTrigger value="bans">Bans</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <AdminUsers />
        </TabsContent>

        <TabsContent value="groups">
          <AdminGroups />
        </TabsContent>

        <TabsContent value="content">
          <AdminContentManagement />
        </TabsContent>

        <TabsContent value="forum">
          <AdminForum />
        </TabsContent>

        <TabsContent value="bans">
          <AdminBanManagement />
        </TabsContent>

        <TabsContent value="analytics">
          <AdminAnalytics />
        </TabsContent>
      </Tabs>
    </main>
  )
}
