'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Activity, SlidersHorizontal, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/', label: 'Fleet Overview', icon: Activity },
  { href: '/what-if', label: 'What-If Simulator', icon: SlidersHorizontal },
]

export function AppHeader() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Zap className="size-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold tracking-tight">
              EVA
              <span className="ml-2 hidden text-xs font-normal text-muted-foreground sm:inline">
                Fleet Decision Intelligence
              </span>
            </span>
          </Link>
          <nav className="flex items-center gap-1" aria-label="Main navigation">
            {NAV.map((item) => {
              const active =
                item.href === '/' ? pathname === '/' || pathname.startsWith('/vehicle') : pathname.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                    active ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <item.icon className="size-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
          </span>
          <span className="hidden font-mono md:inline">Telemetry live</span>
        </div>
      </div>
    </header>
  )
}
