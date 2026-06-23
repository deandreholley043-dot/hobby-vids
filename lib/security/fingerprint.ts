/**
 * Device fingerprinting utility
 * Generates a unique device hash from browser characteristics
 * Used for anomaly detection and security tracking
 */

interface DeviceInfo {
  fingerprint: string
  browser: string
  browserVersion: string
  os: string
  osVersion: string
  deviceType: string
  screenResolution: string
  timezone: string
  language: string
  platform: string
  colorDepth: number
  touchSupport: boolean
  hardwareConcurrency: number
}

/**
 * Simple hash function for fingerprinting (non-cryptographic)
 */
async function hashString(str: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(str)
  const hashBuffer = await crypto.subtle.digest("SHA-256", data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")
}

/**
 * Extract browser info from user agent
 */
function parseBrowser(ua: string): { browser: string; version: string } {
  const browsers = [
    { name: "Firefox", regex: /Firefox\/(\d+(?:\.\d+)?)/ },
    { name: "Edge", regex: /Edg\/(\d+(?:\.\d+)?)/ },
    { name: "Chrome", regex: /Chrome\/(\d+(?:\.\d+)?)/ },
    { name: "Safari", regex: /Version\/(\d+(?:\.\d+)?).*Safari/ },
    { name: "Opera", regex: /OPR\/(\d+(?:\.\d+)?)/ },
  ]

  for (const b of browsers) {
    const match = ua.match(b.regex)
    if (match) return { browser: b.name, version: match[1] }
  }
  return { browser: "Unknown", version: "0" }
}

/**
 * Extract OS info from user agent
 */
function parseOS(ua: string): { os: string; version: string } {
  const systems = [
    { name: "Windows", regex: /Windows NT (\d+(?:\.\d+)?)/ },
    { name: "macOS", regex: /Mac OS X (\d+[._]\d+(?:[._]\d+)?)/ },
    { name: "iOS", regex: /iPhone OS (\d+[._]\d+)/ },
    { name: "Android", regex: /Android (\d+(?:\.\d+)?)/ },
    { name: "Linux", regex: /Linux/ },
    { name: "Chrome OS", regex: /CrOS/ },
  ]

  for (const s of systems) {
    const match = ua.match(s.regex)
    if (match) return { os: s.name, version: (match[1] || "").replace(/_/g, ".") }
  }
  return { os: "Unknown", version: "0" }
}

/**
 * Detect device type
 */
function detectDeviceType(): string {
  if (typeof window === "undefined") return "unknown"

  const ua = navigator.userAgent
  if (/Mobi|Android.*Mobile|iPhone|iPod/.test(ua)) return "mobile"
  if (/iPad|Android(?!.*Mobile)|Tablet/.test(ua)) return "tablet"
  return "desktop"
}

/**
 * Generate a canvas fingerprint component
 */
function getCanvasFingerprint(): string {
  try {
    const canvas = document.createElement("canvas")
    canvas.width = 200
    canvas.height = 50
    const ctx = canvas.getContext("2d")
    if (!ctx) return "no-canvas"

    ctx.textBaseline = "top"
    ctx.font = "14px 'Arial'"
    ctx.textBaseline = "alphabetic"
    ctx.fillStyle = "#f60"
    ctx.fillRect(125, 1, 62, 20)
    ctx.fillStyle = "#069"
    ctx.fillText("HobbyVids fp", 2, 15)
    ctx.fillStyle = "rgba(102, 204, 0, 0.7)"
    ctx.fillText("HobbyVids fp", 4, 17)

    return canvas.toDataURL()
  } catch {
    return "canvas-error"
  }
}

/**
 * Generate a comprehensive device fingerprint
 */
export async function generateDeviceFingerprint(): Promise<DeviceInfo> {
  if (typeof window === "undefined") {
    return {
      fingerprint: "server-side",
      browser: "Unknown",
      browserVersion: "0",
      os: "Unknown",
      osVersion: "0",
      deviceType: "unknown",
      screenResolution: "0x0",
      timezone: "Unknown",
      language: "Unknown",
      platform: "Unknown",
      colorDepth: 0,
      touchSupport: false,
      hardwareConcurrency: 0,
    }
  }

  const ua = navigator.userAgent
  const { browser, version: browserVersion } = parseBrowser(ua)
  const { os, version: osVersion } = parseOS(ua)
  const deviceType = detectDeviceType()
  const screenResolution = `${screen.width}x${screen.height}`
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const language = navigator.language
  const platform = navigator.platform || "Unknown"
  const colorDepth = screen.colorDepth
  const touchSupport = "ontouchstart" in window || navigator.maxTouchPoints > 0
  const hardwareConcurrency = navigator.hardwareConcurrency || 0

  // Build fingerprint string from all signals
  const canvasFingerprint = getCanvasFingerprint()
  const fingerprintData = [
    ua,
    screenResolution,
    timezone,
    language,
    platform,
    colorDepth,
    touchSupport,
    hardwareConcurrency,
    canvasFingerprint,
    new Date().getTimezoneOffset(),
  ].join("|")

  const fingerprint = await hashString(fingerprintData)

  return {
    fingerprint,
    browser,
    browserVersion,
    os,
    osVersion,
    deviceType,
    screenResolution,
    timezone,
    language,
    platform,
    colorDepth,
    touchSupport,
    hardwareConcurrency,
  }
}
