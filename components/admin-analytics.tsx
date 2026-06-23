"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { BarChart, Users, Eye, MapPin, Monitor, Smartphone } from "lucide-react"

export function AdminAnalytics() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSessions: 0,
    totalPageViews: 0,
    uniqueIPs: 0,
  })
  const [topPages, setTopPages] = useState<any[]>([])
  const [topLocations, setTopLocations] = useState<any[]>([])
  const [browsers, setBrowsers] = useState<any[]>([])
  const [operatingSystems, setOperatingSystems] = useState<any[]>([])
  const [exitLinks, setExitLinks] = useState<any[]>([])

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    const loadAnalytics = async () => {
      if (!supabase) {
        // Demo data when Supabase is not configured
        setStats({
          totalUsers: 1247,
          totalSessions: 8934,
          totalPageViews: 45678,
          uniqueIPs: 3421,
        })
        setTopPages([
          { url: "/videos", count: 12453 },
          { url: "/galleries", count: 8932 },
          { url: "/groups", count: 5621 },
          { url: "/upload", count: 3245 },
        ])
        setTopLocations([
          { location: "United States - New York", count: 1234 },
          { location: "United Kingdom - London", count: 892 },
          { location: "Canada - Toronto", count: 567 },
          { location: "Germany - Berlin", count: 445 },
        ])
        setBrowsers([
          { browser: "Chrome", count: 4532 },
          { browser: "Safari", count: 2341 },
          { browser: "Firefox", count: 1234 },
          { browser: "Edge", count: 567 },
        ])
        setOperatingSystems([
          { os: "Windows 11", count: 3421 },
          { os: "macOS Sonoma", count: 2134 },
          { os: "iOS 17", count: 1567 },
          { os: "Android 14", count: 1234 },
        ])
        setExitLinks([
          { url: "https://youtube.com", count: 234 },
          { url: "https://twitter.com", count: 156 },
        ])
        return
      }

      // Total users
      const { count: usersCount } = await supabase.from("user_profiles").select("*", { count: "exact", head: true })

      // Total sessions
      const { count: sessionsCount } = await supabase
        .from("visitor_sessions")
        .select("*", { count: "exact", head: true })

      // Total page views
      const { count: pageViewsCount } = await supabase.from("page_views").select("*", { count: "exact", head: true })

      // Unique IPs
      const { data: uniqueIPsData } = await supabase.from("visitor_sessions").select("ip_address")

      const uniqueIPs = new Set(uniqueIPsData?.map((s) => s.ip_address)).size

      setStats({
        totalUsers: usersCount || 0,
        totalSessions: sessionsCount || 0,
        totalPageViews: pageViewsCount || 0,
        uniqueIPs,
      })

      // Top pages by popularity
      const { data: pagesData } = await supabase.from("page_views").select("page_url")

      if (pagesData) {
        const pageCount = pagesData.reduce(
          (acc, page) => {
            acc[page.page_url] = (acc[page.page_url] || 0) + 1
            return acc
          },
          {} as Record<string, number>,
        )

        const sortedPages = Object.entries(pageCount)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 10)
          .map(([url, count]) => ({ url, count }))

        setTopPages(sortedPages)
      }

      // Top locations
      const { data: locationsData } = await supabase.from("visitor_sessions").select("country, city")

      if (locationsData) {
        const locationCount = locationsData.reduce(
          (acc, loc) => {
            const key = `${loc.country} - ${loc.city}`
            acc[key] = (acc[key] || 0) + 1
            return acc
          },
          {} as Record<string, number>,
        )

        const sortedLocations = Object.entries(locationCount)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 10)
          .map(([location, count]) => ({ location, count }))

        setTopLocations(sortedLocations)
      }

      // Browser stats
      const { data: browsersData } = await supabase.from("visitor_sessions").select("browser")

      if (browsersData) {
        const browserCount = browsersData.reduce(
          (acc, b) => {
            acc[b.browser || "Unknown"] = (acc[b.browser || "Unknown"] || 0) + 1
            return acc
          },
          {} as Record<string, number>,
        )

        const sortedBrowsers = Object.entries(browserCount)
          .sort(([, a], [, b]) => b - a)
          .map(([browser, count]) => ({ browser, count }))

        setBrowsers(sortedBrowsers)
      }

      // Operating system tracking
      const { data: osData } = await supabase.from("visitor_sessions").select("operating_system, os_version")

      if (osData) {
        const osCount = osData.reduce(
          (acc, os) => {
            const key = os.os_version ? `${os.operating_system} ${os.os_version}` : os.operating_system || "Unknown"
            acc[key] = (acc[key] || 0) + 1
            return acc
          },
          {} as Record<string, number>,
        )

        const sortedOS = Object.entries(osCount)
          .sort(([, a], [, b]) => b - a)
          .map(([os, count]) => ({ os, count }))

        setOperatingSystems(sortedOS)
      }

      // Exit links
      const { data: exitLinksData } = await supabase.from("exit_clicks").select("link_url")

      if (exitLinksData) {
        const linkCount = exitLinksData.reduce(
          (acc, link) => {
            acc[link.link_url] = (acc[link.link_url] || 0) + 1
            return acc
          },
          {} as Record<string, number>,
        )

        const sortedLinks = Object.entries(linkCount)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 10)
          .map(([url, count]) => ({ url, count }))

        setExitLinks(sortedLinks)
      }
    }

    loadAnalytics()
  }, [])

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="h-5 w-5 text-red-500" />
            <h3 className="font-semibold">Total Users</h3>
          </div>
          <p className="text-3xl font-bold">{stats.totalUsers}</p>
        </div>

        <div className="border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <BarChart className="h-5 w-5 text-red-500" />
            <h3 className="font-semibold">Total Sessions</h3>
          </div>
          <p className="text-3xl font-bold">{stats.totalSessions}</p>
        </div>

        <div className="border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="h-5 w-5 text-red-500" />
            <h3 className="font-semibold">Page Views</h3>
          </div>
          <p className="text-3xl font-bold">{stats.totalPageViews}</p>
        </div>

        <div className="border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="h-5 w-5 text-red-500" />
            <h3 className="font-semibold">Unique IPs</h3>
          </div>
          <p className="text-3xl font-bold">{stats.uniqueIPs}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Pages */}
        <div className="border border-border rounded-lg p-4">
          <h3 className="text-lg font-bold mb-4">Top Pages</h3>
          <div className="space-y-2">
            {topPages.map((page, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="text-sm truncate flex-1">{page.url}</span>
                <span className="text-sm font-semibold ml-2">{page.count} views</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Locations */}
        <div className="border border-border rounded-lg p-4">
          <h3 className="text-lg font-bold mb-4">Top Locations</h3>
          <div className="space-y-2">
            {topLocations.map((loc, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="text-sm">{loc.location}</span>
                <span className="text-sm font-semibold">{loc.count} visitors</span>
              </div>
            ))}
          </div>
        </div>

        {/* Browser Stats */}
        <div className="border border-border rounded-lg p-4">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Monitor className="h-5 w-5" />
            Browsers
          </h3>
          <div className="space-y-2">
            {browsers.map((browser, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="text-sm">{browser.browser}</span>
                <span className="text-sm font-semibold">{browser.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Operating Systems */}
        <div className="border border-border rounded-lg p-4">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            Operating Systems
          </h3>
          <div className="space-y-2">
            {operatingSystems.map((os, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="text-sm">{os.os}</span>
                <span className="text-sm font-semibold">{os.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Exit Links */}
        <div className="border border-border rounded-lg p-4">
          <h3 className="text-lg font-bold mb-4">Exit Links</h3>
          <div className="space-y-2">
            {exitLinks.map((link, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="text-sm truncate flex-1">{link.url}</span>
                <span className="text-sm font-semibold ml-2">{link.count} clicks</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
