import Link from "next/link"
import { Battery, Gauge } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { FaultBadge } from "@/components/fault-badge"
import { SeverityBadge } from "@/components/severity-badge"
import type { PrioritizedVehicle } from "@/lib/data"

function riskColor(p: number) {
  if (p >= 0.6) return "text-destructive"
  if (p >= 0.3) return "text-warning"
  return "text-success"
}

export function VehicleGrid({ queue }: { queue: PrioritizedVehicle[] }) {
  return (
    <section aria-label="Fleet vehicles">
      <h2 className="mb-3 font-mono text-sm uppercase tracking-wider text-muted-foreground">
        All Vehicles ({queue.length})
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {queue.map(({ vehicle, decision }) => (
          <Link key={vehicle.id} href={`/vehicle/${vehicle.id}`} className="group">
            <Card className="h-full py-4 transition-colors group-hover:border-primary/40">
              <CardContent className="flex flex-col gap-3 px-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold">{vehicle.id}</span>
                  <SeverityBadge severity={decision.severity} />
                </div>
                <span className="text-xs text-muted-foreground">
                  {vehicle.model} · {vehicle.hub}
                </span>
                <div>
                  <FaultBadge category={decision.faultCategory} />
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                  <div className="flex items-center gap-1.5">
                    <Gauge className={`size-4 ${riskColor(vehicle.failureProbability)}`} aria-hidden="true" />
                    <span className={`font-mono text-sm font-semibold ${riskColor(vehicle.failureProbability)}`}>
                      {(vehicle.failureProbability * 100).toFixed(0)}%
                    </span>
                    <span className="text-xs text-muted-foreground">risk</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Battery className="size-4 text-muted-foreground" aria-hidden="true" />
                    <span className="font-mono text-sm font-semibold">{vehicle.batterySoh}%</span>
                    <span className="text-xs text-muted-foreground">SoH</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  )
}
