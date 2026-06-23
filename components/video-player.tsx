"use client"

import type React from "react"

import { useEffect, useRef, useState, useCallback } from "react"

interface VideoPlayerProps {
  video: {
    id: string
    title: string
    video_url: string
    thumbnail_url: string
  }
}

export function VideoPlayer({ video }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [percentage, setPercentage] = useState(0)

  // Prevent right-click context menu
  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    return false
  }, [])

  // Prevent keyboard shortcuts for saving
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent Ctrl+S, Ctrl+Shift+S, Cmd+S
      if ((e.ctrlKey || e.metaKey) && (e.key === "s" || e.key === "S")) {
        e.preventDefault()
        return false
      }
      // Prevent Ctrl+U (view source)
      if ((e.ctrlKey || e.metaKey) && (e.key === "u" || e.key === "U")) {
        e.preventDefault()
        return false
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load()
    }
  }, [video.video_url])

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime
      const total = videoRef.current.duration
      setCurrentTime(current)
      setDuration(total)
      setPercentage(total > 0 ? (current / total) * 100 : 0)
    }
  }

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration)
    }
  }

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (videoRef.current) {
      const rect = e.currentTarget.getBoundingClientRect()
      const clickX = e.clientX - rect.left
      const newTime = (clickX / rect.width) * duration
      videoRef.current.currentTime = newTime
    }
  }

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || !isFinite(seconds)) return "0:00"
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const timeRemaining = duration - currentTime

  return (
    <div className="w-full space-y-3">
      <div 
        ref={containerRef}
        className="aspect-video w-full overflow-hidden rounded-lg bg-black relative select-none"
        onContextMenu={handleContextMenu}
        onDragStart={(e) => e.preventDefault()}
      >
        {/* Video element with download protection */}
        <video
          ref={videoRef}
          controls
          controlsList="nodownload noremoteplayback"
          disablePictureInPicture
          className="h-full w-full pointer-events-auto"
          poster={video.thumbnail_url}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onContextMenu={handleContextMenu}
          style={{ 
            WebkitTouchCallout: "none",
            WebkitUserSelect: "none",
            userSelect: "none",
          }}
        >
          <source src={video.video_url} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        
        {/* Invisible overlay to prevent easy downloading (allows click-through for controls) */}
        <div 
          className="absolute inset-0 pointer-events-none"
          onContextMenu={handleContextMenu}
          style={{ zIndex: 1 }}
        />
      </div>

      <div className="space-y-2 rounded-lg bg-zinc-900 p-4">
        <div className="flex items-center justify-between text-sm">
          <div className="text-zinc-400">
            Current: <span className="text-white font-medium">{formatTime(currentTime)}</span>
          </div>
          <div className="text-zinc-400">
            Remaining: <span className="text-red-500 font-medium">{formatTime(timeRemaining)}</span>
          </div>
          <div className="text-zinc-400">
            Progress: <span className="text-red-500 font-medium">{percentage.toFixed(1)}%</span>
          </div>
        </div>

        <div
          className="h-2 w-full cursor-pointer overflow-hidden rounded-full bg-zinc-800"
          onClick={handleProgressClick}
        >
          <div className="h-full bg-red-600 transition-all duration-100" style={{ width: `${percentage}%` }} />
        </div>

        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  )
}
