/**
 * Anti-bot detection utilities
 * - Honeypot fields: hidden fields that bots auto-fill but humans don't
 * - Time-based detection: forms submitted too fast are likely bots
 * - Minimum time thresholds for different form types
 */

export const FORM_MIN_TIMES: Record<string, number> = {
  login: 2000,     // 2 seconds minimum for login
  register: 5000,  // 5 seconds minimum for registration
  upload: 3000,    // 3 seconds minimum for upload
  message: 1000,   // 1 second minimum for messages
}

/**
 * Checks if a honeypot field was filled (bot detected)
 * Returns true if the request appears to be from a bot
 */
export function isHoneypotTriggered(value: string | undefined | null): boolean {
  return !!value && value.length > 0
}

/**
 * Checks if the form was submitted too quickly (bot detected)
 * Returns true if the request appears to be from a bot
 */
export function isSubmittedTooFast(formLoadTime: number, formType: keyof typeof FORM_MIN_TIMES): boolean {
  const elapsed = Date.now() - formLoadTime
  const minTime = FORM_MIN_TIMES[formType] || 2000
  return elapsed < minTime
}

/**
 * Generate a unique form token with timestamp for time-based detection
 */
export function generateFormToken(): string {
  return btoa(JSON.stringify({ t: Date.now(), r: Math.random().toString(36).substring(2) }))
}

/**
 * Decode and validate a form token
 * Returns the timestamp or null if invalid
 */
export function decodeFormToken(token: string): number | null {
  try {
    const decoded = JSON.parse(atob(token))
    return decoded.t || null
  } catch {
    return null
  }
}
