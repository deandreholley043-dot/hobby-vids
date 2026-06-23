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
    .select("totp_secret, totp_enabled")
    .eq("id", user.id)
    .maybeSingle()

  if (!profile || !profile.totp_enabled) {
    return NextResponse.json({ error: "2FA is not enabled" }, { status: 400 })
  }

  // Verify the code first
  const isValid = verifyTOTP(profile.totp_secret!, code)

  if (!isValid) {
    return NextResponse.json({ success: false, error: "Invalid verification code" }, { status: 400 })
  }

  // Disable 2FA
  const { error } = await supabase
    .from("user_profiles")
    .update({
      totp_enabled: false,
      totp_secret: null,
      totp_verified_at: null,
    })
    .eq("id", user.id)

  if (error) {
    return NextResponse.json({ error: "Failed to disable 2FA" }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
