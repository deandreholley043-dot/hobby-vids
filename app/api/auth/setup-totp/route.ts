import { createClient } from "@/lib/supabase/server"
import { generateTOTPSecret, generateTOTPUri } from "@/lib/security/totp"
import { NextResponse } from "next/server"

export async function POST() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Get user profile
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("email, totp_enabled")
    .eq("id", user.id)
    .maybeSingle()

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 })
  }

  // Generate new TOTP secret
  const secret = generateTOTPSecret()

  // Store secret temporarily (not enabled yet until verified)
  const { error } = await supabase
    .from("user_profiles")
    .update({ totp_secret: secret })
    .eq("id", user.id)

  if (error) {
    return NextResponse.json({ error: "Failed to setup 2FA" }, { status: 500 })
  }

  // Generate QR code URI
  const uri = generateTOTPUri(secret, profile.email)

  return NextResponse.json({ secret, uri })
}
