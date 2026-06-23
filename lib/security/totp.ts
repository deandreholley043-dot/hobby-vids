"use server"

import { createHmac, randomBytes } from "crypto"

const TOTP_PERIOD = 30 // seconds
const TOTP_DIGITS = 6
const TOTP_ALGORITHM = "sha1"

// Generate a random base32 secret
export function generateTOTPSecret(): string {
  const buffer = randomBytes(20)
  return base32Encode(buffer)
}

// Generate TOTP URI for QR code
export function generateTOTPUri(secret: string, email: string, issuer = "HobbyVids"): string {
  const encodedIssuer = encodeURIComponent(issuer)
  const encodedEmail = encodeURIComponent(email)
  return `otpauth://totp/${encodedIssuer}:${encodedEmail}?secret=${secret}&issuer=${encodedIssuer}&algorithm=SHA1&digits=${TOTP_DIGITS}&period=${TOTP_PERIOD}`
}

// Verify a TOTP code
export function verifyTOTP(secret: string, code: string, window = 1): boolean {
  const now = Math.floor(Date.now() / 1000)

  for (let i = -window; i <= window; i++) {
    const counter = Math.floor((now + i * TOTP_PERIOD) / TOTP_PERIOD)
    const expectedCode = generateTOTPCode(secret, counter)
    if (expectedCode === code) {
      return true
    }
  }

  return false
}

// Generate TOTP code for a given counter
function generateTOTPCode(secret: string, counter: number): string {
  const buffer = Buffer.alloc(8)
  for (let i = 7; i >= 0; i--) {
    buffer[i] = counter & 0xff
    counter = Math.floor(counter / 256)
  }

  const decodedSecret = base32Decode(secret)
  const hmac = createHmac(TOTP_ALGORITHM, decodedSecret)
  hmac.update(buffer)
  const hash = hmac.digest()

  const offset = hash[hash.length - 1] & 0xf
  const binary =
    ((hash[offset] & 0x7f) << 24) |
    ((hash[offset + 1] & 0xff) << 16) |
    ((hash[offset + 2] & 0xff) << 8) |
    (hash[offset + 3] & 0xff)

  const otp = binary % 10 ** TOTP_DIGITS
  return otp.toString().padStart(TOTP_DIGITS, "0")
}

// Base32 encoding/decoding
const BASE32_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"

function base32Encode(buffer: Buffer): string {
  let result = ""
  let bits = 0
  let value = 0

  for (const byte of buffer) {
    value = (value << 8) | byte
    bits += 8

    while (bits >= 5) {
      result += BASE32_CHARS[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
  }

  if (bits > 0) {
    result += BASE32_CHARS[(value << (5 - bits)) & 31]
  }

  return result
}

function base32Decode(encoded: string): Buffer {
  const cleaned = encoded.toUpperCase().replace(/[^A-Z2-7]/g, "")
  const bytes: number[] = []
  let bits = 0
  let value = 0

  for (const char of cleaned) {
    const index = BASE32_CHARS.indexOf(char)
    if (index === -1) continue

    value = (value << 5) | index
    bits += 5

    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255)
      bits -= 8
    }
  }

  return Buffer.from(bytes)
}
