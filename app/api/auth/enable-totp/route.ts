import { createClient } from "@/lib/supabase/server"
import { verifyTOTP } from "@/lib/security/totp"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const { code } = await request.json()

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Get user's TOTP secret
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("totp_secret")
    .eq("id", user.id)
    .maybeSingle()

  if (!profile || !profile.totp_secret) {
    return NextResponse.json({ error: "2FA not set up" }, { status: 400 })
  }

  // Verify the code first
  const isValid = verifyTOTP(profile.totp_secret, code)

  if (!isValid) {
    return NextResponse.json({ success: false, error: "Invalid verification code" }, { status: 400 })
  }

  // Enable 2FA
  const { error } = await supabase
    .from("user_profiles")
    .update({
      totp_enabled: true,
      totp_verified_at: new Date().toISOString(),
    })
    .eq("id", user.id)

  if (error) {
    return NextResponse.json({ error: "Failed to enable 2FA" }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
