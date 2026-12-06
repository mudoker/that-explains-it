import * as React from "react"
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Box,
  Cpu,
  Gauge,
  Layers,
  Search,
  Sparkles,
  Wrench,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"
import { groupMachinesByDomain } from "@/data/domains"
import { getCategoryIcon } from "@/data/category-icons"
import { computeDashboardMetrics } from "@/data/dashboard-metrics"
import { KpiMetricCard } from "@/components/ui/kpi-metric-card"
import type { MachineDefinition } from "@/types/machine"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { WebsiteDiagrams } from "./SystemDiagrams"
import { playMechanicalClick } from "@/lib/audio"

interface DashboardPageProps {
  machines: MachineDefinition[]
  activeMachine: MachineDefinition | null
  onSelectMachine: (machine: MachineDefinition) => void
  onOpenCommand: () => void
}

const complexityChartConfig: ChartConfig = {
  parts: {
    label: "Modeled Parts",
    color: "#0ea5e9",
  },
  equations: {
    label: "Math Solvers",
    color: "#f59e0b",
  },
  inputs: {
    label: "Live Controls",
    color: "#10b981",
  },
}

const PLATFORM_PILLARS = [
  {
    title: "Interactive 3D Cutaways",
    description:
      "Inspect every model in Solid, Section Cutaway, Exploded, and X-Ray views.",
    icon: Layers,
  },
  {
    title: "Real-Time Math Solvers",
    description:
      "Live governing equations compute thrust, torque, perfusion, FLOPs, and quorum latency.",
    icon: Gauge,
  },
  {
    title: "Synchronized Textbook Folios",
    description:
      "Pair live 3D motion with cycle plots, timing scrubbers, BOM specs, and quizzes.",
    icon: BookOpen,
  },
  {
    title: "Fault & Chaos Stress Lab",
    description:
      "Trigger realistic failure scenarios to observe physical or distributed degradation.",
    icon: AlertTriangle,
  },
]

