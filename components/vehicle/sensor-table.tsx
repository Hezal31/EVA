import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import type { Sensors } from "@/lib/types"

interface SensorRow {
  label: string
  value: string
  nominal: string
  status: "nominal" | "elevated" | "critical"
}

function buildRows(s: Sensors): SensorRow[] {
  return [
    {
      label: "Battery cell temperature",
      value: `${s.battery_temp_c.toFixed(1)} °C`,
      nominal: "≤ 38 °C",
      status: s.battery_temp_c > 41 ? "critical" : s.battery_temp_c > 38 ? "elevated" : "nominal",
    },
    {
      label: "Battery charge cycles",
      value: String(s.battery_cycles),
      nominal: "≤ 600",
      status: s.battery_cycles > 800 ? "critical" : s.battery_cycles > 600 ? "elevated" : "nominal",
    },
    {
      label: "Motor torque load",
      value: `${s.motor_torque_nm.toFixed(1)} Nm`,
      nominal: "≤ 44 Nm",
      status: s.motor_torque_nm > 48 ? "critical" : s.motor_torque_nm > 44 ? "elevated" : "nominal",
    },
    {
      label: "Motor speed",
      value: `${s.motor_rpm} rpm`,
      nominal: "1400–1550 rpm",
      status: "nominal",
    },
    {
      label: "Ambient temperature",
      value: `${s.ambient_temp_c.toFixed(1)} °C`,
      nominal: "≤ 32 °C",
      status: s.ambient_temp_c > 32 ? "elevated" : "nominal",
    },
  ]
}

function StatusBadge({ status }: { status: SensorRow["status"] }) {
  if (status === "critical") return <Badge variant="destructive">Critical</Badge>
  if (status === "elevated")
    return (
      <Badge variant="outline" className="border-warning/50 text-warning">
        Elevated
      </Badge>
    )
  return <Badge variant="secondary">Nominal</Badge>
}

export function SensorTable({ sensors }: { sensors: Sensors }) {
  const rows = buildRows(sensors)
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-mono text-sm uppercase tracking-wider">Live Telemetry Snapshot</CardTitle>
        <CardDescription>Latest sensor readings vs fleet nominal operating range</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Sensor</TableHead>
              <TableHead className="text-right">Reading</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Nominal</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.label}>
                <TableCell className="text-sm">{r.label}</TableCell>
                <TableCell className="text-right font-mono text-sm">{r.value}</TableCell>
                <TableCell className="hidden text-right font-mono text-xs text-muted-foreground sm:table-cell">
                  {r.nominal}
                </TableCell>
                <TableCell className="text-right">
                  <StatusBadge status={r.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
