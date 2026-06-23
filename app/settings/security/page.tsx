"use client"

import React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Header } from "@/components/header"
import { Shield, ShieldCheck, ShieldOff, Copy, Check, Loader2 } from "lucide-react"

export default function SecuritySettingsPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [setupLoading, setSetupLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // 2FA setup state
  const [setupStep, setSetupStep] = useState<"idle" | "qr" | "verify">("idle")
  const [totpSecret, setTotpSecret] = useState("")
  const [totpUri, setTotpUri] = useState("")
  const [verifyCode, setVerifyCode] = useState("")
  const [copied, setCopied] = useState(false)

  // Disable 2FA state
  const [showDisable, setShowDisable] = useState(false)
  const [disableCode, setDisableCode] = useState("")

  useEffect(() => {
    const loadProfile = async () => {
      const supabase = getSupabaseBrowserClient()
      const { data: { user: authUser } } = await supabase.auth.getUser()

      if (!authUser) {
        router.push("/auth/login")
        return
      }

      setUser(authUser)

      const { data: profileData } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", authUser.id)
        .maybeSingle()

      setProfile(profileData)
      setLoading(false)
    }

    loadProfile()
  }, [router])

  const handleSetup2FA = async () => {
    setSetupLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/auth/setup-totp", { method: "POST" })
      const data = await response.json()

      if (!response.ok) throw new Error(data.error)

      setTotpSecret(data.secret)
      setTotpUri(data.uri)
      setSetupStep("qr")
    } catch (err: any) {
      setError(err.message || "Failed to setup 2FA")
    } finally {
      setSetupLoading(false)
    }
  }

  const handleEnable2FA = async (e: React.FormEvent) => {
    e.preventDefault()
    setSetupLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/auth/enable-totp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: verifyCode }),
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error)

      setSuccess("Two-factor authentication has been enabled successfully!")
      setSetupStep("idle")
      setVerifyCode("")
      setProfile({ ...profile, totp_enabled: true })
    } catch (err: any) {
      setError(err.message || "Invalid verification code")
    } finally {
      setSetupLoading(false)
    }
  }

  const handleDisable2FA = async (e: React.FormEvent) => {
    e.preventDefault()
    setSetupLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/auth/disable-totp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: disableCode }),
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error)

      setSuccess("Two-factor authentication has been disabled.")
      setShowDisable(false)
      setDisableCode("")
      setProfile({ ...profile, totp_enabled: false })
    } catch (err: any) {
      setError(err.message || "Invalid verification code")
    } finally {
      setSetupLoading(false)
    }
  }

  const copySecret = () => {
    navigator.clipboard.writeText(totpSecret)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-12 flex items-center justify-center min-h-[calc(100vh-64px)]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8 md:py-12 max-w-2xl">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Security Settings</h1>
        <p className="text-muted-foreground mb-8">Manage your account security and two-factor authentication.</p>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 rounded-lg p-4 mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-500/10 border border-green-500 text-green-500 rounded-lg p-4 mb-6">
            {success}
          </div>
        )}

        {/* 2FA Section */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-start gap-4 mb-6">
            <div className={`p-3 rounded-full ${profile?.totp_enabled ? "bg-green-500/10" : "bg-muted"}`}>
              {profile?.totp_enabled ? (
                <ShieldCheck className="h-6 w-6 text-green-500" />
              ) : (
                <Shield className="h-6 w-6 text-muted-foreground" />
              )}
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold">Two-Factor Authentication</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {profile?.totp_enabled
                  ? "Your account is protected with two-factor authentication."
                  : "Add an extra layer of security to your account by enabling two-factor authentication."
                }
              </p>
            </div>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
              profile?.totp_enabled
                ? "bg-green-500/10 text-green-500"
                : "bg-yellow-500/10 text-yellow-500"
            }`}>
              {profile?.totp_enabled ? "Enabled" : "Disabled"}
            </span>
          </div>

          {/* Setup Flow */}
          {setupStep === "idle" && !profile?.totp_enabled && !showDisable && (
            <Button
              onClick={handleSetup2FA}
              disabled={setupLoading}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {setupLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Setting up...
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4 mr-2" />
                  Enable Two-Factor Authentication
                </>
              )}
            </Button>
          )}

          {/* QR Code Step */}
          {setupStep === "qr" && (
            <div className="space-y-6">
              <div className="bg-muted/50 rounded-lg p-6">
                <h3 className="font-medium mb-3">Step 1: Scan QR Code</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Scan the QR code below with your authenticator app (Google Authenticator, Authy, etc.)
                </p>

                <div className="flex justify-center mb-4">
                  <div className="bg-white p-4 rounded-lg">
                    {/* QR Code rendered as an image from API */}
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(totpUri)}`}
                      alt="2FA QR Code"
                      width={200}
                      height={200}
                      crossOrigin="anonymous"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{"Or enter this secret key manually:"}</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-background border border-border rounded px-3 py-2 text-sm font-mono break-all">
                      {totpSecret}
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copySecret}
                      className="shrink-0 bg-transparent border-border"
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setSetupStep("idle")}
                  className="bg-transparent border-border"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => setSetupStep("verify")}
                  className="bg-red-600 text-white hover:bg-red-700"
                >
                  Continue to Verification
                </Button>
              </div>
            </div>
          )}

          {/* Verify Step */}
          {setupStep === "verify" && (
            <div className="space-y-6">
              <div className="bg-muted/50 rounded-lg p-6">
                <h3 className="font-medium mb-3">Step 2: Verify Code</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Enter the 6-digit code from your authenticator app to verify the setup.
                </p>

                <form onSubmit={handleEnable2FA} className="space-y-4">
                  <div>
                    <Label htmlFor="verifyCode">Verification Code</Label>
                    <Input
                      id="verifyCode"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      required
                      autoFocus
                      autoComplete="one-time-code"
                      value={verifyCode}
                      onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="000000"
                      className="text-center text-2xl tracking-[0.5em] font-mono max-w-xs"
                    />
                  </div>

                  <div className="flex gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSetupStep("qr")}
                      className="bg-transparent border-border"
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      disabled={setupLoading || verifyCode.length !== 6}
                      className="bg-red-600 text-white hover:bg-red-700"
                    >
                      {setupLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        "Enable 2FA"
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Disable 2FA */}
          {profile?.totp_enabled && !showDisable && setupStep === "idle" && (
            <Button
              variant="outline"
              onClick={() => setShowDisable(true)}
              className="bg-transparent border-red-500/30 text-red-500 hover:bg-red-500/10"
            >
              <ShieldOff className="h-4 w-4 mr-2" />
              Disable Two-Factor Authentication
            </Button>
          )}

          {showDisable && (
            <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-6">
              <h3 className="font-medium text-red-500 mb-2">Disable Two-Factor Authentication</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Enter your current 2FA code to confirm disabling two-factor authentication. This will make your account less secure.
              </p>

              <form onSubmit={handleDisable2FA} className="space-y-4">
                <div>
                  <Label htmlFor="disableCode">Verification Code</Label>
                  <Input
                    id="disableCode"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    autoFocus
                    autoComplete="one-time-code"
                    value={disableCode}
                    onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    className="text-center text-2xl tracking-[0.5em] font-mono max-w-xs"
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => { setShowDisable(false); setDisableCode("") }}
                    className="bg-transparent border-border"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={setupLoading || disableCode.length !== 6}
                    className="bg-red-600 text-white hover:bg-red-700"
                  >
                    {setupLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Disabling...
                      </>
                    ) : (
                      "Disable 2FA"
                    )}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Login History Section */}
        <div className="bg-card border border-border rounded-lg p-6 mt-6">
          <h2 className="text-lg font-semibold mb-4">Recent Login Activity</h2>
          <LoginHistory userId={user?.id} />
        </div>
      </main>
    </div>
  )
}

