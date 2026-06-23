"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Header } from "@/components/header"
import { HoneypotField } from "@/components/security/honeypot-field"
import { isHoneypotTriggered, isSubmittedTooFast } from "@/lib/security/anti-bot"
import { generateDeviceFingerprint } from "@/lib/security/fingerprint"
import { Shield } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [honeypot, setHoneypot] = useState("")
  const [deviceInfo, setDeviceInfo] = useState<Awaited<ReturnType<typeof generateDeviceFingerprint>> | null>(null)
  const [show2FA, setShow2FA] = useState(false)
  const [totpCode, setTotpCode] = useState("")
  const [pendingUserId, setPendingUserId] = useState<string | null>(null)
  const formLoadTime = useRef(Date.now())
  const [formData, setFormData] = useState({
    emailOrUsername: "",
    password: "",
  })

  useEffect(() => {
    generateDeviceFingerprint().then(setDeviceInfo)
  }, [])

  const logLoginAttemptLocal = async (supabase: ReturnType<typeof getSupabaseBrowserClient>, userId: string) => {
    try {
      const ipResponse = await fetch("https://api.ipify.org?format=json")
      const { ip } = await ipResponse.json()

      await supabase.from("login_logs").insert({
        user_id: userId,
        ip_address: ip,
        user_agent: navigator.userAgent,
        browser: deviceInfo?.browser || "Unknown",
        operating_system: deviceInfo?.os || "Unknown",
        device_type: deviceInfo?.deviceType || "unknown",
        device_fingerprint: deviceInfo?.fingerprint || null,
        timezone: deviceInfo?.timezone || "Unknown",
        language: deviceInfo?.language || "Unknown",
        platform: deviceInfo?.platform || "Unknown",
        screen_resolution: deviceInfo?.screenResolution || "0x0",
      })
    } catch (err) {
      // Non-critical - don't block login
      console.error("Failed to log login:", err)
    }
  }

  const handle2FAVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const supabase = getSupabaseBrowserClient()

      // Verify TOTP code via server action
      const response = await fetch("/api/auth/verify-totp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: pendingUserId, code: totpCode }),
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error("Invalid verification code")
      }

      // 2FA verified - log login and redirect
      if (pendingUserId) {
        await logLoginAttemptLocal(supabase, pendingUserId)
      }

      router.push("/")
      router.refresh()
    } catch (err: any) {
      setError(err.message || "Verification failed")
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    // Anti-bot checks
    if (isHoneypotTriggered(honeypot)) {
      // Silently fail for bots - don't reveal detection
      setLoading(false)
      return
    }

    if (isSubmittedTooFast(formLoadTime.current, "login")) {
      setError("Please take your time filling out the form.")
      setLoading(false)
      return
    }

    try {
      const supabase = getSupabaseBrowserClient()

      let email = formData.emailOrUsername

      // If input doesn't contain @, treat it as username and lookup email
      if (!formData.emailOrUsername.includes("@")) {
        const { data: profile } = await supabase
          .from("user_profiles")
          .select("email")
          .eq("username", formData.emailOrUsername)
          .maybeSingle()

        if (!profile) {
          throw new Error("Invalid username or password")
        }

        email = profile.email
      }

      // Sign in user with email
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password: formData.password,
      })

      if (authError) throw authError

      if (authData.user) {
        // Check if 2FA is enabled
        const { data: profile } = await supabase
          .from("user_profiles")
          .select("totp_enabled")
          .eq("id", authData.user.id)
          .maybeSingle()

        if (profile?.totp_enabled) {
          // User has 2FA enabled, show verification step
          setPendingUserId(authData.user.id)
          setShow2FA(true)
          setLoading(false)
          return
        }

        // Log device info with fingerprint
        await logLoginAttemptLocal(supabase, authData.user.id)

        router.push("/")
        router.refresh()
      }
    } catch (err: any) {
      setError(err.message || "Invalid username/email or password")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-12 flex items-center justify-center min-h-[calc(100vh-64px)]">
        <div className="max-w-md w-full bg-card border border-border rounded-lg p-8">
          {show2FA ? (
            <>
              <div className="flex items-center justify-center mb-4">
                <div className="p-3 rounded-full bg-primary/10">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
              </div>
              <h1 className="text-2xl font-bold text-center mb-2">Two-Factor Authentication</h1>
              <p className="text-center text-sm text-muted-foreground mb-6">
                Enter the 6-digit code from your authenticator app
              </p>

              {error && <div className="bg-red-500/10 border border-red-500 text-red-500 rounded p-3 mb-4">{error}</div>}

              <form onSubmit={handle2FAVerify} className="space-y-4">
                <div>
                  <Label htmlFor="totpCode">Verification Code</Label>
                  <Input
                    id="totpCode"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    autoFocus
                    autoComplete="one-time-code"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    className="text-center text-2xl tracking-[0.5em] font-mono"
                  />
                </div>

                <Button type="submit" className="w-full" disabled={loading || totpCode.length !== 6}>
                  {loading ? "Verifying..." : "Verify"}
                </Button>
              </form>

              <button
                type="button"
                onClick={() => {
                  setShow2FA(false)
                  setTotpCode("")
                  setPendingUserId(null)
                  setError(null)
                }}
                className="block w-full text-center text-sm text-muted-foreground mt-4 hover:text-foreground"
              >
                Back to login
              </button>
            </>
          ) : (
            <>
              <h1 className="text-3xl font-bold text-center mb-6">Login</h1>

              {error && <div className="bg-red-500/10 border border-red-500 text-red-500 rounded p-3 mb-4">{error}</div>}

              <form onSubmit={handleLogin} className="space-y-4">
                <HoneypotField nameField="website_url" value={honeypot} onChange={setHoneypot} />
                <div>
                  <Label htmlFor="emailOrUsername">Username or Email</Label>
                  <Input
                    id="emailOrUsername"
                    type="text"
                    required
                    value={formData.emailOrUsername}
                    onChange={(e) => setFormData({ ...formData, emailOrUsername: e.target.value })}
                    placeholder="Enter username or email"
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

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Logging in..." : "Login"}
                </Button>
              </form>

              <p className="text-center text-sm text-muted-foreground mt-4">
                {"Don't have an account? "}
                <a href="/auth/register" className="text-primary hover:underline">
                  Sign Up
                </a>
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
