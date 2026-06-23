interface RateLimitEntry {
  count: number
  resetAt: number
}

interface RateLimitConfig {
  maxRequests: number
  windowMs: number
}

const stores = new Map<string, Map<string, RateLimitEntry>>()

// Cleanup old entries every 5 minutes
const CLEANUP_INTERVAL = 5 * 60 * 1000

function getStore(name: string): Map<string, RateLimitEntry> {
  if (!stores.has(name)) {
    stores.set(name, new Map())
  }
  return stores.get(name)!
}

function cleanup(store: Map<string, RateLimitEntry>) {
  const now = Date.now()
  for (const [key, entry] of store.entries()) {
    if (now > entry.resetAt) {
      store.delete(key)
    }
  }
}

// Periodic cleanup
if (typeof globalThis !== "undefined") {
  const cleanupKey = "__rate_limiter_cleanup__"
  if (!(globalThis as any)[cleanupKey]) {
    ;(globalThis as any)[cleanupKey] = true
    setInterval(() => {
      for (const store of stores.values()) {
        cleanup(store)
      }
    }, CLEANUP_INTERVAL)
  }
}

export function rateLimit(
  identifier: string,
  storeName: string,
  config: RateLimitConfig
): { success: boolean; remaining: number; resetAt: number } {
  const store = getStore(storeName)
  const now = Date.now()
  const entry = store.get(identifier)

  if (!entry || now > entry.resetAt) {
    store.set(identifier, { count: 1, resetAt: now + config.windowMs })
    return { success: true, remaining: config.maxRequests - 1, resetAt: now + config.windowMs }
  }

  if (entry.count >= config.maxRequests) {
    return { success: false, remaining: 0, resetAt: entry.resetAt }
  }

  entry.count++
  return { success: true, remaining: config.maxRequests - entry.count, resetAt: entry.resetAt }
}

// Pre-configured rate limiters
export const RATE_LIMITS = {
  login: { maxRequests: 5, windowMs: 60 * 1000 },         // 5 attempts per minute
  register: { maxRequests: 3, windowMs: 60 * 60 * 1000 }, // 3 registrations per hour
  upload: { maxRequests: 10, windowMs: 60 * 60 * 1000 },  // 10 uploads per hour
  api: { maxRequests: 60, windowMs: 60 * 1000 },           // 60 requests per minute
  passwordReset: { maxRequests: 3, windowMs: 60 * 60 * 1000 }, // 3 reset requests per hour
} as const
