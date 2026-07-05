import costsJson from '@/data/costs.json'
import recommendationsJson from '@/data/recommendations.json'
import type { Decision, FaultCategory, Recommendation, Severity, Vehicle } from '@/lib/types'

const costs = costsJson as {
  downtimeCostPerDay: number
  emergencyMultiplier: number
  reactiveDowntimeDays: number
  proactiveDowntimeDays: number
  components: Record<string, { label: string; proactiveCost: number; notes: string }>
}

const recommendations = recommendationsJson as unknown as Record<string, Recommendation>

export function getRecommendation(vehicleId: string): Recommendation {
  return recommendations[vehicleId] ?? recommendations['_default_healthy']
}

export const SEVERITY_LABELS: Record<Severity, string> = {
  P1: 'Critical',
  P2: 'Degraded',
  P3: 'Monitor',
}

/**
 * Maps the diagnosed component (Module 3 output) onto the five vehicle
 * subsystems used across the fleet. Keeps the multi-class fault label
 * consistent between the recommendation layer and the analytics views.
 */
const COMPONENT_FAULT_MAP: Record<string, FaultCategory> = {
  battery_module: 'Battery',
  bms_recalibration: 'Controller',
  battery_cooling: 'Cooling',
  motor_bearing: 'Motor',
  power_electronics: 'Controller',
  software_limit: 'Healthy',
}

export const FAULT_CATEGORIES: FaultCategory[] = ['Battery', 'Cooling', 'Motor', 'Controller', 'Healthy']

export function classifyFault(componentKey: string, severity: Severity): FaultCategory {
  if (severity === 'P3') return 'Healthy'
  return COMPONENT_FAULT_MAP[componentKey] ?? 'Controller'
}

/**
 * Rules-based decision policy layer.
 * Maps model output + battery health into severity, recommended action,
 * and a transparent expected-value cost comparison.
 */
export function decide(vehicle: Vehicle): Decision {
  const p = vehicle.failureProbability
  const rec = getRecommendation(vehicle.id)

  let severity: Severity
  if (p >= 0.7 || vehicle.batterySoh < 72 || vehicle.rulDays <= 30) severity = 'P1'
  else if (p >= 0.3 || vehicle.batterySoh < 84) severity = 'P2'
  else severity = 'P3'

  const componentKey = costs.components[rec.component] ? rec.component : 'software_limit'
  const component = costs.components[componentKey]
  const proactive = component.proactiveCost
  const faultCategory = classifyFault(componentKey, severity)

  // Expected cost of doing nothing: probability-weighted emergency repair + downtime
  const costOfInaction = Math.round(
    p * (proactive * costs.emergencyMultiplier + costs.reactiveDowntimeDays * costs.downtimeCostPerDay),
  )
  const costOfAction =
    severity === 'P3' ? 0 : Math.round(proactive + costs.proactiveDowntimeDays * costs.downtimeCostPerDay)

  // Priority score: risk x financial exposure, scaled by urgency (RUL)
  const priorityScore = Math.round(p * costOfInaction * (30 / Math.max(vehicle.rulDays, 3)))

  return {
    severity,
    severityLabel: SEVERITY_LABELS[severity],
    priorityScore,
    action: rec.headline,
    component: component.label,
    faultCategory,
    costOfInaction,
    costOfAction,
    savings: Math.max(0, costOfInaction - costOfAction),
  }
}

/** Expected cost of failure if the repair is deferred by `days` days. */
export function costOfDelayCurve(vehicle: Vehicle, horizonDays = 30): { day: number; cost: number }[] {
  const d = decide(vehicle)
  const points: { day: number; cost: number }[] = []
  for (let day = 0; day <= horizonDays; day += 2) {
    // Risk compounds as the vehicle approaches end of RUL
    const escalation = 1 + Math.max(0, (day / Math.max(vehicle.rulDays, 3)) * 1.6)
    points.push({ day, cost: Math.round(d.costOfAction + (d.costOfInaction - d.costOfAction) * Math.min(1, (day * escalation) / horizonDays)) })
  }
  return points
}

export function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}
