import fleetJson from '@/data/fleet.json'
import shapJson from '@/data/shap.json'
import { decide } from '@/lib/decision'
import type { Decision, ShapEntry, Vehicle } from '@/lib/types'

const fleet = fleetJson as unknown as { vehicles: Vehicle[] }
const shap = shapJson as unknown as Record<string, ShapEntry>

export function getFleet(): Vehicle[] {
  return fleet.vehicles
}

export function getVehicle(id: string): Vehicle | undefined {
  return fleet.vehicles.find((v) => v.id === id)
}

export function getShap(id: string): ShapEntry | undefined {
  return shap[id]
}

export interface PrioritizedVehicle {
  vehicle: Vehicle
  decision: Decision
}

/** Fleet-level repair prioritization queue — the core decision output. */
export function getPriorityQueue(): PrioritizedVehicle[] {
  return fleet.vehicles
    .map((vehicle) => ({ vehicle, decision: decide(vehicle) }))
    .sort((a, b) => b.decision.priorityScore - a.decision.priorityScore)
}
