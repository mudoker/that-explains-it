import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { KpiSparkline } from "@/components/dashboard/KpiSparkline"

export interface KpiMetricCardProps {
  title: string
  icon: React.ReactNode
  value: React.ReactNode
  valueClassName?: string
  subtitle: React.ReactNode
  sparklineValues: number[]
  sparklineColor: string
}

/**
 * Reusable compact KPI card with right-aligned inline static sparkline.
 * Shared across Dashboard and Development telemetry views for visual and data consistency.
 */
export function KpiMetricCard({
  title,
  icon,
  value,
  valueClassName,
  subtitle,
  sparklineValues,
  sparklineColor,
}: KpiMetricCardProps) {
  return (
    <Card className="gap-1.5 border-border/80 py-4">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0">
        <CardTitle className="text-xs font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between gap-3">
          <div className={`min-w-0 truncate text-2xl font-bold tabular-nums ${valueClassName ?? ""}`}>
            {value}
          </div>
          <KpiSparkline values={sparklineValues} color={sparklineColor} label={title} />
        </div>
        <p className="mt-1 truncate text-xs text-muted-foreground">{subtitle}</p>
      </CardContent>
    </Card>
  )
}
