export type SensorKey =
  | 'ambient_temp_c'
  | 'battery_temp_c'
  | 'motor_rpm'
  | 'motor_torque_nm'
  | 'battery_cycles'

export interface Sensors {
  ambient_temp_c: number
  battery_temp_c: number
  motor_rpm: number
  motor_torque_nm: number
  battery_cycles: number
}

export interface Vehicle {
  id: string
  model: string
  hub: string
  driver: string
  odometerKm: number
  sensors: Sensors
  batterySoh: number
  cellVoltageDeltaMv: number
  failureProbability: number
  confidence: number
  rulDays: number
}

export type Severity = 'P1' | 'P2' | 'P3'

export type FaultCategory = 'Battery' | 'Cooling' | 'Motor' | 'Controller' | 'Healthy'

export interface Decision {
  severity: Severity
  severityLabel: string
  priorityScore: number
  action: string
  component: string
  faultCategory: FaultCategory
  costOfInaction: number
  costOfAction: number
  savings: number
}

export interface ScoringModel {
  features: SensorKey[]
  featureLabels: Record<SensorKey, string>
  means: number[]
  stds: number[]
  coefficients: number[]
  intercept: number
  metadata: {
    teacherModel: string
    dataset: string
    teacherAUC: number
    teacherF1: number
    distilledAUC: number
  }
}

export interface ShapEntry {
  contributions: Record<SensorKey, number>
  bias: number
  probability: number
}

export interface Recommendation {
  headline: string
  urgency: Severity
  primaryAction: string
  reasoning: string
  steps: string[]
  parts: string[]
  component: string
  estimatedServiceHours: number
  generatedBy: 'cached' | 'live'
}
