import modelJson from '@/data/model.json'
import type { ScoringModel, Sensors, SensorKey } from '@/lib/types'

export const model = modelJson as unknown as ScoringModel

/**
 * Distilled monotone scoring function exported from the offline XGBoost
 * pipeline (scripts/train_and_export.py). Identical math to the Python
 * scorer, so every probability shown in the app is consistent — including
 * live What-If scoring.
 */
export function scoreFailureProbability(sensors: Sensors): number {
  let z = model.intercept
  model.features.forEach((feat: SensorKey, i: number) => {
    z += model.coefficients[i] * ((sensors[feat] - model.means[i]) / model.stds[i])
  })
  return 1 / (1 + Math.exp(-z))
}

/** Estimated Remaining Useful Life in days (transparent derived formula). */
export function estimateRulDays(probability: number, batteryCycles: number): number {
  const usageFactor = batteryCycles / 1000
  return Math.max(3, Math.round(180 * (1 - probability) * (1 - 0.35 * usageFactor)))
}

/**
 * Module 1 "Overall Vehicle Health Score" (0-100). A transparent, weighted
 * blend of failure risk, battery state of health, and cell-voltage balance —
 * the single headline number surfaced in the Edge Health Intelligence layer.
 */
export function overallHealthScore(input: {
  failureProbability: number
  batterySoh: number
  cellVoltageDeltaMv: number
}): number {
  const risk = 1 - input.failureProbability
  const soh = input.batterySoh / 100
  const balance = 1 - Math.min(input.cellVoltageDeltaMv / 120, 1)
  const score = 100 * (0.45 * risk + 0.4 * soh + 0.15 * balance)
  return Math.max(0, Math.min(100, Math.round(score)))
}

/** Qualitative band for an Overall Vehicle Health Score. */
export function healthScoreBand(score: number): 'Good' | 'Fair' | 'Poor' {
  if (score >= 80) return 'Good'
  if (score >= 60) return 'Fair'
  return 'Poor'
}

/** Per-feature contribution of the scoring function (logit space). */
export function scoreContributions(sensors: Sensors): Record<SensorKey, number> {
  const out = {} as Record<SensorKey, number>
  model.features.forEach((feat: SensorKey, i: number) => {
    out[feat] = model.coefficients[i] * ((sensors[feat] - model.means[i]) / model.stds[i])
  })
  return out
}

export const SENSOR_META: Record<
  SensorKey,
  { label: string; unit: string; min: number; max: number; step: number }
> = {
  ambient_temp_c: { label: 'Ambient Temperature', unit: '\u00B0C', min: 15, max: 48, step: 0.5 },
  battery_temp_c: { label: 'Battery Pack Temperature', unit: '\u00B0C', min: 22, max: 55, step: 0.5 },
  motor_rpm: { label: 'Motor Speed', unit: 'rpm', min: 1100, max: 2000, step: 10 },
  motor_torque_nm: { label: 'Motor Torque Load', unit: 'Nm', min: 15, max: 75, step: 0.5 },
  battery_cycles: { label: 'Battery Charge Cycles', unit: 'cycles', min: 50, max: 1200, step: 10 },
}
