"use client"

import { Bar, BarChart, Cell, Label, Pie, PieChart, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { FAULT_CATEGORIES } from "@/lib/decision"
import type { PrioritizedVehicle } from "@/lib/data"
import type { FaultCategory, Severity } from "@/lib/types"

const SEVERITY_META: Record<Severity, { label: string; color: string }> = {
  P1: { label: "P1 · Critical", color: "var(--destructive)" },
  P2: { label: "P2 · Degraded", color: "var(--warning)" },
  P3: { label: "P3 · Monitor", color: "var(--success)" },
}

const FAULT_COLOR: Record<FaultCategory, string> = {
  Battery: "var(--destructive)",
  Cooling: "var(--warning)",
  Motor: "var(--chart-1)",
  Controller: "var(--chart-4)",
  Healthy: "var(--chart-5)",
}

export function FleetAnalytics({ queue }: { queue: PrioritizedVehicle[] }) {
  const total = queue.length

  const severityData = (["P1", "P2", "P3"] as Severity[]).map((sev) => ({
    key: sev,
    label: SEVERITY_META[sev].label,
    value: queue.filter((q) => q.decision.severity === sev).length,
    fill: SEVERITY_META[sev].color,
  }))

  const faultData = FAULT_CATEGORIES.map((cat) => ({
    category: cat,
    count: queue.filter((q) => q.decision.faultCategory === cat).length,
    fill: FAULT_COLOR[cat],
  })).filter((d) => d.count > 0)

  const healthy = queue.filter((q) => q.decision.severity === "P3").length
  const healthyPct = Math.round((healthy / total) * 100)

  return (
    <section aria-label="Fleet analytics">
      <h2 className="mb-3 font-mono text-sm uppercase tracking-wider text-muted-foreground">Fleet Analytics</h2>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-wider">Health Distribution</CardTitle>
            <CardDescription>Vehicles grouped by decision-engine severity tier</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4 sm:flex-row">
            <ChartContainer
              config={{ value: { label: "Vehicles" } }}
              className="mx-auto aspect-square h-48 w-48"
            >
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="label" />} />
                <Pie data={severityData} dataKey="value" nameKey="label" innerRadius={52} outerRadius={78} strokeWidth={2}>
                  {severityData.map((d) => (
                    <Cell key={d.key} fill={d.fill} />
                  ))}
                  <Label
                    content={({ viewBox }) => {
                      if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                        return (
                          <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                            <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground font-mono text-2xl font-semibold">
                              {healthyPct}%
                            </tspan>
                            <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 20} className="fill-muted-foreground text-xs">
                              healthy
                            </tspan>
                          </text>
                        )
                      }
                      return null
                    }}
                  />
                </Pie>
              </PieChart>
            </ChartContainer>
            <ul className="flex w-full flex-col gap-2">
              {severityData.map((d) => (
                <li key={d.key} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full" style={{ backgroundColor: d.fill }} aria-hidden="true" />
                    <span className="text-muted-foreground">{d.label}</span>
                  </span>
                  <span className="font-mono font-semibold">{d.value}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-wider">Diagnosed Fault Categories</CardTitle>
            <CardDescription>Multi-class fault attribution across the fleet (Module 3)</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{ count: { label: "Vehicles" } }} className="h-48 w-full">
              <BarChart data={faultData} layout="vertical" margin={{ left: 8, right: 24 }}>
                <XAxis type="number" tickLine={false} axisLine={false} fontSize={11} allowDecimals={false} />
                <YAxis type="category" dataKey="category" width={84} tickLine={false} axisLine={false} fontSize={11} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={26}>
                  {faultData.map((d) => (
                    <Cell key={d.category} fill={d.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
