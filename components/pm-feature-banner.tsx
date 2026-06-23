"use client"

import { useState } from "react"
import { Mail, MessageSquare, Users, Shield, X, Bell, Lock, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

type BannerVariant = "inbox" | "profile" | "sidebar" | "footer"

interface PMFeatureBannerProps {
  variant: BannerVariant
  onDismiss?: () => void
  dismissible?: boolean
}

export function PMFeatureBanner({ variant, onDismiss, dismissible = true }: PMFeatureBannerProps) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  const handleDismiss = () => {
    setDismissed(true)
    onDismiss?.()
  }

  // Variant 1: Inbox banner - Full width, prominent
  if (variant === "inbox") {
    return (
      <div className="relative bg-gradient-to-r from-red-600/20 via-red-600/10 to-zinc-900 border border-red-600/30 rounded-lg p-6 mb-6">
        {dismissible && (
          <button
            type="button"
            onClick={handleDismiss}
            className="absolute top-3 right-3 text-gray-400 hover:text-white"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="flex-shrink-0 p-4 bg-red-600/20 rounded-full">
            <Mail className="h-10 w-10 text-red-500" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-xl font-bold mb-2">Private Messaging</h3>
            <p className="text-muted-foreground mb-4">
              Connect directly with other members. Send messages, share media, and build connections in a secure environment.
            </p>
            <div className="flex flex-wrap gap-4 justify-center md:justify-start text-sm text-gray-400">
              <span className="flex items-center gap-1">
                <Shield className="h-4 w-4 text-green-500" />
                End-to-end secure
              </span>
              <span className="flex items-center gap-1">
                <Zap className="h-4 w-4 text-yellow-500" />
                Real-time delivery
              </span>
              <span className="flex items-center gap-1">
                <Lock className="h-4 w-4 text-blue-500" />
                Private & encrypted
              </span>
            </div>
          </div>
          <div className="flex-shrink-0">
            <Button asChild className="bg-red-600 hover:bg-red-700">
              <Link href="/messages">
                <MessageSquare className="h-4 w-4 mr-2" />
                Open Messages
              </Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Variant 2: Profile banner - Compact, action-focused
  if (variant === "profile") {
    return (
      <div className="relative bg-zinc-900 border border-zinc-800 rounded-lg p-4 mb-4">
        {dismissible && (
          <button
            type="button"
            onClick={handleDismiss}
            className="absolute top-2 right-2 text-gray-500 hover:text-white"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <div className="flex items-center gap-4">
          <div className="p-2 bg-red-600/10 rounded-lg">
            <MessageSquare className="h-6 w-6 text-red-500" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm">Want to connect?</p>
            <p className="text-xs text-muted-foreground">Send a private message to start a conversation</p>
          </div>
          <Button size="sm" className="bg-red-600 hover:bg-red-700">
            <Mail className="h-4 w-4 mr-1" />
            Message
          </Button>
        </div>
      </div>
    )
  }

  // Variant 3: Sidebar banner - Fixed 300x250 (standard ad size)
  if (variant === "sidebar") {
    return (
      <div className="relative bg-zinc-900 border border-zinc-800 rounded-lg p-4 w-[300px] h-[250px] flex flex-col">
        {dismissible && (
          <button
            type="button"
            onClick={handleDismiss}
            className="absolute top-2 right-2 text-gray-500 hover:text-white"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <div className="flex items-center gap-2 mb-3">
          <Mail className="h-5 w-5 text-red-500" />
          <h4 className="font-semibold">Private Messages</h4>
        </div>
        <ul className="space-y-2 text-sm text-muted-foreground mb-4 flex-1">
          <li className="flex items-center gap-2">
            <Shield className="h-3 w-3 text-green-500" />
            Secure conversations
          </li>
          <li className="flex items-center gap-2">
            <Users className="h-3 w-3 text-blue-500" />
            Connect with members
          </li>
          <li className="flex items-center gap-2">
            <Bell className="h-3 w-3 text-yellow-500" />
            Instant notifications
          </li>
          <li className="flex items-center gap-2">
            <Lock className="h-3 w-3 text-purple-500" />
            Private media sharing
          </li>
        </ul>
        <Button asChild size="sm" className="w-full bg-red-600 hover:bg-red-700 mt-auto">
          <Link href="/messages">
            Open Inbox
          </Link>
        </Button>
      </div>
    )
  }

  // Variant 4: Footer banner - Minimal, inline
  if (variant === "footer") {
    return (
      <div className="bg-zinc-900/50 border-t border-zinc-800 py-3 px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Mail className="h-5 w-5 text-red-500" />
          <span className="text-sm text-muted-foreground">
            Have questions? <span className="text-white">Message this member directly</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-400 hover:bg-red-600/10">
            <MessageSquare className="h-4 w-4 mr-1" />
            Send PM
          </Button>
          {dismissible && (
            <button
              type="button"
              onClick={handleDismiss}
              className="text-gray-500 hover:text-white p-1"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    )
  }

  return null
}
