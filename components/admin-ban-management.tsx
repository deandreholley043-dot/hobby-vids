"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Trash2, Clock, Shield } from "lucide-react"

export function AdminBanManagement() {
  const [ipBans, setIpBans] = useState<any[]>([])
  const [emailBans, setEmailBans] = useState<any[]>([])
  const [usernameBans, setUsernameBans] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<"ip" | "email" | "username">("ip")

  useEffect(() => {
    loadBans()
  }, [])

  const loadBans = async () => {
    const supabase = getSupabaseBrowserClient()

    if (!supabase) {
      // Demo data when Supabase is not configured
      setIpBans([
        { id: "1", ip_address: "192.168.1.100", reason: "Spam activity", banned_at: "2024-01-15T10:30:00Z", is_permanent: true, expires_at: null },
        { id: "2", ip_address: "10.0.0.50", reason: "Terms violation", banned_at: "2024-02-20T14:45:00Z", is_permanent: false, expires_at: "2024-03-20T14:45:00Z" },
      ])
      setEmailBans([
        { id: "1", email: "spammer@example.com", reason: "Multiple spam accounts", banned_at: "2024-01-10T08:00:00Z", is_permanent: true, expires_at: null },
      ])
      setUsernameBans([
        { id: "1", username: "baduser123", reason: "Inappropriate content", banned_at: "2024-02-01T12:00:00Z", is_permanent: false, expires_at: "2024-04-01T12:00:00Z" },
      ])
      return
    }

    const { data: ipData } = await supabase.from("ip_bans").select("*").order("banned_at", { ascending: false })

    const { data: emailData } = await supabase.from("email_bans").select("*").order("banned_at", { ascending: false })

    const { data: usernameData } = await supabase
      .from("username_bans")
      .select("*")
      .order("banned_at", { ascending: false })

    if (ipData) setIpBans(ipData)
    if (emailData) setEmailBans(emailData)
    if (usernameData) setUsernameBans(usernameData)
  }

  const removeBan = async (id: string, type: "ip" | "email" | "username") => {
    const supabase = getSupabaseBrowserClient()
    const table = type === "ip" ? "ip_bans" : type === "email" ? "email_bans" : "username_bans"

    await supabase.from(table).delete().eq("id", id)

    loadBans()
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getBans = () => {
    if (activeTab === "ip") return ipBans
    if (activeTab === "email") return emailBans
    return usernameBans
  }

  const getTargetField = (ban: any) => {
    if (activeTab === "ip") return ban.ip_address
    if (activeTab === "email") return ban.email
    return ban.username
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 border-b border-border">
        <Button
          variant={activeTab === "ip" ? "default" : "ghost"}
          onClick={() => setActiveTab("ip")}
          className="rounded-b-none"
        >
          IP Bans ({ipBans.length})
        </Button>
        <Button
          variant={activeTab === "email" ? "default" : "ghost"}
          onClick={() => setActiveTab("email")}
          className="rounded-b-none"
        >
          Email Bans ({emailBans.length})
        </Button>
        <Button
          variant={activeTab === "username" ? "default" : "ghost"}
          onClick={() => setActiveTab("username")}
          className="rounded-b-none"
        >
          Username Bans ({usernameBans.length})
        </Button>
      </div>

      <div className="border border-border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="text-left p-4">Target</th>
              <th className="text-left p-4">Reason</th>
              <th className="text-left p-4">Banned At</th>
              <th className="text-left p-4">Type</th>
              <th className="text-left p-4">Expires</th>
              <th className="text-left p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {getBans().map((ban) => (
              <tr key={ban.id} className="hover:bg-muted/50">
                <td className="p-4 font-mono">{getTargetField(ban)}</td>
                <td className="p-4">{ban.reason || "No reason provided"}</td>
                <td className="p-4">{formatDate(ban.banned_at)}</td>
                <td className="p-4">
                  {ban.is_permanent ? (
                    <span className="inline-flex items-center gap-1 text-red-500">
                      <Shield className="h-3 w-3" />
                      Permanent
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Temporary
                    </span>
                  )}
                </td>
                <td className="p-4">{ban.is_permanent ? "Never" : formatDate(ban.expires_at)}</td>
                <td className="p-4">
                  <Button size="sm" variant="outline" onClick={() => removeBan(ban.id, activeTab)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {getBans().length === 0 && (
          <div className="text-center py-12 text-muted-foreground">No {activeTab} bans found</div>
        )}
      </div>
    </div>
  )
}
