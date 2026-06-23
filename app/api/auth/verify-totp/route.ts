import { createClient } from "@/lib/supabase/server"
import { verifyTOTP } from "@/lib/security/totp"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const { userId, code } = await request.json()

  if (!userId || !code) {
    return NextResponse.json({ error: "Missing userId or code" }, { status: 400 })
  }

  const supabase = await createClient()

  // Get user's TOTP secret
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("totp_secret, totp_enabled")
    .eq("id", userId)
    .maybeSingle()

  if (!profile || !profile.totp_secret) {
    return NextResponse.json({ error: "2FA not configured" }, { status: 400 })
  }

  // Verify the code
  const isValid = verifyTOTP(profile.totp_secret, code)

  if (!isValid) {
    return NextResponse.json({ success: false, error: "Invalid code" }, { status: 401 })
  }

  return NextResponse.json({ success: true })
}
