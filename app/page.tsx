import { AppHeader } from "@/components/app-header"
import { FleetAnalytics } from "@/components/fleet/fleet-analytics"
import { KpiCards } from "@/components/fleet/kpi-cards"
import { PriorityQueue } from "@/components/fleet/priority-queue"
import { VehicleGrid } from "@/components/fleet/vehicle-grid"
import { getPriorityQueue } from "@/lib/data"

export default function FleetDashboardPage() {
  const queue = getPriorityQueue()

  return (
    <>
      <AppHeader />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold tracking-tight text-balance">Fleet Health Overview</h1>
          <p className="text-sm text-muted-foreground">
            Decision intelligence across {queue.length} vehicles · Model: XGBoost (AI4I-EV) · Attribution: SHAP
          </p>
        </div>
        <KpiCards queue={queue} />
        <PriorityQueue queue={queue} />
        <FleetAnalytics queue={queue} />
        <VehicleGrid queue={queue} />
      </main>
    </>
  )
}
