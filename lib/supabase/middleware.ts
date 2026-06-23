import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { rateLimit, RATE_LIMITS } from "@/lib/security/rate-limiter"

// Security headers applied to all responses
function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload")
  response.headers.set("X-Content-Type-Options", "nosniff")
  response.headers.set("X-Frame-Options", "DENY")
  response.headers.set("X-XSS-Protection", "1; mode=block")
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
  response.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https:; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.ipify.org; frame-ancestors 'none';"
  )
  return response
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || request.headers.get("x-real-ip") || "unknown"
  const pathname = request.nextUrl.pathname

  // Rate limiting for sensitive routes
  if (pathname === "/auth/login" && request.method === "POST") {
    const { success } = rateLimit(ip, "login", RATE_LIMITS.login)
    if (!success) {
      return applySecurityHeaders(
        NextResponse.json({ error: "Too many login attempts. Please try again later." }, { status: 429 })
      )
    }
  }

  if (pathname === "/auth/register" && request.method === "POST") {
    const { success } = rateLimit(ip, "register", RATE_LIMITS.register)
    if (!success) {
      return applySecurityHeaders(
        NextResponse.json({ error: "Too many registration attempts. Please try again later." }, { status: 429 })
      )
    }
  }

  if (pathname === "/upload" && request.method === "POST") {
    const { success } = rateLimit(ip, "upload", RATE_LIMITS.upload)
    if (!success) {
      return applySecurityHeaders(
        NextResponse.json({ error: "Upload rate limit exceeded. Please try again later." }, { status: 429 })
      )
    }
  }

  // General API rate limiting
  if (pathname.startsWith("/api/")) {
    const { success } = rateLimit(ip, "api", RATE_LIMITS.api)
    if (!success) {
      return applySecurityHeaders(
        NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 })
      )
    }
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // If Supabase is not configured, skip all auth/ban checks and return early
  if (!supabaseUrl || !supabaseAnonKey) {
    return supabaseResponse
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({
          request,
        })
        cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options))
      },
    },
  })

  if (ip !== "unknown") {
    const { data: ipBan } = await supabase.from("ip_bans").select("*").eq("ip_address", ip).maybeSingle()

    if (ipBan && (ipBan.is_permanent || new Date(ipBan.expires_at) > new Date())) {
      return NextResponse.redirect(new URL("/banned", request.url))
    }
  }

  // Refresh session
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    const { data: profile } = await supabase.from("user_profiles").select("email, username").eq("id", user.id).single()

    if (profile) {
      // Check email ban
      const { data: emailBan } = await supabase.from("email_bans").select("*").eq("email", profile.email).maybeSingle()

      if (emailBan && (emailBan.is_permanent || new Date(emailBan.expires_at) > new Date())) {
        await supabase.auth.signOut()
        return NextResponse.redirect(new URL("/banned", request.url))
      }

      // Check username ban
      const { data: usernameBan } = await supabase
        .from("username_bans")
        .select("*")
        .eq("username", profile.username)
        .maybeSingle()

      if (usernameBan && (usernameBan.is_permanent || new Date(usernameBan.expires_at) > new Date())) {
        await supabase.auth.signOut()
        return NextResponse.redirect(new URL("/banned", request.url))
      }
    }
  }

  return applySecurityHeaders(supabaseResponse)
}
