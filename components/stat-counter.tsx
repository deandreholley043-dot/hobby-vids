"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { 
  Users, Video, ImageIcon, Eye, MessageSquare, FolderOpen, 
  Globe, Monitor, Smartphone, Tablet, Clock, TrendingUp,
  Play, Heart, Share2, AlertTriangle, DollarSign, UserCheck
} from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Stats {
  totalUsers: number
  totalVideos: number
  totalPictures: number
  totalViews: number
  totalGroups: number
  totalForumPosts: number
  onlineNow: number
  totalWatchTime: number
  avgWatchTime: number
  completionRate: number
  totalLikes: number
  totalShares: number
  totalComments: number
  newUsersToday: number
  returningUsers: number
}

interface BrowserStats {
  browser: string
  count: number
  percentage: number
}

interface OSStats {
  os: string
  count: number
  percentage: number
}

interface DeviceStats {
  device: string
  count: number
  percentage: number
}

interface LocationStats {
  country: string
  count: number
  percentage: number
}

interface TrafficSource {
  source: string
  count: number
  percentage: number
}

interface VideoPerformance {
  avgViewDuration: number
  completionRate: number
  dropOffPoints: { timestamp: number; percentage: number }[]
  bufferingEvents: number
  playbackErrors: number
}

export function StatCounter() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalVideos: 0,
    totalPictures: 0,
    totalViews: 0,
    totalGroups: 0,
    totalForumPosts: 0,
    onlineNow: 0,
    totalWatchTime: 0,
    avgWatchTime: 0,
    completionRate: 0,
    totalLikes: 0,
    totalShares: 0,
    totalComments: 0,
    newUsersToday: 0,
    returningUsers: 0,
  })
  const [browsers, setBrowsers] = useState<BrowserStats[]>([])
  const [operatingSystems, setOperatingSystems] = useState<OSStats[]>([])
  const [devices, setDevices] = useState<DeviceStats[]>([])
  const [locations, setLocations] = useState<LocationStats[]>([])
  const [trafficSources, setTrafficSources] = useState<TrafficSource[]>([])
  const [videoPerformance, setVideoPerformance] = useState<VideoPerformance>({
    avgViewDuration: 0,
    completionRate: 0,
    dropOffPoints: [],
    bufferingEvents: 0,
    playbackErrors: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      const supabase = getSupabaseBrowserClient()

      if (!supabase) {
        // Demo data when Supabase is not configured
        setStats({
          totalUsers: 12847,
          totalVideos: 45632,
          totalPictures: 128945,
          totalViews: 8934521,
          totalGroups: 1234,
          totalForumPosts: 56789,
          onlineNow: 342,
          totalWatchTime: 2456789,
          avgWatchTime: 4.5,
          completionRate: 68.5,
          totalLikes: 345678,
          totalShares: 23456,
          totalComments: 89012,
          newUsersToday: 156,
          returningUsers: 4523,
        })
        setBrowsers([
          { browser: "Chrome", count: 5234, percentage: 52.3 },
          { browser: "Safari", count: 2341, percentage: 23.4 },
          { browser: "Firefox", count: 1234, percentage: 12.3 },
          { browser: "Edge", count: 756, percentage: 7.6 },
          { browser: "Opera", count: 234, percentage: 2.3 },
          { browser: "Other", count: 201, percentage: 2.0 },
        ])
        setOperatingSystems([
          { os: "Windows 11", count: 3421, percentage: 34.2 },
          { os: "macOS Sonoma", count: 2134, percentage: 21.3 },
          { os: "iOS 17", count: 1867, percentage: 18.7 },
          { os: "Android 14", count: 1534, percentage: 15.3 },
          { os: "Windows 10", count: 678, percentage: 6.8 },
          { os: "Linux", count: 366, percentage: 3.7 },
        ])
        setDevices([
          { device: "Desktop", count: 4532, percentage: 45.3 },
          { device: "Mobile", count: 4123, percentage: 41.2 },
          { device: "Tablet", count: 1045, percentage: 10.5 },
          { device: "Smart TV", count: 300, percentage: 3.0 },
        ])
        setLocations([
          { country: "United States", count: 3456, percentage: 34.6 },
          { country: "United Kingdom", count: 1234, percentage: 12.3 },
          { country: "Germany", count: 987, percentage: 9.9 },
          { country: "Canada", count: 876, percentage: 8.8 },
          { country: "France", count: 654, percentage: 6.5 },
          { country: "Australia", count: 543, percentage: 5.4 },
          { country: "Other", count: 2250, percentage: 22.5 },
        ])
        setTrafficSources([
          { source: "Direct", count: 3456, percentage: 34.6 },
          { source: "Search Engines", count: 2345, percentage: 23.5 },
          { source: "Social Media", count: 1987, percentage: 19.9 },
          { source: "Referral", count: 1234, percentage: 12.3 },
          { source: "Email", count: 567, percentage: 5.7 },
          { source: "Other", count: 411, percentage: 4.1 },
        ])
        setVideoPerformance({
          avgViewDuration: 4.5,
          completionRate: 68.5,
          dropOffPoints: [
            { timestamp: 30, percentage: 15 },
            { timestamp: 60, percentage: 25 },
            { timestamp: 120, percentage: 40 },
            { timestamp: 180, percentage: 55 },
          ],
          bufferingEvents: 234,
          playbackErrors: 12,
        })
        setLoading(false)
        return
      }

      try {
        const [usersRes, videosRes, picturesRes, groupsRes, postsRes] = await Promise.all([
          supabase.from("user_profiles").select("*", { count: "exact", head: true }),
          supabase.from("videos").select("*", { count: "exact", head: true }),
          supabase.from("pictures").select("*", { count: "exact", head: true }),
          supabase.from("groups").select("*", { count: "exact", head: true }),
          supabase.from("forum_posts").select("*", { count: "exact", head: true }),
        ])

        const { data: viewsData } = await supabase.from("videos").select("views_count, likes_count")
        const totalVideoViews = viewsData?.reduce((sum, v) => sum + (v.views_count || 0), 0) || 0
        const totalVideoLikes = viewsData?.reduce((sum, v) => sum + (v.likes_count || 0), 0) || 0

        const { data: picViewsData } = await supabase.from("pictures").select("views_count, likes_count")
        const totalPicViews = picViewsData?.reduce((sum, p) => sum + (p.views_count || 0), 0) || 0
        const totalPicLikes = picViewsData?.reduce((sum, p) => sum + (p.likes_count || 0), 0) || 0

        const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString()
        const { count: onlineCount } = await supabase
          .from("visitor_sessions")
          .select("*", { count: "exact", head: true })
          .gte("started_at", fifteenMinutesAgo)

        // Get browser stats
        const { data: browserData } = await supabase
          .from("visitor_sessions")
          .select("browser")
        
        if (browserData) {
          const browserCounts: Record<string, number> = {}
          browserData.forEach(session => {
            const browser = session.browser || "Unknown"
            browserCounts[browser] = (browserCounts[browser] || 0) + 1
          })
          const total = browserData.length
          const browserStats = Object.entries(browserCounts)
            .map(([browser, count]) => ({
              browser,
              count,
              percentage: Math.round((count / total) * 1000) / 10
            }))
            .sort((a, b) => b.count - a.count)
          setBrowsers(browserStats)
        }

        // Get OS stats
        const { data: osData } = await supabase
          .from("visitor_sessions")
          .select("os")
        
        if (osData) {
          const osCounts: Record<string, number> = {}
          osData.forEach(session => {
            const os = session.os || "Unknown"
            osCounts[os] = (osCounts[os] || 0) + 1
          })
          const total = osData.length
          const osStats = Object.entries(osCounts)
            .map(([os, count]) => ({
              os,
              count,
              percentage: Math.round((count / total) * 1000) / 10
            }))
            .sort((a, b) => b.count - a.count)
          setOperatingSystems(osStats)
        }

        // Get device stats
        const { data: deviceData } = await supabase
          .from("visitor_sessions")
          .select("device_type")
        
        if (deviceData) {
          const deviceCounts: Record<string, number> = {}
          deviceData.forEach(session => {
            const device = session.device_type || "Unknown"
            deviceCounts[device] = (deviceCounts[device] || 0) + 1
          })
          const total = deviceData.length
          const deviceStats = Object.entries(deviceCounts)
            .map(([device, count]) => ({
              device,
              count,
              percentage: Math.round((count / total) * 1000) / 10
            }))
            .sort((a, b) => b.count - a.count)
          setDevices(deviceStats)
        }

        // Get location stats
        const { data: locationData } = await supabase
          .from("visitor_sessions")
          .select("country")
        
        if (locationData) {
          const locationCounts: Record<string, number> = {}
          locationData.forEach(session => {
            const country = session.country || "Unknown"
            locationCounts[country] = (locationCounts[country] || 0) + 1
          })
          const total = locationData.length
          const locationStats = Object.entries(locationCounts)
            .map(([country, count]) => ({
              country,
              count,
              percentage: Math.round((count / total) * 1000) / 10
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10)
          setLocations(locationStats)
        }

        setStats({
          totalUsers: usersRes.count || 0,
          totalVideos: videosRes.count || 0,
          totalPictures: picturesRes.count || 0,
          totalViews: totalVideoViews + totalPicViews,
          totalGroups: groupsRes.count || 0,
          totalForumPosts: postsRes.count || 0,
          onlineNow: onlineCount || 0,
          totalWatchTime: 0,
          avgWatchTime: 0,
          completionRate: 0,
          totalLikes: totalVideoLikes + totalPicLikes,
          totalShares: 0,
          totalComments: 0,
          newUsersToday: 0,
          returningUsers: 0,
        })
      } catch (error) {
        console.error("Error loading stats:", error)
      }

      setLoading(false)
    }

    loadStats()
    const interval = setInterval(loadStats, 30000)
    return () => clearInterval(interval)
  }, [])

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M"
    if (num >= 1000) return (num / 1000).toFixed(1) + "K"
    return num.toLocaleString()
  }

  const formatTime = (minutes: number): string => {
    if (minutes >= 60) return (minutes / 60).toFixed(1) + "h"
    return minutes.toFixed(1) + "m"
  }

  const coreStats = [
    { icon: Users, label: "Members", value: stats.totalUsers, color: "text-red-500" },
    { icon: Video, label: "Videos", value: stats.totalVideos, color: "text-blue-500" },
    { icon: ImageIcon, label: "Pictures", value: stats.totalPictures, color: "text-green-500" },
    { icon: Eye, label: "Total Views", value: stats.totalViews, color: "text-purple-500" },
    { icon: FolderOpen, label: "Groups", value: stats.totalGroups, color: "text-yellow-500" },
    { icon: MessageSquare, label: "Forum Posts", value: stats.totalForumPosts, color: "text-pink-500" },
  ]

  const engagementStats = [
    { icon: Heart, label: "Total Likes", value: stats.totalLikes, color: "text-red-500" },
    { icon: Share2, label: "Total Shares", value: stats.totalShares, color: "text-blue-500" },
    { icon: MessageSquare, label: "Comments", value: stats.totalComments, color: "text-green-500" },
    { icon: Clock, label: "Avg Watch Time", value: `${stats.avgWatchTime}m`, color: "text-purple-500", isText: true },
    { icon: TrendingUp, label: "Completion Rate", value: `${stats.completionRate}%`, color: "text-yellow-500", isText: true },
    { icon: Play, label: "Watch Time", value: formatTime(stats.totalWatchTime), color: "text-pink-500", isText: true },
  ]

  const audienceStats = [
    { icon: UserCheck, label: "New Today", value: stats.newUsersToday, color: "text-green-500" },
    { icon: Users, label: "Returning", value: stats.returningUsers, color: "text-blue-500" },
  ]

  const getDeviceIcon = (device: string) => {
    if (device.toLowerCase().includes("mobile")) return Smartphone
    if (device.toLowerCase().includes("tablet")) return Tablet
    return Monitor
  }

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Site Overview</h3>
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <span className="text-sm text-green-500">{formatNumber(stats.onlineNow)} online</span>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-8 bg-zinc-800 rounded mb-2"></div>
                <div className="h-4 bg-zinc-800 rounded w-16"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {coreStats.map((item) => (
              <div key={item.label} className="text-center p-3 bg-zinc-800/50 rounded-lg hover:bg-zinc-800 transition-colors">
                <item.icon className={`w-6 h-6 mx-auto mb-2 ${item.color}`} />
                <div className="text-2xl font-bold text-white">{formatNumber(item.value)}</div>
                <div className="text-xs text-gray-400">{item.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detailed Stats Tabs */}
      <Tabs defaultValue="engagement" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 bg-zinc-900 border border-zinc-800">
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
          <TabsTrigger value="browsers">Browsers</TabsTrigger>
          <TabsTrigger value="devices">Devices & OS</TabsTrigger>
          <TabsTrigger value="locations">Locations</TabsTrigger>
          <TabsTrigger value="traffic">Traffic Sources</TabsTrigger>
        </TabsList>

        {/* Engagement Tab */}
        <TabsContent value="engagement" className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mt-4">
          <h4 className="text-md font-semibold text-white mb-4">Engagement Metrics</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {engagementStats.map((item) => (
              <div key={item.label} className="text-center p-3 bg-zinc-800/50 rounded-lg hover:bg-zinc-800 transition-colors">
                <item.icon className={`w-6 h-6 mx-auto mb-2 ${item.color}`} />
                <div className="text-2xl font-bold text-white">
                  {item.isText ? item.value : formatNumber(item.value as number)}
                </div>
                <div className="text-xs text-gray-400">{item.label}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-zinc-800/50 rounded-lg p-4">
              <h5 className="text-sm font-semibold text-white mb-3">Video Performance</h5>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Avg View Duration</span>
                  <span className="text-white">{videoPerformance.avgViewDuration}m</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Completion Rate</span>
                  <span className="text-white">{videoPerformance.completionRate}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Buffering Events</span>
                  <span className="text-white">{videoPerformance.bufferingEvents}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Playback Errors</span>
                  <span className="text-red-500">{videoPerformance.playbackErrors}</span>
                </div>
              </div>
            </div>

            <div className="bg-zinc-800/50 rounded-lg p-4">
              <h5 className="text-sm font-semibold text-white mb-3">User Activity</h5>
              <div className="space-y-2">
                {audienceStats.map((item) => (
                  <div key={item.label} className="flex justify-between text-sm">
                    <span className="text-gray-400 flex items-center gap-2">
                      <item.icon className={`w-4 h-4 ${item.color}`} />
                      {item.label}
                    </span>
                    <span className="text-white">{formatNumber(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Browsers Tab */}
        <TabsContent value="browsers" className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mt-4">
          <h4 className="text-md font-semibold text-white mb-4">Browser Distribution</h4>
          <div className="space-y-3">
            {browsers.map((browser) => (
              <div key={browser.browser} className="flex items-center gap-4">
                <div className="w-24 text-sm text-gray-400">{browser.browser}</div>
                <div className="flex-1 h-6 bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-red-600 rounded-full transition-all duration-500"
                    style={{ width: `${browser.percentage}%` }}
                  />
                </div>
                <div className="w-20 text-right">
                  <span className="text-white font-semibold">{browser.percentage}%</span>
                  <span className="text-gray-500 text-xs ml-1">({formatNumber(browser.count)})</span>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Devices & OS Tab */}
        <TabsContent value="devices" className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-md font-semibold text-white mb-4">Device Types</h4>
              <div className="space-y-3">
                {devices.map((device) => {
                  const DeviceIcon = getDeviceIcon(device.device)
                  return (
                    <div key={device.device} className="flex items-center gap-4">
                      <DeviceIcon className="w-5 h-5 text-gray-400" />
                      <div className="w-20 text-sm text-gray-400">{device.device}</div>
                      <div className="flex-1 h-6 bg-zinc-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-600 rounded-full transition-all duration-500"
                          style={{ width: `${device.percentage}%` }}
                        />
                      </div>
                      <div className="w-20 text-right">
                        <span className="text-white font-semibold">{device.percentage}%</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div>
              <h4 className="text-md font-semibold text-white mb-4">Operating Systems</h4>
              <div className="space-y-3">
                {operatingSystems.map((os) => (
                  <div key={os.os} className="flex items-center gap-4">
                    <div className="w-28 text-sm text-gray-400 truncate">{os.os}</div>
                    <div className="flex-1 h-6 bg-zinc-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-green-600 rounded-full transition-all duration-500"
                        style={{ width: `${os.percentage}%` }}
                      />
                    </div>
                    <div className="w-20 text-right">
                      <span className="text-white font-semibold">{os.percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Locations Tab */}
        <TabsContent value="locations" className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mt-4">
          <h4 className="text-md font-semibold text-white mb-4">Visitor Locations</h4>
          <div className="space-y-3">
            {locations.map((location) => (
              <div key={location.country} className="flex items-center gap-4">
                <Globe className="w-5 h-5 text-gray-400" />
                <div className="w-32 text-sm text-gray-400">{location.country}</div>
                <div className="flex-1 h-6 bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-purple-600 rounded-full transition-all duration-500"
                    style={{ width: `${location.percentage}%` }}
                  />
                </div>
                <div className="w-24 text-right">
                  <span className="text-white font-semibold">{location.percentage}%</span>
                  <span className="text-gray-500 text-xs ml-1">({formatNumber(location.count)})</span>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Traffic Sources Tab */}
        <TabsContent value="traffic" className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mt-4">
          <h4 className="text-md font-semibold text-white mb-4">Traffic Sources</h4>
          <div className="space-y-3">
            {trafficSources.map((source) => (
              <div key={source.source} className="flex items-center gap-4">
                <div className="w-32 text-sm text-gray-400">{source.source}</div>
                <div className="flex-1 h-6 bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-yellow-600 rounded-full transition-all duration-500"
                    style={{ width: `${source.percentage}%` }}
                  />
                </div>
                <div className="w-24 text-right">
                  <span className="text-white font-semibold">{source.percentage}%</span>
                  <span className="text-gray-500 text-xs ml-1">({formatNumber(source.count)})</span>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
