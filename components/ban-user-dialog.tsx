"use client"

import { useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Ban } from "lucide-react"

interface BanUserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: any
  onBanComplete: () => void
}

export function BanUserDialog({ open, onOpenChange, user, onBanComplete }: BanUserDialogProps) {
  const [banType, setBanType] = useState<"ip" | "email" | "username">("username")
  const [reason, setReason] = useState("")
  const [duration, setDuration] = useState<"permanent" | "temporary">("permanent")
  const [days, setDays] = useState(7)
  const [loading, setLoading] = useState(false)

  const handleBan = async () => {
    setLoading(true)
    const supabase = getSupabaseBrowserClient()

    try {
      const isPermanent = duration === "permanent"
      const expiresAt = isPermanent ? null : new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString()

      // Ban based on type
      if (banType === "ip") {
        // Get user's most recent IP from login_logs
        const { data: loginData } = await supabase
          .from("login_logs")
          .select("ip_address")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .single()

        if (loginData?.ip_address) {
          await supabase.from("ip_bans").insert({
            ip_address: loginData.ip_address,
            reason,
            is_permanent: isPermanent,
            expires_at: expiresAt,
          })

          await supabase.from("ban_history").insert({
            ban_type: "ip",
            target_value: loginData.ip_address,
            user_id: user.id,
            action: "banned",
            reason,
          })
        }
      } else if (banType === "email") {
        await supabase.from("email_bans").insert({
          email: user.email,
          reason,
          is_permanent: isPermanent,
          expires_at: expiresAt,
        })

        await supabase.from("ban_history").insert({
          ban_type: "email",
          target_value: user.email,
          user_id: user.id,
          action: "banned",
          reason,
        })
      } else if (banType === "username") {
        await supabase.from("username_bans").insert({
          username: user.username,
          reason,
          is_permanent: isPermanent,
          expires_at: expiresAt,
        })

        await supabase.from("ban_history").insert({
          ban_type: "username",
          target_value: user.username,
          user_id: user.id,
          action: "banned",
          reason,
        })
      }

      onBanComplete()
    } catch (error) {
      console.error("Ban error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Ban className="h-5 w-5 text-red-500" />
            Ban User: {user.username}
          </DialogTitle>
          <DialogDescription>Select ban type and provide a reason for the ban.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Ban Type</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={banType === "username" ? "default" : "outline"}
                onClick={() => setBanType("username")}
                className="flex-1"
              >
                Username
              </Button>
              <Button
                type="button"
                variant={banType === "email" ? "default" : "outline"}
                onClick={() => setBanType("email")}
                className="flex-1"
              >
                Email
              </Button>
              <Button
                type="button"
                variant={banType === "ip" ? "default" : "outline"}
                onClick={() => setBanType("ip")}
                className="flex-1"
              >
                IP Address
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Duration</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={duration === "permanent" ? "default" : "outline"}
                onClick={() => setDuration("permanent")}
                className="flex-1"
              >
                Permanent
              </Button>
              <Button
                type="button"
                variant={duration === "temporary" ? "default" : "outline"}
                onClick={() => setDuration("temporary")}
                className="flex-1"
              >
                Temporary
              </Button>
            </div>
          </div>

          {duration === "temporary" && (
            <div className="space-y-2">
              <Label htmlFor="days">Days</Label>
              <Input
                id="days"
                type="number"
                min="1"
                value={days}
                onChange={(e) => setDays(Number.parseInt(e.target.value) || 1)}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Textarea
              id="reason"
              placeholder="Reason for ban..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleBan} disabled={loading}>
            {loading ? "Banning..." : "Ban User"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
