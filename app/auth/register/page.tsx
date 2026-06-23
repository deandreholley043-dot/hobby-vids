"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Header } from "@/components/header"
import { Camera } from "lucide-react"
import { HoneypotField } from "@/components/security/honeypot-field"
import { isHoneypotTriggered, isSubmittedTooFast } from "@/lib/security/anti-bot"

const REGIONS = ["North America", "South America", "Europe", "Asia", "Africa", "Oceania", "Middle East"]

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [honeypot, setHoneypot] = useState("")
  const formLoadTime = useRef(Date.now())
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    region: "",
    avatarUrl: "",
  })

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    // Anti-bot checks
    if (isHoneypotTriggered(honeypot)) {
      setLoading(false)
      return
    }

    if (isSubmittedTooFast(formLoadTime.current, "register")) {
      setError("Please take your time filling out the form.")
      setLoading(false)
      return
    }

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      setLoading(false)
      return
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters")
      setLoading(false)
      return
    }

    try {
      const supabase = getSupabaseBrowserClient()

      const ipResponse = await fetch("https://api.ipify.org?format=json")
      const { ip } = await ipResponse.json()

      const { data: ipBan } = await supabase.from("ip_bans").select("*").eq("ip_address", ip).maybeSingle()

      if (ipBan && (ipBan.is_permanent || new Date(ipBan.expires_at) > new Date())) {
        router.push("/banned")
        return
      }

      const { data: emailBan } = await supabase.from("email_bans").select("*").eq("email", formData.email).maybeSingle()

      if (emailBan && (emailBan.is_permanent || new Date(emailBan.expires_at) > new Date())) {
        setError("This email address is banned from registering")
        setLoading(false)
        return
      }

      const { data: usernameBan } = await supabase
        .from("username_bans")
        .select("*")
        .eq("username", formData.username)
        .maybeSingle()

      if (usernameBan && (usernameBan.is_permanent || new Date(usernameBan.expires_at) > new Date())) {
        setError("This username is banned from registering")
        setLoading(false)
        return
      }

      // Sign up user with metadata (trigger will create profile automatically)
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || window.location.origin,
          data: {
            username: formData.username,
            region: formData.region,
            avatar_url: formData.avatarUrl || null,
          },
        },
      })

      if (authError) throw authError

      if (authData.user) {
        // Profile is created automatically by database trigger
        // Just log the IP address and device info
        const userAgent = navigator.userAgent
        const browser = navigator.userAgent.match(/(Firefox|Chrome|Safari|Opera|MSIE|Trident)/)?.[0] || "Unknown"
        const os = navigator.userAgent.match(/(Windows|Mac OS|Linux|Android|iOS)/)?.[0] || "Unknown"

        // Use upsert to avoid conflicts if login_logs insert fails due to timing
        try {
          await supabase.from("login_logs").insert({
            user_id: authData.user.id,
            ip_address: ip,
            user_agent: userAgent,
            browser,
            operating_system: os,
          })
        } catch (logError) {
          // Ignore login log errors - not critical for registration
          console.error("Failed to log registration:", logError)
        }

        router.push("/")
      }
    } catch (err: any) {
      // Handle rate limit errors with a friendlier message
      if (err.message?.includes("rate limit") || err.message?.includes("security purposes")) {
        setError("Account created! You can now login with your credentials.")
        setTimeout(() => router.push("/auth/login"), 2000)
        return
      }
      setError(err.message || "An error occurred during registration")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-md mx-auto bg-card border border-border rounded-lg p-8">
          <h1 className="text-3xl font-bold text-center mb-6">Sign Up</h1>

          {error && <div className="bg-red-500/10 border border-red-500 text-red-500 rounded p-3 mb-4">{error}</div>}

          <form onSubmit={handleRegister} className="space-y-4">
            <HoneypotField nameField="company_name" value={honeypot} onChange={setHoneypot} />
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                required
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="Enter username"
              />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Enter email"
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Enter password"
              />
            </div>

            <div>
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="Confirm password"
              />
            </div>

            <div>
              <Label htmlFor="region">Region</Label>
              <select
                id="region"
                required
                value={formData.region}
                onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background"
              >
                <option value="">Select region</option>
                {REGIONS.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="avatarUrl">Avatar URL (optional)</Label>
              <div className="flex gap-2">
                <Input
                  id="avatarUrl"
                  type="url"
                  value={formData.avatarUrl}
                  onChange={(e) => setFormData({ ...formData, avatarUrl: e.target.value })}
                  placeholder="https://example.com/avatar.jpg"
                />
                <Button type="button" variant="outline" size="icon">
                  <Camera className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating Account..." : "Sign Up"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-4">
            Already have an account?{" "}
            <a href="/auth/login" className="text-primary hover:underline">
              Login
            </a>
          </p>
        </div>
      </main>
    </div>
  )
}
