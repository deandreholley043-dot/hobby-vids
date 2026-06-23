import { Ban } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function BannedPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-6 max-w-md mx-auto px-4">
        <div className="flex justify-center">
          <div className="rounded-full bg-red-500/10 p-6">
            <Ban className="h-16 w-16 text-red-500" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-white">Access Denied</h1>
          <p className="text-lg text-muted-foreground">
            Your account or IP address has been banned from accessing this platform.
          </p>
        </div>

        <div className="bg-muted/50 border border-border rounded-lg p-4 text-sm text-muted-foreground">
          If you believe this is a mistake, please contact the site administrator for assistance.
        </div>

        <Link href="/">
          <Button variant="outline" className="bg-transparent">
            Return to Home
          </Button>
        </Link>
      </div>
    </main>
  )
}
