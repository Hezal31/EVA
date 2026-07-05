import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { AppHeader } from "@/components/app-header"
import { WhatIfSimulator } from "@/components/what-if/simulator"
import { VehiclePicker } from "@/components/what-if/vehicle-picker"
import { getFleet, getVehicle } from "@/lib/data"

export const metadata = { title: "What-If Simulator · EVAI" }

export default async function WhatIfPage({
  searchParams,
}: {
  searchParams: Promise<{ vehicle?: string }>
}) {
  const { vehicle: vehicleParam } = await searchParams
  const fleet = getFleet()
  const vehicle = (vehicleParam && getVehicle(vehicleParam)) || fleet[0]

  return (
    <>
      <AppHeader />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <Link
              href={`/vehicle/${vehicle.id}`}
              className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Back to {vehicle.id}
            </Link>
            <h1 className="text-xl font-semibold tracking-tight text-balance">What-If Analysis</h1>
            <p className="text-sm text-muted-foreground text-pretty">
              Test maintenance interventions before committing — every adjustment is scored live by the same model
              that powers fleet predictions.
            </p>
          </div>
          <VehiclePicker fleet={fleet} currentId={vehicle.id} />
        </div>
        <WhatIfSimulator key={vehicle.id} vehicle={vehicle} />
      </main>
    </>
  )
}
