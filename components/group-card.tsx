import Image from "next/image"
import { Lock, Users } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface GroupCardProps {
  group: {
    id: string
    name: string
    description: string
    memberCount: number
    imageUrl: string
    isPrivate: boolean
  }
}

export function GroupCard({ group }: GroupCardProps) {
  return (
    <Card className="group overflow-hidden border-border bg-card transition-transform hover:scale-[1.02]">
      <div className="relative aspect-video overflow-hidden">
        <Image src={group.imageUrl || "/placeholder.svg"} alt={group.name} fill className="object-cover" />
        {group.isPrivate && (
          <div className="absolute right-2 top-2">
            <Badge variant="secondary" className="gap-1">
              <Lock className="h-3 w-3" />
              Private
            </Badge>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="mb-1 line-clamp-1 font-semibold text-foreground">{group.name}</h3>
        <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{group.description}</p>
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Users className="h-4 w-4" />
          <span>{group.memberCount.toLocaleString()} members</span>
        </div>
      </div>
    </Card>
  )
}
