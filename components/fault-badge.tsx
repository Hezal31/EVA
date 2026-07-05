import { Battery, Cpu, Fan, Cog, ShieldCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { FaultCategory } from "@/lib/types"

const META: Record<FaultCategory, { icon: typeof Battery; className: string }> = {
  Battery: { icon: Battery, className: "border-destructive/40 bg-destructive/15 text-destructive" },
  Cooling: { icon: Fan, className: "border-warning/40 bg-warning/15 text-warning" },
  Motor: { icon: Cog, className: "border-primary/40 bg-primary/15 text-primary" },
  Controller: { icon: Cpu, className: "border-success/40 bg-success/15 text-success" },
  Healthy: { icon: ShieldCheck, className: "border-border bg-muted text-muted-foreground" },
}

export function FaultBadge({ category, className }: { category: FaultCategory; className?: string }) {
  const { icon: Icon, className: tone } = META[category]
  return (
    <Badge variant="outline" className={cn("gap-1 font-mono text-[11px]", tone, className)}>
      <Icon className="size-3" aria-hidden="true" />
      {category === "Healthy" ? "No fault" : `${category} fault`}
    </Badge>
  )
}
