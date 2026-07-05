import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SeverityBadge } from "@/components/severity-badge"
import { formatINR } from "@/lib/decision"
import type { PrioritizedVehicle } from "@/lib/data"

export function PriorityQueue({ queue }: { queue: PrioritizedVehicle[] }) {
  const actionable = queue.filter((q) => q.decision.severity !== "P3").slice(0, 5)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-mono text-sm uppercase tracking-wider">Repair Priority Queue</CardTitle>
        <CardDescription>
          Ranked by decision policy: failure risk × financial exposure × remaining useful life
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="flex flex-col gap-2">
          {actionable.map(({ vehicle, decision }, i) => (
            <li key={vehicle.id}>
              <Link
                href={`/vehicle/${vehicle.id}`}
                className="group flex items-center gap-4 rounded-lg border border-border bg-secondary/40 p-3 transition-colors hover:border-primary/40 hover:bg-secondary"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-sm font-bold text-muted-foreground">
                  {i + 1}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold">{vehicle.id}</span>
                    <SeverityBadge severity={decision.severity} />
                  </div>
                  <span className="truncate text-xs text-muted-foreground">
                    {vehicle.model} · {vehicle.hub} · {decision.action}
                  </span>
                </div>
                <div className="hidden shrink-0 flex-col items-end gap-0.5 sm:flex">
                  <span className="font-mono text-sm font-semibold">
                    {(vehicle.failureProbability * 100).toFixed(0)}%
                  </span>
                  <span className="text-xs text-muted-foreground">failure risk</span>
                </div>
                <div className="hidden shrink-0 flex-col items-end gap-0.5 md:flex">
                  <span className="font-mono text-sm font-semibold text-destructive">
                    {formatINR(decision.costOfInaction)}
                  </span>
                  <span className="text-xs text-muted-foreground">exposure if deferred</span>
                </div>
                <div className="hidden shrink-0 flex-col items-end gap-0.5 lg:flex">
                  <span className="font-mono text-sm font-semibold text-success">{formatINR(decision.savings)}</span>
                  <span className="text-xs text-muted-foreground">saved by acting now</span>
                </div>
                <ArrowRight
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  )
}
