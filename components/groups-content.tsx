"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { GroupGrid } from "./group-grid"
import { CreateGroupDialog } from "./create-group-dialog"

type GroupTab = "recently-updated" | "new" | "popular" | "most-uploads" | "most-posts"

export function GroupsContent() {
  const [user, setUser] = useState<any>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [activeTab, setActiveTab] = useState<GroupTab>("recently-updated")

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()
    if (supabase) {
      supabase.auth.getUser().then(({ data }) => setUser(data.user))
    }
  }, [])

  const handleGroupCreated = () => {
    setRefreshKey((prev) => prev + 1)
    setShowCreateDialog(false)
  }

  return (
    <main className="container mx-auto px-4 py-6 md:py-8">
      <div className="text-center mb-6 md:mb-8">
        <h1 className="text-2xl md:text-4xl font-bold mb-3 md:mb-4">Groups</h1>
        <p className="text-muted-foreground max-w-4xl mx-auto text-xs md:text-sm px-2">
          Welcome to HobbyVids groups! Think of groups as a way to filter and direct your HobbyVids experience. See what
          you want to see, and filter out what you don't! Join one or more of them... can't find one to suit your taste?
          Make your own, and moderate it yourself. Please read the{" "}
          <a href="#" className="text-red-500 hover:underline">
            help
          </a>{" "}
          for more information.
        </p>
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 border-b border-border gap-4">
        <div className="flex gap-4 md:gap-8 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          <button
            onClick={() => setActiveTab("recently-updated")}
            className={`pb-3 text-xs md:text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === "recently-updated"
                ? "text-white border-b-2 border-red-500"
                : "text-muted-foreground hover:text-white"
            }`}
          >
            RECENTLY UPDATED
          </button>
          <button
            onClick={() => setActiveTab("new")}
            className={`pb-3 text-xs md:text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === "new" ? "text-white border-b-2 border-red-500" : "text-muted-foreground hover:text-white"
            }`}
          >
            NEW GROUPS
          </button>
          <button
            onClick={() => setActiveTab("popular")}
            className={`pb-3 text-xs md:text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === "popular"
                ? "text-white border-b-2 border-red-500"
                : "text-muted-foreground hover:text-white"
            }`}
          >
            POPULAR GROUPS
          </button>
          <button
            onClick={() => setActiveTab("most-uploads")}
            className={`pb-3 text-xs md:text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === "most-uploads"
                ? "text-white border-b-2 border-red-500"
                : "text-muted-foreground hover:text-white"
            }`}
          >
            MOST UPLOADS
          </button>
          <button
            onClick={() => setActiveTab("most-posts")}
            className={`pb-3 text-xs md:text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === "most-posts"
                ? "text-white border-b-2 border-red-500"
                : "text-muted-foreground hover:text-white"
            }`}
          >
            MOST POSTS
          </button>
        </div>

        {user && (
          <Button
            onClick={() => setShowCreateDialog(true)}
            size="sm"
            className="bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 w-full md:w-auto"
          >
            CREATE GROUP
          </Button>
        )}
      </div>

      <GroupGrid key={refreshKey} filter={activeTab} />

      {showCreateDialog && (
        <CreateGroupDialog onClose={() => setShowCreateDialog(false)} onSuccess={handleGroupCreated} />
      )}
    </main>
  )
}
