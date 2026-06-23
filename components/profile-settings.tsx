"use client"

import { useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"

interface ProfileSettingsProps {
  profile: any
  onUpdate: () => void
}

export function ProfileSettings({ profile, onUpdate }: ProfileSettingsProps) {
  const [bio, setBio] = useState(profile.bio || "")
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || "")
  const [region, setRegion] = useState(profile.region || "")
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) return

    setSaving(true)

    const { error } = await supabase
      .from("user_profiles")
      .update({
        bio,
        avatar_url: avatarUrl,
        region,
        updated_at: new Date().toISOString(),
      })
      .eq("id", profile.id)

    if (!error) {
      alert("Profile updated successfully!")
      onUpdate()
    } else {
      alert("Error updating profile")
    }

    setSaving(false)
  }

  return (
    <Card className="p-6 bg-zinc-900 border-zinc-800">
      <h2 className="text-xl font-bold mb-6">Profile Settings</h2>

      <div className="space-y-4">
        <div>
          <Label htmlFor="username">Username</Label>
          <Input id="username" value={profile.username} disabled className="bg-zinc-800" />
          <p className="text-xs text-muted-foreground mt-1">Username cannot be changed</p>
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={profile.email} disabled className="bg-zinc-800" />
          <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
        </div>

        <div>
          <Label htmlFor="region">Region</Label>
          <Input
            id="region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            placeholder="Enter your region"
          />
        </div>

        <div>
          <Label htmlFor="avatar">Avatar URL</Label>
          <Input
            id="avatar"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://example.com/avatar.jpg"
          />
        </div>

        <div>
          <Label htmlFor="bio">Bio</Label>
          <Textarea
            id="bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell us about yourself..."
            rows={4}
          />
        </div>

        <Button onClick={handleSave} disabled={saving} className="bg-red-600 hover:bg-red-700">
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </Card>
  )
}
