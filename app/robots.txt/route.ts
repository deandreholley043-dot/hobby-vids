import { NextResponse } from "next/server"

export async function GET() {
  const robotsTxt = `User-agent: *
Allow: /
Allow: /videos
Allow: /galleries
Allow: /groups
Allow: /video/*
Allow: /picture/*

Disallow: /admin
Disallow: /auth
Disallow: /chat
Disallow: /upload

Sitemap: https://hobbyvids.com/sitemap.xml`

  return new NextResponse(robotsTxt, {
    headers: {
      "Content-Type": "text/plain",
    },
  })
}
