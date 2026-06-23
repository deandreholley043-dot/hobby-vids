"use client"

import { useEffect, useCallback, type CSSProperties } from "react"

interface ProtectedVideoProps {
  src: string
  poster?: string
  className?: string
  controls?: boolean
  autoPlay?: boolean
  muted?: boolean
  loop?: boolean
  onTimeUpdate?: () => void
  onLoadedMetadata?: () => void
  videoRef?: React.RefObject<HTMLVideoElement>
}

/**
 * Protected video component that prevents downloading, copying, and saving.
 * Features:
 * - Disables right-click context menu
 * - Removes download button from controls
 * - Disables picture-in-picture
 * - Prevents keyboard save shortcuts (Ctrl+S)
 * - Disables dragging
 * - Blocks remote playback
 */
export function ProtectedVideo({
  src,
  poster,
  className = "",
  controls = true,
  autoPlay = false,
  muted = false,
  loop = false,
  onTimeUpdate,
  onLoadedMetadata,
  videoRef,
}: ProtectedVideoProps) {
  // Prevent context menu
  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    return false
  }, [])

  // Prevent drag
  const handleDragStart = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    return false
  }, [])

  // Block keyboard shortcuts for saving
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === "s" || e.key === "S")) {
        e.preventDefault()
        return false
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === "u" || e.key === "U")) {
        e.preventDefault()
        return false
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  const protectedStyles: CSSProperties = {
    WebkitTouchCallout: "none",
    WebkitUserSelect: "none",
    userSelect: "none",
  }

  return (
    <div 
      className="relative select-none"
      onContextMenu={handleContextMenu}
      onDragStart={handleDragStart}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        controls={controls}
        controlsList="nodownload noremoteplayback"
        disablePictureInPicture
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        className={`${className} select-none`}
        onContextMenu={handleContextMenu}
        onDragStart={handleDragStart}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        style={protectedStyles}
        playsInline
      >
        <source src={src} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      
      {/* Transparent overlay to add extra protection layer */}
      <div 
        className="absolute inset-0 pointer-events-none"
        onContextMenu={handleContextMenu}
        aria-hidden="true"
      />
    </div>
  )
}
