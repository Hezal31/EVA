import { Sparkles, Wrench } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { Recommendation } from "@/lib/types"

export function RecommendationCard({ rec }: { rec: Recommendation }) {
  return (
    <Card className="border-primary/30">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            AI Service Advisory
          </CardTitle>
          <Badge variant="outline" className="font-mono text-xs">
            {rec.generatedBy === "live" ? "Live · Gemini" : "Generated · Gemini"}
          </Badge>
        </div>
        <CardDescription>Decision support generated from model output, SHAP attribution, and cost policy</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm font-medium leading-relaxed text-pretty">{rec.headline}</p>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{rec.reasoning}</p>
        <Separator />
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Recommended procedure
          </span>
          <ol className="flex flex-col gap-1.5">
            {rec.steps.map((step, i) => (
              <li key={step} className="flex items-start gap-2 text-sm leading-relaxed">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded bg-muted font-mono text-xs text-muted-foreground">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
        <Separator />
        <div className="flex flex-wrap items-center gap-2">
          <Wrench className="size-4 text-muted-foreground" aria-hidden="true" />
          {rec.parts.map((part) => (
            <Badge key={part} variant="secondary" className="font-mono text-xs">
              {part}
            </Badge>
          ))}
          <span className="ml-auto text-xs text-muted-foreground">
            Est. {rec.estimatedServiceHours}h service window
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
