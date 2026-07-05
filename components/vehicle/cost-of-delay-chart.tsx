"use client"

import { Area, AreaChart, ReferenceLine, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface Point {
  day: number
  cost: number
}

export function CostOfDelayChart({
  points,
  rulDays,
  actNowCost,
}: {
  points: Point[]
  rulDays: number
  actNowCost: number
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-mono text-sm uppercase tracking-wider">Cost of Delay</CardTitle>
        <CardDescription>
          Expected repair cost grows every day the intervention is deferred. Acting now costs{" "}
          {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
            actNowCost,
          )}
          .
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{ cost: { label: "Expected cost (₹)", color: "var(--chart-1)" } }}
          className="h-56 w-full"
        >
          <AreaChart data={points} margin={{ left: 8, right: 16 }}>
            <defs>
              <linearGradient id="costFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--destructive)" stopOpacity={0.25} />
                <stop offset="100%" stopColor="var(--destructive)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              fontSize={11}
              label={{ value: "days deferred", position: "insideBottom", offset: -2, fontSize: 10 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              fontSize={11}
              width={64}
              tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            {rulDays <= 30 && (
              <ReferenceLine
                x={rulDays}
                stroke="var(--destructive)"
                strokeDasharray="4 4"
                label={{ value: `RUL: ${rulDays}d`, fontSize: 10, fill: "var(--destructive)", position: "top" }}
              />
            )}
            <Area type="monotone" dataKey="cost" stroke="var(--destructive)" strokeWidth={2} fill="url(#costFill)" />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
