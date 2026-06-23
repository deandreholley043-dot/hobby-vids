"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { ForumCategories } from "./forum-categories"
import { CreateThreadDialog } from "./create-thread-dialog"

export function ForumContent() {
  const [user, setUser] = useState<any>(null)
  const [showCreateThread, setShowCreateThread] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
  }, [])

  const handleThreadCreated = () => {
    setRefreshKey((prev) => prev + 1)
    setShowCreateThread(false)
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Forum</h1>
        {user && (
          <Button onClick={() => setShowCreateThread(true)} className="bg-red-600 hover:bg-red-700">
            <Plus className="h-4 w-4 mr-2" />
            New Thread
          </Button>
        )}
      </div>

      <ForumCategories key={refreshKey} userId={user?.id} />

      {showCreateThread && (
        <CreateThreadDialog
          userId={user?.id}
          onClose={() => setShowCreateThread(false)}
          onSuccess={handleThreadCreated}
        />
      )}
    </main>
  )
}
