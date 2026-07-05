import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, FlaskConical } from "lucide-react"
import { AppHeader } from "@/components/app-header"
import { FaultBadge } from "@/components/fault-badge"
import { SeverityBadge } from "@/components/severity-badge"
import { CostOfDelayChart } from "@/components/vehicle/cost-of-delay-chart"
import { RecommendationCard } from "@/components/vehicle/recommendation-card"
import { SensorTable } from "@/components/vehicle/sensor-table"
import { ShapChart } from "@/components/vehicle/shap-chart"
import { VehicleVitals } from "@/components/vehicle/vitals"
import { Button } from "@/components/ui/button"
import { getFleet, getShap, getVehicle } from "@/lib/data"
import { costOfDelayCurve, decide, getRecommendation } from "@/lib/decision"

export function generateStaticParams() {
  return getFleet().map((v) => ({ id: v.id }))
}

export default async function VehicleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const vehicle = getVehicle(id)
  if (!vehicle) notFound()

  const decision = decide(vehicle)
  const shap = getShap(id)
  const rec = getRecommendation(id)
  const delayCurve = costOfDelayCurve(vehicle)

  return (
    <>
      <AppHeader />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <Link
              href="/"
              className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Fleet overview
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-mono text-xl font-semibold tracking-tight">{vehicle.id}</h1>
              <SeverityBadge severity={decision.severity} />
              <FaultBadge category={decision.faultCategory} />
            </div>
            <p className="text-sm text-muted-foreground">
              {vehicle.model} · {vehicle.hub} · Driver: {vehicle.driver} ·{" "}
              {new Intl.NumberFormat("en-IN").format(vehicle.odometerKm)} km
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href={`/what-if?vehicle=${vehicle.id}`} />}
          >
            <FlaskConical data-icon="inline-start" aria-hidden="true" />
            Run What-If Analysis
          </Button>
        </div>

        <VehicleVitals vehicle={vehicle} decision={decision} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {shap && <ShapChart shap={shap} />}
          <CostOfDelayChart points={delayCurve} rulDays={vehicle.rulDays} actNowCost={decision.costOfAction} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <RecommendationCard rec={rec} />
          <SensorTable sensors={vehicle.sensors} />
        </div>
      </main>
    </>
  )
}
