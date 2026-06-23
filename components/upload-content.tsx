"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { MapPin, Plus } from "lucide-react"

export function UploadContent() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [userIP, setUserIP] = useState<string>("")
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [files, setFiles] = useState<File[]>([])
  const [dragActive, setDragActive] = useState(false)
  const [groups, setGroups] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [processingStatus, setProcessingStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    groupId: "",
    isPublic: true,
  })

  const [warnings, setWarnings] = useState<string[]>([])

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        router.push("/auth/login")
        return
      }
      setUser(data.user)

      // Load user's groups
      const { data: userGroups } = await supabase
        .from("group_members")
        .select("group_id, groups(id, name)")
        .eq("user_id", data.user.id)

      if (userGroups) {
        setGroups(userGroups.map((g: any) => g.groups).filter(Boolean))
      }
    })

    // Fetch user's IP address
    fetch("/api/get-ip")
      .then((res) => res.json())
      .then((data) => setUserIP(data.ip))
      .catch(() => setUserIP("Unknown"))
  }, [router])

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const newFiles = Array.from(e.dataTransfer.files)
      setError(null)
      setWarnings([])
      validateFiles(newFiles)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const newFiles = Array.from(e.target.files)
      setError(null)
      setWarnings([])
      validateFiles(newFiles)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!files.length || !user) return

    setError(null)
    setLoading(true)

    try {
      const supabase = getSupabaseBrowserClient()

      for (const file of files) {
        let duration: number | null = null
        if (file.type.startsWith("video/")) {
          duration = await getVideoDuration(file)

          if (duration > 1800) {
            throw new Error(`Video "${file.name}" exceeds 30-minute limit`)
          }
        }

        const fileExt = file.name.split(".").pop()
        const fileName = `${user.id}/${Date.now()}.${fileExt}`
        const storageBucket = "media"

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from(storageBucket)
          .upload(fileName, file)

        if (uploadError) throw uploadError

        const {
          data: { publicUrl },
        } = supabase.storage.from(storageBucket).getPublicUrl(fileName)

        if (file.type.startsWith("video/")) {
          const { error: dbError } = await supabase.from("videos").insert({
            user_id: user.id,
            group_id: formData.groupId || null,
            title: formData.title,
            description: formData.description,
            url: publicUrl,
            duration: duration ? Math.round(duration) : null,
            is_public: formData.isPublic,
          })

          if (dbError) throw dbError
        } else {
          // Insert picture record and get the ID back
          const fileExt2 = file.name.split(".").pop()?.toLowerCase() || "jpg"
          const { data: pictureData, error: dbError } = await supabase
            .from("pictures")
            .insert({
              user_id: user.id,
              group_id: formData.groupId || null,
              title: formData.title,
              description: formData.description,
              url: publicUrl,
              is_public: formData.isPublic,
              original_format: fileExt2,
            })
            .select("id")
            .single()

          if (dbError) throw dbError

          // Trigger server-side image processing (generate variants + thumbnails)
          if (pictureData?.id) {
            setProcessingStatus(`Processing "${file.name}" - generating optimized variants...`)
            try {
              await fetch("/api/images/process", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  imageUrl: publicUrl,
                  pictureId: pictureData.id,
                  userId: user.id,
                  originalFormat: fileExt2,
                }),
              })
            } catch (processErr) {
              // Non-critical - original image is still saved
              console.error("Image processing failed:", processErr)
            }
            setProcessingStatus(null)
          }
        }
      }

      router.push("/pictures")
    } catch (err: any) {
      setError(err.message || "Failed to upload file")
    } finally {
      setLoading(false)
    }
  }

  const IMAGE_LIMITS = {
    MAX_FILE_SIZE: 50 * 1024 * 1024,       // 50 MB hard limit
    WARN_FILE_SIZE: 12 * 1024 * 1024,       // 12 MB warning threshold
    RECOMMENDED_FILE_SIZE: 20 * 1024 * 1024, // 20 MB recommended max
    MAX_RESOLUTION: 6000,                    // 6000x6000 max
    RECOMMENDED_RESOLUTION: 4096,            // 4096x4096 recommended
  }

  const VIDEO_LIMITS = {
    MAX_DURATION: 1800,                      // 30 minutes
    MAX_FILE_SIZE: 500 * 1024 * 1024,        // 500 MB hard limit
  }

  const getImageDimensions = (file: File): Promise<{ width: number; height: number }> => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = "anonymous"
      img.onload = () => {
        URL.revokeObjectURL(img.src)
        resolve({ width: img.naturalWidth, height: img.naturalHeight })
      }
      img.onerror = () => {
        URL.revokeObjectURL(img.src)
        reject(new Error("Failed to load image"))
      }
      img.src = URL.createObjectURL(file)
    })
  }

  const validateFiles = async (newFiles: File[]) => {
    const validFiles: File[] = []
    const newWarnings: string[] = []

    for (const file of newFiles) {
      if (file.type.startsWith("image/")) {
        // Image file size check
        if (file.size > IMAGE_LIMITS.MAX_FILE_SIZE) {
          setError(`Image "${file.name}" exceeds the 50 MB maximum file size (${(file.size / (1024 * 1024)).toFixed(1)} MB).`)
          continue
        }

        if (file.size > IMAGE_LIMITS.RECOMMENDED_FILE_SIZE) {
          newWarnings.push(`"${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)} MB. Recommended max is 20 MB for best performance.`)
        } else if (file.size > IMAGE_LIMITS.WARN_FILE_SIZE) {
          newWarnings.push(`"${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)} MB. For ideal performance, keep images under 12 MB.`)
        }

        // Image resolution check
        try {
          const { width, height } = await getImageDimensions(file)

          if (width > IMAGE_LIMITS.MAX_RESOLUTION || height > IMAGE_LIMITS.MAX_RESOLUTION) {
            setError(`Image "${file.name}" exceeds the maximum resolution of ${IMAGE_LIMITS.MAX_RESOLUTION}x${IMAGE_LIMITS.MAX_RESOLUTION} px (yours: ${width}x${height} px).`)
            continue
          }

          if (width > IMAGE_LIMITS.RECOMMENDED_RESOLUTION || height > IMAGE_LIMITS.RECOMMENDED_RESOLUTION) {
            newWarnings.push(`"${file.name}" resolution is ${width}x${height} px. Recommended max is ${IMAGE_LIMITS.RECOMMENDED_RESOLUTION}x${IMAGE_LIMITS.RECOMMENDED_RESOLUTION} px.`)
          }
        } catch {
          setError(`Failed to read image "${file.name}". Please try a different file.`)
          continue
        }

        validFiles.push(file)
      } else if (file.type.startsWith("video/")) {
        // Video file size check
        if (file.size > VIDEO_LIMITS.MAX_FILE_SIZE) {
          setError(`Video "${file.name}" exceeds the 500 MB maximum file size (${(file.size / (1024 * 1024)).toFixed(1)} MB).`)
          continue
        }

        // Video duration check
        try {
          const duration = await getVideoDuration(file)

          if (duration > VIDEO_LIMITS.MAX_DURATION) {
            setError(
              `Video "${file.name}" exceeds 30-minute limit (${Math.round(duration / 60)} minutes). Please upload shorter videos.`,
            )
            continue
          }
        } catch {
          setError("Failed to validate video duration. Please try again.")
          continue
        }

        validFiles.push(file)
      }
    }

    if (newWarnings.length > 0) {
      setWarnings(newWarnings)
    }

    if (validFiles.length > 0) {
      setFiles([...files, ...validFiles])
      setStep(2)
    }
  }

  const getVideoDuration = (file: File): Promise<number> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video")
      video.preload = "metadata"

      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src)
        resolve(video.duration)
      }

      video.onerror = () => {
        reject(new Error("Failed to load video metadata"))
      }

      video.src = URL.createObjectURL(file)
    })
  }

  return (
    <main className="min-h-[calc(100vh-120px)] bg-background">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <h1 className="text-2xl md:text-4xl font-bold text-center mb-8 md:mb-12">Upload Media</h1>

        {error && (
          <div className="max-w-4xl mx-auto mb-6">
            <div className="bg-red-600/10 border border-red-600 text-red-600 rounded p-4 text-sm md:text-base">
              {error}
            </div>
          </div>
        )}

        {warnings.length > 0 && (
          <div className="max-w-4xl mx-auto mb-6">
            <div className="bg-yellow-600/10 border border-yellow-600 text-yellow-600 rounded p-4 text-sm md:text-base space-y-1">
              {warnings.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-center gap-4 md:gap-8 mb-8 md:mb-12 overflow-x-auto pb-2">
          <div className="flex flex-col items-center gap-2 min-w-[80px]">
            <div
              className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center border-2 ${
                step >= 1 ? "border-red-600 bg-red-600/10" : "border-gray-600"
              }`}
            >
              <MapPin className="h-5 w-5 md:h-6 md:w-6 text-red-600" />
            </div>
            <span
              className={`text-xs md:text-sm font-medium text-center ${step >= 1 ? "text-foreground" : "text-muted-foreground"}`}
            >
              Select Your Files
            </span>
          </div>

          <div className="w-12 md:w-24 h-px bg-border" />

          <div className="flex flex-col items-center gap-2 min-w-[80px]">
            <div
              className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center border-2 ${
                step >= 2 ? "border-red-600 bg-red-600/10" : "border-gray-600"
              }`}
            >
              <span className="text-red-600 font-bold text-sm md:text-base">2</span>
            </div>
            <span
              className={`text-xs md:text-sm font-medium text-center ${step >= 2 ? "text-foreground" : "text-muted-foreground"}`}
            >
              Edit Your Files
            </span>
          </div>

          <div className="w-12 md:w-24 h-px bg-border" />

          <div className="flex flex-col items-center gap-2 min-w-[80px]">
            <div
              className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center border-2 ${
                step >= 3 ? "border-red-600 bg-red-600/10" : "border-gray-600"
              }`}
            >
              <span className="text-red-600 font-bold text-sm md:text-base">3</span>
            </div>
            <span
              className={`text-xs md:text-sm font-medium text-center ${step >= 3 ? "text-foreground" : "text-muted-foreground"}`}
            >
              Finish Uploading
            </span>
          </div>
        </div>

        <div className="max-w-6xl mx-auto">
          {step === 1 && (
            <>
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`border-4 border-dashed rounded-lg transition-colors ${
                  dragActive ? "border-red-600 bg-red-600/5" : "border-gray-700"
                } h-[300px] md:h-[400px] flex flex-col items-center justify-center px-4`}
              >
                <Plus className="h-16 w-16 md:h-24 md:w-24 text-gray-500 mb-3 md:mb-4" />
                <p className="text-lg md:text-xl text-gray-400 mb-3 md:mb-4 text-center">Select or Drop File(s)</p>
                <input
                  type="file"
                  id="fileUpload"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/jpeg,image/jpg,image/png,image/webp,video/mp4,video/quicktime,video/x-ms-wmv,video/x-matroska"
                />
                <label htmlFor="fileUpload">
                  <Button asChild variant="ghost" className="cursor-pointer" size="sm">
                    <span>Browse Files</span>
                  </Button>
                </label>
              </div>

              <div className="mt-6 text-center space-y-4 px-4">
                <div className="flex items-center justify-center gap-4 text-xs md:text-sm text-gray-400">
                  <a href="#" className="hover:text-red-600">
                    Uploading FAQ
                  </a>
                  <span>•</span>
                  <a href="#" className="hover:text-red-600">
                    Basic Uploader
                  </a>
                </div>

                {!user && (
                  <div className="bg-yellow-600/10 border border-yellow-600 text-yellow-600 rounded p-3 max-w-2xl mx-auto text-sm md:text-base">
                    WARNING: You are NOT logged in!
                  </div>
                )}

                <div className="text-xs md:text-sm text-gray-500 space-y-2 max-w-3xl mx-auto">
                  <p className="text-yellow-600 font-medium">Upload Limits:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-left">
                    <div className="bg-zinc-900 border border-zinc-800 rounded p-3">
                      <p className="text-gray-300 font-medium mb-1">Images</p>
                      <p>Max file size: 50 MB (recommended: 12 MB)</p>
                      <p>Max resolution: 6000 x 6000 px</p>
                      <p>Formats: JPEG, PNG, WebP</p>
                    </div>
                    <div className="bg-zinc-900 border border-zinc-800 rounded p-3">
                      <p className="text-gray-300 font-medium mb-1">Videos</p>
                      <p>Max file size: 500 MB</p>
                      <p>Max duration: 30 minutes</p>
                      <p>Formats: MP4, MOV, WMV, MKV</p>
                    </div>
                  </div>
                  <p className="pt-2">
                    Anyone uploading illegal images/videos will be reported to the authorities. Your IP address (
                    {userIP || "loading..."}) has been recorded.
                  </p>
                  <p>
                    Uploads violating our{" "}
                    <a href="#" className="text-red-600 hover:underline">
                      Terms of Use
                    </a>{" "}
                    will be deleted.
                  </p>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 md:p-8">
              <h2 className="text-xl font-semibold text-white mb-6">Edit Your Upload</h2>

              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-400 mb-3">Selected Files ({files.length})</h3>
                <div className="space-y-2">
                  {files.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-zinc-800 rounded p-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xs px-2 py-1 rounded bg-red-600/20 text-red-400">
                          {file.type.startsWith("video/") ? "VIDEO" : "IMAGE"}
                        </span>
                        <span className="text-sm text-white truncate max-w-[200px] md:max-w-none">{file.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                        <button
                          type="button"
                          onClick={() => {
                            const newFiles = files.filter((_, i) => i !== index)
                            setFiles(newFiles)
                            if (newFiles.length === 0) setStep(1)
                          }}
                          className="text-red-500 hover:text-red-400 text-sm"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); setStep(3) }} className="space-y-4">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-1">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="title"
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded px-4 py-2 text-white focus:border-red-600 focus:outline-none"
                    placeholder="Give your upload a title"
                  />
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-1">
                    Description
                  </label>
                  <textarea
                    id="description"
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded px-4 py-2 text-white focus:border-red-600 focus:outline-none resize-none"
                    placeholder="Add a description (optional)"
                  />
                </div>

                {groups.length > 0 && (
                  <div>
                    <label htmlFor="group" className="block text-sm font-medium text-gray-300 mb-1">
                      Group (optional)
                    </label>
                    <select
                      id="group"
                      value={formData.groupId}
                      onChange={(e) => setFormData({ ...formData, groupId: e.target.value })}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-4 py-2 text-white focus:border-red-600 focus:outline-none"
                    >
                      <option value="">No group</option>
                      {groups.map((g) => (
                        <option key={g.id} value={g.id}>{g.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <input
                    id="isPublic"
                    type="checkbox"
                    checked={formData.isPublic}
                    onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                    className="w-4 h-4 accent-red-600"
                  />
                  <label htmlFor="isPublic" className="text-sm text-gray-300">
                    Make this upload public
                  </label>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="border-zinc-700 text-gray-300 hover:bg-zinc-800"
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={!formData.title.trim()}
                    className="bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    Continue to Upload
                  </Button>
                </div>
              </form>
            </div>
          )}

          {step === 3 && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 md:p-8">
              <h2 className="text-xl font-semibold text-white mb-6">Confirm Upload</h2>

              <div className="space-y-4 mb-6">
                <div className="bg-zinc-800 rounded p-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">Title</span>
                    <span className="text-sm text-white">{formData.title}</span>
                  </div>
                  {formData.description && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-400">Description</span>
                      <span className="text-sm text-white truncate max-w-[250px]">{formData.description}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">Files</span>
                    <span className="text-sm text-white">{files.length} file(s)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">Visibility</span>
                    <span className="text-sm text-white">{formData.isPublic ? "Public" : "Private"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">Total Size</span>
                    <span className="text-sm text-white">
                      {(files.reduce((sum, f) => sum + f.size, 0) / (1024 * 1024)).toFixed(2)} MB
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(2)}
                  disabled={loading}
                  className="border-zinc-700 text-gray-300 hover:bg-zinc-800"
                >
                  Back
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {loading ? "Uploading..." : "Upload Now"}
                </Button>
              </div>

              {loading && (
                <div className="mt-4">
                  <div className="w-full bg-zinc-800 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full animate-pulse" style={{ width: processingStatus ? "80%" : "40%" }} />
                  </div>
                  <p className="text-sm text-gray-400 mt-2">
                    {processingStatus || "Uploading your files, please wait..."}
                  </p>
                  {processingStatus && (
                    <p className="text-xs text-gray-500 mt-1">
                      Generating 9 size variants (150px to 3840px) with WebP + fallback formats...
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
