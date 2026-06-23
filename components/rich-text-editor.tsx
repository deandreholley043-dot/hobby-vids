"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Bold, Italic, ImageIcon } from "lucide-react"

interface RichTextEditorProps {
  value: string
  onChange: (content: string, formatted: any, images: string[]) => void
}

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const [currentColor, setCurrentColor] = useState("#ffffff")
  const [images, setImages] = useState<string[]>([])
  const editorRef = useRef<HTMLDivElement>(null)

  const applyFormat = (command: string, value?: string) => {
    document.execCommand(command, false, value)
    updateContent()
  }

  const updateContent = () => {
    if (editorRef.current) {
      const htmlContent = editorRef.current.innerHTML
      const textContent = editorRef.current.textContent || ""

      // Extract formatting info
      const formatted = {
        html: htmlContent,
        hasBold: htmlContent.includes("<b>") || htmlContent.includes("<strong>"),
        hasItalic: htmlContent.includes("<i>") || htmlContent.includes("<em>"),
        hasColor: htmlContent.includes("color:"),
      }

      onChange(textContent, formatted, images)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      const imgUrl = reader.result as string
      setImages([...images, imgUrl])

      // Insert image into editor
      if (editorRef.current) {
        const img = document.createElement("img")
        img.src = imgUrl
        img.style.maxWidth = "100%"
        img.style.marginTop = "8px"
        img.style.marginBottom = "8px"
        editorRef.current.appendChild(img)
        updateContent()
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="bg-muted p-2 flex items-center gap-2 border-b border-border">
        <Button type="button" size="icon" variant="ghost" onClick={() => applyFormat("bold")} title="Bold">
          <Bold className="h-4 w-4" />
        </Button>
        <Button type="button" size="icon" variant="ghost" onClick={() => applyFormat("italic")} title="Italic">
          <Italic className="h-4 w-4" />
        </Button>

        <div className="h-6 w-px bg-border mx-1" />

        <input
          type="color"
          value={currentColor}
          onChange={(e) => {
            setCurrentColor(e.target.value)
            applyFormat("foreColor", e.target.value)
          }}
          className="h-8 w-12 cursor-pointer rounded border border-border"
          title="Text Color"
        />

        <div className="h-6 w-px bg-border mx-1" />

        <label htmlFor="forum-image-upload">
          <Button type="button" size="icon" variant="ghost" asChild title="Upload Image">
            <span>
              <ImageIcon className="h-4 w-4" />
            </span>
          </Button>
          <input
            id="forum-image-upload"
            type="file"
            className="hidden"
            accept="image/jpeg,image/jpg,image/png"
            onChange={handleImageUpload}
          />
        </label>
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable
        onInput={updateContent}
        className="p-4 min-h-[200px] max-h-[400px] overflow-y-auto focus:outline-none"
        style={{ whiteSpace: "pre-wrap" }}
      />
    </div>
  )
}
