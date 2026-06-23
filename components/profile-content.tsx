"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card } from "@/components/ui/card"
import { Mail, Video, ImageIcon, Users, Settings, Folder } from "lucide-react"
import { PMFeatureBanner } from "./pm-feature-banner"
import { ProfileInbox } from "./profile-inbox"
import { ProfileVideos } from "./profile-videos"
import { ProfilePictures } from "./profile-pictures"
import { ProfileGroups } from "./profile-groups"
import { ProfileSettings } from "./profile-settings"
import { ProfileGalleries } from "./profile-galleries"

interface ProfileContentProps {
  username: string
}

export function ProfileContent({ username }: ProfileContentProps) {
  const [profile, setProfile] = useState<any>(null)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isOwnProfile, setIsOwnProfile] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [username])

  const loadProfile = async () => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      setLoading(false)
      return
    }

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()
    setCurrentUser(user)

    // Get profile data
    const { data } = await supabase.from("user_profiles").select("*").eq("username", username).single()

    setProfile(data)
    setIsOwnProfile(user?.id === data?.id)
    setLoading(false)
  }

  if (loading) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="text-center">Loading profile...</div>
      </main>
    )
  }

  if (!profile) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="text-center">Profile not found</div>
      </main>
    )
  }

  return (
    <main className="container mx-auto px-4 py-8">
      {/* Profile Header */}
      <Card className="p-6 mb-6 bg-zinc-900 border-zinc-800">
        <div className="flex items-start gap-6">
          {/* Avatar */}
          <div className="flex-shrink-0">
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url || "/placeholder.svg"}
                alt={profile.username}
                className="w-24 h-24 rounded-full object-cover border-2 border-red-600"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-zinc-800 flex items-center justify-center border-2 border-red-600">
                <span className="text-3xl font-bold text-red-600">{profile.username.charAt(0).toUpperCase()}</span>
              </div>
            )}
          </div>

          {/* Profile Info */}
          <div className="flex-1">
            <h1 className="text-2xl font-bold mb-1">{profile.username}</h1>
            <p className="text-muted-foreground mb-2">{profile.region}</p>
            {profile.bio && <p className="text-sm mb-4">{profile.bio}</p>}
            <div className="flex gap-4 text-sm text-muted-foreground">
              <span>Member since {new Date(profile.created_at).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Action Button */}
          {!isOwnProfile && currentUser && (
            <Button className="bg-red-600 hover:bg-red-700">
              <Mail className="h-4 w-4 mr-2" />
              Send Message
            </Button>
          )}
        </div>
      </Card>

      {/* PM Banner 2: Below profile header - Compact action banner (for other users' profiles) */}
      {!isOwnProfile && currentUser && (
        <PMFeatureBanner variant="profile" />
      )}

      {/* Profile Content with Sidebar */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Content */}
        <div className="flex-1">
          {/* Profile Tabs */}
          <Tabs defaultValue={isOwnProfile ? "inbox" : "videos"} className="w-full">
        <TabsList className="w-full justify-start border-b border-zinc-800 bg-transparent rounded-none h-auto p-0">
          {isOwnProfile && (
            <TabsTrigger
              value="inbox"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-red-600 data-[state=active]:bg-transparent"
            >
              <Mail className="h-4 w-4 mr-2" />
              Inbox
            </TabsTrigger>
          )}
          <TabsTrigger
            value="videos"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-red-600 data-[state=active]:bg-transparent"
          >
            <Video className="h-4 w-4 mr-2" />
            Videos
          </TabsTrigger>
          <TabsTrigger
            value="pictures"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-red-600 data-[state=active]:bg-transparent"
          >
            <ImageIcon className="h-4 w-4 mr-2" />
            Pictures
          </TabsTrigger>
          <TabsTrigger
            value="galleries"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-red-600 data-[state=active]:bg-transparent"
          >
            <Folder className="h-4 w-4 mr-2" />
            Galleries
          </TabsTrigger>
          <TabsTrigger
            value="groups"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-red-600 data-[state=active]:bg-transparent"
          >
            <Users className="h-4 w-4 mr-2" />
            Groups
          </TabsTrigger>
          {isOwnProfile && (
            <TabsTrigger
              value="settings"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-red-600 data-[state=active]:bg-transparent"
            >
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </TabsTrigger>
          )}
        </TabsList>

        {isOwnProfile && (
          <TabsContent value="inbox" className="mt-6">
            {/* PM Banner 1: Inbox area - Full width promotional banner */}
            <PMFeatureBanner variant="inbox" />
            <ProfileInbox userId={profile.id} />
          </TabsContent>
        )}

        <TabsContent value="videos" className="mt-6">
          <ProfileVideos userId={profile.id} />
        </TabsContent>

        <TabsContent value="pictures" className="mt-6">
          <ProfilePictures userId={profile.id} />
        </TabsContent>

        <TabsContent value="galleries" className="mt-6">
          <ProfileGalleries userId={profile.id} isOwnProfile={isOwnProfile} />
        </TabsContent>

        <TabsContent value="groups" className="mt-6">
          <ProfileGroups userId={profile.id} />
        </TabsContent>

        {isOwnProfile && (
          <TabsContent value="settings" className="mt-6">
            <ProfileSettings profile={profile} onUpdate={loadProfile} />
          </TabsContent>
        )}
      </Tabs>

          {/* PM Banner 4: Footer banner - Below content */}
          {!isOwnProfile && currentUser && (
            <div className="mt-6 rounded-lg overflow-hidden border border-zinc-800">
              <PMFeatureBanner variant="footer" dismissible={false} />
            </div>
          )}
        </div>

        {/* PM Banner 3: Sidebar banner - Vertical feature list */}
        <div className="w-full lg:w-64 flex-shrink-0">
          <div className="sticky top-4">
            <PMFeatureBanner variant="sidebar" dismissible={false} />
          </div>
        </div>
      </div>
    </main>
  )
}
