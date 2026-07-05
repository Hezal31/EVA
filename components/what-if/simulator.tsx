"use client"

import { useMemo, useState } from "react"
import { RotateCcw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { SENSOR_META, estimateRulDays, scoreContributions, scoreFailureProbability } from "@/lib/scoring"
import type { SensorKey, Sensors, Vehicle } from "@/lib/types"

const SENSOR_KEYS: SensorKey[] = [
  "battery_temp_c",
  "battery_cycles",
  "motor_torque_nm",
  "motor_rpm",
  "ambient_temp_c",
]

function riskTone(p: number) {
  if (p >= 0.6) return "text-destructive"
  if (p >= 0.3) return "text-warning"
  return "text-success"
}

export function WhatIfSimulator({ vehicle }: { vehicle: Vehicle }) {
  const [sensors, setSensors] = useState<Sensors>({ ...vehicle.sensors })

  const baseline = vehicle.failureProbability
  const probability = useMemo(() => scoreFailureProbability(sensors), [sensors])
  const rul = useMemo(() => estimateRulDays(probability, sensors.battery_cycles), [sensors, probability])
  const contributions = useMemo(() => scoreContributions(sensors), [sensors])

  const delta = probability - baseline
  const pct = Math.round(probability * 100)

  function setSensor(key: SensorKey, value: number) {
    setSensors((prev) => ({ ...prev, [key]: value }))
  }

  function reset() {
    setSensors({ ...vehicle.sensors })
  }

  const maxAbsContribution = Math.max(...Object.values(contributions).map(Math.abs), 0.001)

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      {/* Controls */}
      <Card className="lg:col-span-3">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="font-mono text-sm uppercase tracking-wider">Intervention Simulator</CardTitle>
            <Button variant="ghost" size="sm" onClick={reset}>
              <RotateCcw data-icon="inline-start" aria-hidden="true" />
              Reset to live values
            </Button>
          </div>
          <CardDescription>
            Adjust operating conditions to test interventions — scored live by the deployed model
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          {SENSOR_KEYS.map((key) => {
            const meta = SENSOR_META[key]
            const value = sensors[key]
            const original = vehicle.sensors[key]
            const changed = value !== original
            return (
              <div key={key} className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor={`slider-${key}`} className="text-sm font-medium">
                    {meta.label}
                  </label>
                  <div className="flex items-center gap-2">
                    {changed && (
                      <Badge variant="outline" className="font-mono text-xs text-muted-foreground">
                        was {original} {meta.unit}
                      </Badge>
                    )}
                    <span className="font-mono text-sm font-semibold">
                      {value} {meta.unit}
                    </span>
                  </div>
                </div>
                <Slider
                  id={`slider-${key}`}
                  aria-label={meta.label}
                  min={meta.min}
                  max={meta.max}
                  step={meta.step}
                  value={value}
                  onValueChange={(v) => setSensor(key, Array.isArray(v) ? v[0] : v)}
                />
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Live output */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="font-mono text-sm uppercase tracking-wider">Predicted Outcome</CardTitle>
          <CardDescription>Recomputed on every adjustment</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="text-xs text-muted-foreground">Failure Probability (30d)</span>
            <div className="flex items-baseline gap-3">
              <span className={`font-mono text-5xl font-semibold tracking-tight ${riskTone(probability)}`}>
                {pct}%
              </span>
              {Math.abs(delta) >= 0.005 && (
                <Badge
                  variant="outline"
                  className={`font-mono ${delta < 0 ? "border-success/50 text-success" : "border-destructive/50 text-destructive"}`}
                >
                  {delta < 0 ? "" : "+"}
                  {Math.round(delta * 100)} pts vs live
                </Badge>
              )}
            </div>
            <Progress value={pct} aria-label={`Simulated failure probability ${pct} percent`} />
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/40 p-3">
            <span className="text-sm text-muted-foreground">Estimated RUL</span>
            <span className="font-mono text-lg font-semibold">
              {rul} <span className="text-sm font-normal text-muted-foreground">days</span>
            </span>
          </div>

          <Separator />

          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Risk drivers (live attribution)
            </span>
            {SENSOR_KEYS.map((key) => {
              const c = contributions[key]
              const widthPct = Math.round((Math.abs(c) / maxAbsContribution) * 100)
              return (
                <div key={key} className="flex items-center gap-3">
                  <span className="w-36 shrink-0 truncate text-xs text-muted-foreground">
                    {SENSOR_META[key].label}
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full ${c >= 0 ? "bg-destructive" : "bg-success"}`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  <span className="w-12 shrink-0 text-right font-mono text-xs text-muted-foreground">
                    {c >= 0 ? "+" : ""}
                    {c.toFixed(2)}
                  </span>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
