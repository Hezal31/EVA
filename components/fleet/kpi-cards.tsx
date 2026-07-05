import { AlertTriangle, BatteryCharging, IndianRupee, Truck } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { formatINR } from '@/lib/decision'
import type { PrioritizedVehicle } from '@/lib/data'

export function KpiCards({ queue }: { queue: PrioritizedVehicle[] }) {
  const total = queue.length
  const atRisk = queue.filter((q) => q.decision.severity !== 'P3').length
  const critical = queue.filter((q) => q.decision.severity === 'P1').length
  const avgSoh = Math.round(queue.reduce((s, q) => s + q.vehicle.batterySoh, 0) / total)
  const totalSavings = queue.reduce((s, q) => s + q.decision.savings, 0)

  const items = [
    {
      label: 'Fleet Vehicles',
      value: String(total),
      sub: '3 hubs · Pune, Pimpri, Bengaluru',
      icon: Truck,
      tone: 'text-muted-foreground',
    },
    {
      label: 'Vehicles At Risk',
      value: String(atRisk),
      sub: `${critical} critical · require action this week`,
      icon: AlertTriangle,
      tone: 'text-destructive',
    },
    {
      label: 'Fleet Avg Battery SoH',
      value: `${avgSoh}%`,
      sub: 'State of Health across all packs',
      icon: BatteryCharging,
      tone: 'text-primary',
    },
    {
      label: 'Preventable Cost Exposure',
      value: formatINR(totalSavings),
      sub: 'Savings if all P1/P2 actions taken now',
      icon: IndianRupee,
      tone: 'text-success',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="flex items-start justify-between gap-2 p-4">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">{item.label}</span>
              <span className="font-mono text-2xl font-semibold tracking-tight">{item.value}</span>
              <span className="text-xs text-muted-foreground text-pretty">{item.sub}</span>
            </div>
            <item.icon className={`size-4 shrink-0 ${item.tone}`} aria-hidden="true" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