export function DashboardPage({
  machines,
  activeMachine,
  onSelectMachine,
  onOpenCommand,
}: DashboardPageProps) {
  // Dynamically derive domain groups directly from the live machines catalog
  const domains = React.useMemo(
    () => groupMachinesByDomain(machines),
    [machines]
  )

  // Centralized website catalog metrics & KPI sparkline data (single source of truth)
  const { siteStats, kpiSparklines } = React.useMemo(
    () => computeDashboardMetrics(machines, domains),
    [machines, domains]
  )

  // Domain distribution series for Donut chart & coverage bars
  const domainSeries = React.useMemo(() => {
    return domains.map((domain) => ({
      id: domain.id,
      name: domain.label,
      models: domain.machines.length,
      parts: domain.totalParts,
      fill: domain.color,
    }))
  }, [domains])

  const domainChartConfig = React.useMemo(() => {
    const cfg: ChartConfig = {}
    for (const d of domainSeries) {
      cfg[d.id] = { label: d.name, color: d.fill }
    }
    return cfg
  }, [domainSeries])

  // Per-simulation complexity series
  const mechanismProfileSeries = React.useMemo(() => {
    return machines.map((m) => ({
      id: m.id,
      name: m.shortName,
      parts: m.parts.length,
      equations: m.equations.length,
      inputs: m.inputs.length,
    }))
  }, [machines])

  const [catalogTrack, setCatalogTrack] = React.useState<
    "all" | "hardware" | "dsa" | "crypto"
  >("all")

  const trackCounts = React.useMemo(() => {
    let hardware = 0
    let dsa = 0
    let crypto = 0
    for (const m of machines) {
      if (m.category === "Cryptography") crypto += 1
      else if (m.category === "Algorithms") dsa += 1
      else hardware += 1
    }
    return { all: machines.length, hardware, dsa, crypto }
  }, [machines])

  const filteredMachines = React.useMemo(() => {
    if (catalogTrack === "all") return machines
    if (catalogTrack === "crypto") {
      return machines.filter((m) => m.category === "Cryptography")
    }
    if (catalogTrack === "dsa") {
      return machines.filter((m) => m.category === "Algorithms")
    }
    return machines.filter(
      (m) => m.category !== "Cryptography" && m.category !== "Algorithms"
    )
  }, [machines, catalogTrack])

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      {/* =====================================================================
          SECTION 1: PLATFORM OVERVIEW & WEBSITE SUMMARY
          ===================================================================== */}
      <section
        id="dashboard-section-summary"
        className="scroll-mt-20 space-y-5"
        aria-label="Website Overview"
      >
        {/* Top Hero Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="gap-1.5 font-mono text-[10px]">
                <Sparkles className="size-3 text-primary" />
                <span>Interactive Engineering Encyclopedia</span>
              </Badge>
              <Badge
                variant="secondary"
                className="gap-1.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-400"
              >
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live Catalog · {siteStats.totalModels} Models</span>
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              That Explains It
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Interactive 3D simulations, real-time physics solvers, and illustrated technical manuals designed to make complex machines and computing architectures intuitive.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 cursor-pointer gap-1.5 text-xs"
              onClick={() => {
                playMechanicalClick()
                onOpenCommand()
              }}
            >
              <Search className="size-3.5" />
              <span>Quick Jump</span>
              <kbd className="rounded border bg-muted px-1 font-mono text-[10px]">
                ⌘K
              </kbd>
            </Button>
            {activeMachine && (
              <Button
                type="button"
                size="sm"
                className="h-8 cursor-pointer gap-1.5 text-xs"
                onClick={() => {
                  playMechanicalClick()
                  onSelectMachine(activeMachine)
                }}
              >
                <Box className="size-3.5" />
                <span>Open {activeMachine.shortName}</span>
                <ArrowUpRight className="size-3.5" />
              </Button>
            )}
          </div>
        </div>

        {/* Website KPI Grid (Shared reusable KpiMetricCard) */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          <KpiMetricCard
            title="Interactive 3D Models"
            icon={<Box className="size-4 text-amber-500" />}
            value={siteStats.totalModels}
            sparklineValues={kpiSparklines.modelsCumulative}
            sparklineColor="#f59e0b"
            subtitle={
              <>
                Across{" "}
                <span className="font-mono text-foreground">{siteStats.domainCount}</span>{" "}
                engineering {siteStats.domainCount === 1 ? "discipline" : "disciplines"}
              </>
            }
          />
          <KpiMetricCard
            title="Modeled Sub-Assemblies"
            icon={<Wrench className="size-4 text-sky-500" />}
            value={siteStats.totalParts}
            sparklineValues={kpiSparklines.partsCumulative}
            sparklineColor="#0ea5e9"
            subtitle={
              <>
                <span className="font-mono text-foreground">
                  {siteStats.totalComponentInstances}
                </span>{" "}
                individual mechanical &amp; tensor elements
              </>
            }
          />
          <KpiMetricCard
            title="Governing Equations"
            icon={<Cpu className="size-4 text-emerald-500" />}
            value={siteStats.totalEquations}
            sparklineValues={kpiSparklines.equationsCumulative}
            sparklineColor="#10b981"
            subtitle={
              <>
                <span className="font-mono text-foreground">{siteStats.totalControls}</span>{" "}
                real-time interactive parameter sliders
              </>
            }
          />
          <KpiMetricCard
            title="Inspection & Fault Labs"
            icon={<Layers className="size-4 text-violet-500" />}
            value={
              <>
                4 <span className="text-sm font-normal text-muted-foreground">modes</span>
              </>
            }
            sparklineValues={kpiSparklines.faultDepthPerModel}
            sparklineColor="#8b5cf6"
            subtitle="Solid · Cutaway · Exploded · X-Ray + Chaos"
          />
        </div>

        {/* Platform Capabilities Ribbon (Full-Width 4-Column Strip) */}
        <Card className="overflow-hidden border-border/80 py-0">
          <CardContent className="grid grid-cols-1 divide-y divide-border/70 p-0 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            {PLATFORM_PILLARS.map((pillar) => {
              const Icon = pillar.icon
              return (
                <div key={pillar.title} className="flex items-start gap-3 p-4">
                  <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="text-xs font-semibold text-foreground">
                      {pillar.title}
                    </div>
                    <p className="text-[11px] leading-relaxed text-muted-foreground">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Full-Width Interactive Catalog Explorer */}
        <Card className="border-border/80">
          <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <Sparkles className="size-4 text-primary" />
                <span>Interactive Simulations &amp; Technical Wikis</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Filter by track or launch any 3D mechanism, algorithm visualizer, or cryptography encyclopedia module.
              </CardDescription>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-border/80 bg-muted/40 p-0.5">
              {(
                [
                  { id: "all", label: "All", count: trackCounts.all },
                  { id: "hardware", label: "3D Studio", count: trackCounts.hardware },
                  { id: "dsa", label: "Algorithms", count: trackCounts.dsa },
                  { id: "crypto", label: "Cryptography", count: trackCounts.crypto },
                ] as const
              ).map((tab) => {
                const active = catalogTrack === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playMechanicalClick()
                      setCatalogTrack(tab.id)
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition-colors ${
                      active
                        ? "bg-background font-medium text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="font-mono text-[10px] opacity-70 tabular-nums">
                      {tab.count}
                    </span>
                  </button>
                )
              })}
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {filteredMachines.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
                No simulations match this track yet.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredMachines.map((machine) => {
                    const isCurrent = machine.id === activeMachine?.id
                    const CategoryIcon = getCategoryIcon(machine.category)
                    const metricText =
                      machine.category === "Cryptography"
                        ? `Interactive Wiki · ${machine.equations.length} formulas`
                        : `${machine.category} · ${machine.heroMetric.initial}${
                            machine.heroMetric.unit ? ` ${machine.heroMetric.unit}` : ""
                          }`

                    return (
                      <button
                        key={machine.id}
                        type="button"
                        onClick={() => {
                          playMechanicalClick()
                          onSelectMachine(machine)
                        }}
                        className={`group flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors hover:border-primary/60 hover:bg-accent/50 ${
                          isCurrent
                            ? "border-primary/60 bg-primary/5"
                            : "border-border/70 bg-card"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                            <CategoryIcon className="size-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-xs font-semibold text-foreground">
                                {machine.shortName}
                              </span>
                              {isCurrent && (
                                <span
                                  className="size-1.5 shrink-0 rounded-full bg-emerald-500"
                                  title="Selected simulation"
                                />
                              )}
                            </div>
                            <div className="mt-0.5 truncate font-mono text-[10px] text-muted-foreground">
                              {metricText}
                            </div>
                          </div>
                        </div>
                        <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                      </button>
                    )
                  })}
                </div>

                {/* Dynamic Discipline Coverage Progress Strip */}
                <div className="grid grid-cols-2 gap-3 border-t border-border/70 pt-3.5 sm:grid-cols-4">
                  {domainSeries.map((domain) => (
                    <div key={domain.id} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="truncate text-muted-foreground">
                          {domain.name}
                        </span>
                        <span className="font-mono font-semibold tabular-nums">
                          {domain.models}
                        </span>
                      </div>
                      <Progress
                        value={
                          machines.length > 0
                            ? Math.round(
                                (domain.models / machines.length) * 100
                              )
                            : 0
                        }
                        className="h-1.5"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </section>

      {/* =====================================================================
          SECTION 2: WEBSITE CATALOG ANALYTICS & CHARTS
          ===================================================================== */}
      <section
        id="dashboard-section-charts"
        className="scroll-mt-20 grid grid-cols-1 gap-4 lg:grid-cols-12"
        aria-label="Simulation Catalog Charts"
      >
        {/* Chart 1: Simulation Complexity & Solver Depth */}
        <Card className="border-border/80 lg:col-span-8">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Cpu className="size-4 text-primary" />
              <span>Simulation Depth &amp; Subsystem Profile</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Live comparison of modeled 3D assemblies, governing equations, and interactive controls per simulation.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            {mechanismProfileSeries.length === 0 ? (
              <div className="flex h-[250px] items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
                Add models to visualize subsystem depth.
              </div>
            ) : (
              <ChartContainer
                config={complexityChartConfig}
                className="aspect-auto h-[320px] w-full"
              >
                <BarChart
                  data={mechanismProfileSeries}
                  margin={{ top: 8, right: 16, left: 0, bottom: 12 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    angle={-38}
                    textAnchor="end"
                    height={88}
                    dy={4}
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis tickLine={false} axisLine={false} width={28} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend verticalAlign="top" content={<ChartLegendContent className="pb-2" />} />
                  <Bar
                    dataKey="parts"
                    fill="var(--color-parts)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="equations"
                    fill="var(--color-equations)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="inputs"
                    fill="var(--color-inputs)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* Chart 2: Discipline Distribution Donut */}
        <Card className="border-border/80 lg:col-span-4">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <BarChart3 className="size-4 text-primary" />
              <span>Disciplines Covered</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Live distribution of interactive models and parts by domain.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center pt-1">
            {domainSeries.length === 0 ? (
              <div className="flex h-[220px] w-full items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
                No active domains.
              </div>
            ) : (
              <>
                <ChartContainer
                  config={domainChartConfig}
                  className="aspect-auto h-[190px] w-full"
                >
                  <PieChart>
                    <ChartTooltip
                      content={<ChartTooltipContent nameKey="id" hideLabel />}
                    />
                    <Pie
                      data={domainSeries}
                      dataKey="parts"
                      nameKey="id"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {domainSeries.map((entry) => (
                        <Cell key={entry.id} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>

                <div className="mt-2 grid w-full grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                  {domainSeries.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <span
                          className="size-2 shrink-0 rounded-[2px]"
                          style={{ backgroundColor: entry.fill }}
                        />
                        <span className="truncate text-[11px]">
                          {entry.name}
                        </span>
                      </span>
                      <span className="font-mono text-[11px] font-semibold tabular-nums text-muted-foreground">
                        {entry.models}m · {entry.parts}p
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </section>

      {/* =====================================================================
          SECTION 3: INTERACTIVE WEBSITE & DOMAIN DIAGRAMS
          ===================================================================== */}
      <section
        id="dashboard-section-diagrams"
        className="scroll-mt-20"
        aria-label="Interactive Learning and Domain Diagrams"
      >
        <WebsiteDiagrams
          machines={machines}
          onSelectMachine={onSelectMachine}
        />
      </section>
    </div>
  )
}