function LoginHistory({ userId }: { userId: string }) {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLogs = async () => {
      const supabase = getSupabaseBrowserClient()
      const { data } = await supabase
        .from("login_logs")
        .select("*")
        .eq("user_id", userId)
        .order("logged_in_at", { ascending: false })
        .limit(10)

      setLogs(data || [])
      setLoading(false)
    }

    if (userId) fetchLogs()
  }, [userId])

  if (loading) {
    return <div className="text-sm text-muted-foreground">Loading login history...</div>
  }

  if (logs.length === 0) {
    return <div className="text-sm text-muted-foreground">No login activity recorded yet.</div>
  }

  return (
    <div className="space-y-3">
      {logs.map((log) => (
        <div key={log.id} className="flex items-center justify-between bg-muted/50 rounded-lg p-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">
                {log.browser || "Unknown"} on {log.operating_system || "Unknown"}
              </span>
              {log.device_type && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                  {log.device_type}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{log.ip_address}</span>
              {log.device_fingerprint && (
                <>
                  <span>{"·"}</span>
                  <span>FP: {log.device_fingerprint.slice(0, 8)}...</span>
                </>
              )}
            </div>
          </div>
          <div className="text-xs text-muted-foreground text-right">
            {new Date(log.logged_in_at).toLocaleDateString()}<br />
            {new Date(log.logged_in_at).toLocaleTimeString()}
          </div>
        </div>
      ))}
    </div>
  )
}
