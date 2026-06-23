"use client"

import { useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"

export function AnalyticsTracker() {
  useEffect(() => {
    const trackVisitor = async () => {
      const supabase = getSupabaseBrowserClient()

      if (!supabase) {
        console.log("[v0] Analytics tracking disabled - Supabase not configured")
        return
      }

      // Get or create session ID
      let sessionId = sessionStorage.getItem("visitor_session_id")

      if (!sessionId) {
        sessionId = crypto.randomUUID()
        sessionStorage.setItem("visitor_session_id", sessionId)

        // Create visitor session
        const userAgent = navigator.userAgent
        const screenWidth = window.screen.width
        const screenHeight = window.screen.height

        // Parse browser and OS from user agent
        const getBrowserInfo = () => {
          const ua = userAgent.toLowerCase()
          if (ua.includes("chrome")) return { browser: "Chrome", version: ua.match(/chrome\/([\d.]+)/)?.[1] || "" }
          if (ua.includes("safari")) return { browser: "Safari", version: ua.match(/version\/([\d.]+)/)?.[1] || "" }
          if (ua.includes("firefox")) return { browser: "Firefox", version: ua.match(/firefox\/([\d.]+)/)?.[1] || "" }
          if (ua.includes("edge")) return { browser: "Edge", version: ua.match(/edge\/([\d.]+)/)?.[1] || "" }
          return { browser: "Unknown", version: "" }
        }

        const getOSInfo = () => {
          const ua = userAgent.toLowerCase()
          if (ua.includes("windows nt 10")) return { os: "Windows", version: "10" }
          if (ua.includes("windows nt 11")) return { os: "Windows", version: "11" }
          if (ua.includes("windows")) return { os: "Windows", version: "Unknown" }
          if (ua.includes("mac os x")) {
            const version = ua.match(/mac os x ([\d_]+)/)?.[1]?.replace(/_/g, ".") || "Unknown"
            return { os: "macOS", version }
          }
          if (ua.includes("android")) {
            const version = ua.match(/android ([\d.]+)/)?.[1] || "Unknown"
            return { os: "Android", version }
          }
          if (ua.includes("iphone") || ua.includes("ipad")) {
            const version = ua.match(/os ([\d_]+)/)?.[1]?.replace(/_/g, ".") || "Unknown"
            return { os: "iOS", version }
          }
          if (ua.includes("linux")) return { os: "Linux", version: "Unknown" }
          return { os: "Unknown", version: "" }
        }

        const browserInfo = getBrowserInfo()
        const osInfo = getOSInfo()

        // Get device type
        const getDeviceType = () => {
          if (/mobile|android|iphone/i.test(userAgent)) return "Mobile"
          if (/tablet|ipad/i.test(userAgent)) return "Tablet"
          return "Desktop"
        }

        // Get IP and location from API
        const getIPInfo = async () => {
          try {
            const response = await fetch("/api/get-ip")
            return await response.json()
          } catch (error) {
            console.error("[v0] Failed to get IP info:", error)
            return { ip: "Unknown" }
          }
        }

        const ipInfo = await getIPInfo()

        await supabase.from("visitor_sessions").insert({
          session_id: sessionId,
          ip_address: ipInfo.ip || "0.0.0.0",
          user_agent: userAgent,
          browser: browserInfo.browser,
          os: `${osInfo.os} ${osInfo.version}`.trim(),
          device_type: getDeviceType(),
          screen_resolution: `${screenWidth}x${screenHeight}`,
          country: ipInfo.country || null,
          region: ipInfo.region || null,
          city: ipInfo.city || null,
          referrer: document.referrer || null,
        })
      }

      // Track page view by incrementing page_views count on the session
      const trackPageView = async () => {
        const { data: sessionData } = await supabase
          .from("visitor_sessions")
          .select("id, page_views")
          .eq("session_id", sessionId)
          .maybeSingle()

        if (sessionData) {
          await supabase
            .from("visitor_sessions")
            .update({ page_views: (sessionData.page_views || 0) + 1 })
            .eq("id", sessionData.id)
        }
      }

      trackPageView()
    }

    trackVisitor()
  }, [])

  return null
}
