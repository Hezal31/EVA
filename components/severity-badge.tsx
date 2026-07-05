import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { Severity } from '@/lib/types'

const STYLES: Record<Severity, string> = {
  P1: 'border-destructive/40 bg-destructive/15 text-destructive',
  P2: 'border-warning/40 bg-warning/15 text-warning',
  P3: 'border-success/40 bg-success/15 text-success',
}

const LABELS: Record<Severity, string> = {
  P1: 'P1 · Critical',
  P2: 'P2 · Degraded',
  P3: 'P3 · Monitor',
}

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  return (
    <Badge variant="outline" className={cn('font-mono text-[11px]', STYLES[severity], className)}>
      {LABELS[severity]}
    </Badge>
  )
}
