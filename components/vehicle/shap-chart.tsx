"use client"

import { Bar, BarChart, Cell, ReferenceLine, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { SensorKey, ShapEntry } from "@/lib/types"

const FEATURE_LABELS: Record<SensorKey, string> = {
  ambient_temp_c: "Ambient Temperature",
  battery_temp_c: "Battery Cell Temperature",
  motor_rpm: "Motor Speed (RPM)",
  motor_torque_nm: "Motor Torque Load",
  battery_cycles: "Battery Charge Cycles",
}

export function ShapChart({ shap }: { shap: ShapEntry }) {
  const entries = Object.entries(shap.contributions) as [SensorKey, number][]
  const totalAbs = entries.reduce((s, [, v]) => s + Math.abs(v), 0)

  const data = entries
    .map(([key, value]) => ({
      feature: FEATURE_LABELS[key],
      contribution: Number(value.toFixed(3)),
      sharePct: totalAbs > 0 ? Math.round((Math.abs(value) / totalAbs) * 100) : 0,
    }))
    .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution))

  const top = data[0]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-mono text-sm uppercase tracking-wider">Why this prediction? (SHAP)</CardTitle>
        <CardDescription>
          {top
            ? `${top.feature} drives ${top.sharePct}% of this risk score. Bars show each sensor's push toward (red) or away from (green) failure.`
            : "Feature attribution for the failure prediction."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{ contribution: { label: "SHAP contribution", color: "var(--chart-1)" } }}
          className="h-64 w-full"
        >
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
            <XAxis type="number" tickLine={false} axisLine={false} fontSize={11} />
            <YAxis
              type="category"
              dataKey="feature"
              width={160}
              tickLine={false}
              axisLine={false}
              fontSize={11}
            />
            <ReferenceLine x={0} stroke="var(--border)" />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="contribution" radius={[0, 4, 4, 0]} maxBarSize={22}>
              {data.map((d) => (
                <Cell key={d.feature} fill={d.contribution >= 0 ? "var(--destructive)" : "var(--success)"} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
