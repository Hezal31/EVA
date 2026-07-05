import { Activity, Battery, CalendarClock, HeartPulse, IndianRupee } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { formatINR } from "@/lib/decision"
import { healthScoreBand, overallHealthScore } from "@/lib/scoring"
import type { Decision, Vehicle } from "@/lib/types"

export function VehicleVitals({ vehicle, decision }: { vehicle: Vehicle; decision: Decision }) {
  const pct = Math.round(vehicle.failureProbability * 100)
  const conf = Math.round(vehicle.confidence * 100)
  const health = overallHealthScore(vehicle)
  const band = healthScoreBand(health)

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <Card>
        <CardContent className="flex flex-col gap-2 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Overall Health Score</span>
            <HeartPulse className="size-4 text-primary" aria-hidden="true" />
          </div>
          <span className="font-mono text-3xl font-semibold tracking-tight">
            {health}
            <span className="ml-1 text-base font-normal text-muted-foreground">/100</span>
          </span>
          <Progress value={health} aria-label={`Overall vehicle health score ${health} of 100`} />
          <span className="text-xs text-muted-foreground">{band} · composite of risk, SoH &amp; balance</span>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="flex flex-col gap-2 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Failure Probability (30d)</span>
            <Activity className="size-4 text-destructive" aria-hidden="true" />
          </div>
          <span className="font-mono text-3xl font-semibold tracking-tight">{pct}%</span>
          <Progress value={pct} aria-label={`Failure probability ${pct} percent`} />
          <span className="text-xs text-muted-foreground">{conf}% model confidence</span>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="flex flex-col gap-2 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Battery State of Health</span>
            <Battery className="size-4 text-primary" aria-hidden="true" />
          </div>
          <span className="font-mono text-3xl font-semibold tracking-tight">{vehicle.batterySoh}%</span>
          <Progress value={vehicle.batterySoh} aria-label={`Battery state of health ${vehicle.batterySoh} percent`} />
          <span className="text-xs text-muted-foreground">Cell voltage Δ {vehicle.cellVoltageDeltaMv} mV</span>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="flex flex-col gap-2 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Remaining Useful Life</span>
            <CalendarClock className="size-4 text-warning" aria-hidden="true" />
          </div>
          <span className="font-mono text-3xl font-semibold tracking-tight">
            {vehicle.rulDays}
            <span className="ml-1 text-base font-normal text-muted-foreground">days</span>
          </span>
          <span className="text-xs text-muted-foreground text-pretty">
            Estimated from failure risk and duty-cycle intensity
          </span>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="flex flex-col gap-2 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Financial Exposure</span>
            <IndianRupee className="size-4 text-success" aria-hidden="true" />
          </div>
          <span className="font-mono text-3xl font-semibold tracking-tight text-destructive">
            {formatINR(decision.costOfInaction)}
          </span>
          <span className="text-xs text-muted-foreground text-pretty">
            vs {formatINR(decision.costOfAction)} to act now · saves {formatINR(decision.savings)}
          </span>
        </CardContent>
      </Card>
    </div>
  )
}
