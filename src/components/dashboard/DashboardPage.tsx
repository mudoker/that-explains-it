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
import { Input } from "@/components/ui/input"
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
  const [domainFilter, setDomainFilter] = React.useState<string>("all")
  const [directorySearch, setDirectorySearch] = React.useState("")

  // Dynamically derive domain groups directly from the live machines catalog
  const domains = React.useMemo(
    () => groupMachinesByDomain(machines),
    [machines]
  )

  // Keep filter valid automatically if an entire domain is removed
  const effectiveDomainFilter = React.useMemo(() => {
    if (domainFilter === "all") return "all"
    return domains.some((d) => d.id === domainFilter) ? domainFilter : "all"
  }, [domainFilter, domains])

  // Website catalog summary metrics (recomputed live on any addition/edit/deletion)
  const siteStats = React.useMemo(() => {
    const totalParts = machines.reduce((sum, m) => sum + m.parts.length, 0)
    const totalEquations = machines.reduce(
      (sum, m) => sum + m.equations.length,
      0
    )
    const totalControls = machines.reduce((sum, m) => sum + m.inputs.length, 0)
    const totalComponentInstances = machines.reduce(
      (sum, m) => sum + m.parts.reduce((acc, p) => acc + p.count, 0),
      0
    )

    return {
      totalModels: machines.length,
      totalParts,
      totalEquations,
      totalControls,
      totalComponentInstances,
      domainCount: domains.length,
    }
  }, [machines, domains.length])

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

  // Filtered directory models
  const filteredMachines = React.useMemo(() => {
    const q = directorySearch.trim().toLowerCase()
    const activeDomain = domains.find((d) => d.id === effectiveDomainFilter)

    const source = activeDomain ? activeDomain.machines : machines
    if (!q) return source

    return source.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.shortName.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.tagline.toLowerCase().includes(q) ||
        m.breakScenario.title.toLowerCase().includes(q)
    )
  }, [machines, domains, effectiveDomainFilter, directorySearch])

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

        {/* Website KPI Grid */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          <Card className="border-border/80">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Interactive 3D Models
              </CardTitle>
              <Box className="size-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">
                {siteStats.totalModels}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Across{" "}
                <span className="font-mono text-foreground">
                  {siteStats.domainCount}
                </span>{" "}
                engineering{" "}
                {siteStats.domainCount === 1 ? "discipline" : "disciplines"}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Modeled Sub-Assemblies
              </CardTitle>
              <Wrench className="size-4 text-sky-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">
                {siteStats.totalParts}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                <span className="font-mono text-foreground">
                  {siteStats.totalComponentInstances}
                </span>{" "}
                individual mechanical &amp; tensor elements
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Governing Equations
              </CardTitle>
              <Cpu className="size-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">
                {siteStats.totalEquations}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                <span className="font-mono text-foreground">
                  {siteStats.totalControls}
                </span>{" "}
                real-time interactive parameter sliders
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Inspection &amp; Fault Labs
              </CardTitle>
              <Layers className="size-4 text-violet-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">
                4{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  modes
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Solid · Cutaway · Exploded · X-Ray + Chaos
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Website Capabilities + Featured Quick-Launch Matrix */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Card className="border-border/80 lg:col-span-5">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <BookOpen className="size-4 text-primary" />
                <span>What You Can Explore</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Every model pairs physical accuracy with hands-on visual explanations.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {PLATFORM_PILLARS.map((pillar) => {
                const Icon = pillar.icon
                return (
                  <div
                    key={pillar.title}
                    className="flex items-start gap-3 rounded-lg border border-border/60 bg-muted/25 p-2.5"
                  >
                    <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <Icon className="size-3.5" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-xs font-semibold text-foreground">
                        {pillar.title}
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          <Card className="border-border/80 lg:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <Sparkles className="size-4 text-primary" />
                  <span>Featured 3D Simulations</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Select any mechanism to open its interactive 3D stage and technical folio.
                </CardDescription>
              </div>
              <Badge variant="outline" className="font-mono text-[10px]">
                {machines.length} Live
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              {machines.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
                  No simulations registered yet. Add entries to{" "}
                  <code className="font-mono">src/data/machines.ts</code> and they will appear here automatically.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {machines.map((machine) => {
                      const isCurrent = machine.id === activeMachine?.id
                      const CategoryIcon = getCategoryIcon(machine.category)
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
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <CategoryIcon
                                className="size-3.5 shrink-0 text-muted-foreground"
                                aria-hidden="true"
                              />
                              <span className="truncate text-xs font-semibold">
                                {machine.shortName}
                              </span>
                              {isCurrent && (
                                <span
                                  className="size-1.5 shrink-0 rounded-full bg-emerald-500"
                                  title="Selected simulation"
                                />
                              )}
                            </div>
                            <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                              <span className="truncate">{machine.category}</span>
                              <span>·</span>
                              <span>
                                {machine.heroMetric.initial}{" "}
                                {machine.heroMetric.unit}
                              </span>
                            </div>
                          </div>
                          <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                        </button>
                      )
                    })}
                  </div>

                  {/* Dynamic Discipline Coverage Progress Strip */}
                  <div className="grid grid-cols-2 gap-3 border-t border-border/70 pt-3 sm:grid-cols-4">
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
        </div>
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
                className="aspect-auto h-[250px] w-full"
              >
                <BarChart
                  data={mechanismProfileSeries}
                  margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    interval={0}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis tickLine={false} axisLine={false} width={28} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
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

      {/* =====================================================================
          SECTION 4: COMPLETE SIMULATION DIRECTORY & SPECS
          ===================================================================== */}
      <section
        id="dashboard-section-directory"
        className="scroll-mt-20"
        aria-label="Simulation Directory"
      >
        <Card className="border-border/80">
          <CardHeader className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <Wrench className="size-4 text-primary" />
                <span>Simulation Directory &amp; Specifications</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Browse every active simulation with its scale, hero telemetry metric, and stress-test scenario.
              </CardDescription>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={directorySearch}
                onChange={(e) => setDirectorySearch(e.target.value)}
                placeholder="Search models, physics, faults…"
                className="h-8 pl-8 text-xs"
              />
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-0">
            <div className="flex flex-wrap [flex-wrap:balance] items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant={effectiveDomainFilter === "all" ? "default" : "outline"}
                className="h-7 px-2.5 text-xs"
                onClick={() => setDomainFilter("all")}
              >
                All ({machines.length})
              </Button>
              {domains.map((domain) => (
                <Button
                  key={domain.id}
                  type="button"
                  size="sm"
                  variant={
                    effectiveDomainFilter === domain.id ? "default" : "outline"
                  }
                  className="h-7 px-2.5 text-xs"
                  onClick={() => setDomainFilter(domain.id)}
                >
                  {domain.label} ({domain.machines.length})
                </Button>
              ))}
            </div>

            <div className="overflow-x-auto rounded-lg border border-border/70">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-muted/50 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr className="border-b border-border/70">
                    <th scope="col" className="px-3 py-2.5 font-medium">
                      Simulation
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-medium">
                      Category
                    </th>
                    <th
                      scope="col"
                      className="hidden px-3 py-2.5 font-medium md:table-cell"
                    >
                      Hero Metric
                    </th>
                    <th
                      scope="col"
                      className="hidden px-3 py-2.5 font-medium lg:table-cell"
                    >
                      Stress / Chaos Scenario
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right font-medium">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredMachines.map((machine) => {
                    const CategoryIcon = getCategoryIcon(machine.category)
                    return <tr
                      key={machine.id}
                      className="transition-colors hover:bg-muted/35"
                    >
                      <td className="min-w-[210px] px-3 py-2.5">
                        <div className="font-semibold text-foreground">
                          {machine.name}
                        </div>
                        <div className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                          {machine.tagline}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        <Badge variant="secondary" className="gap-1.5 font-mono text-[10px]">
                          <CategoryIcon className="size-3" aria-hidden="true" />
                          {machine.category}
                        </Badge>
                      </td>
                      <td className="hidden whitespace-nowrap px-3 py-2.5 font-mono text-[11px] md:table-cell">
                        <span className="font-semibold text-foreground">
                          {machine.heroMetric.initial} {machine.heroMetric.unit}
                        </span>
                        <span className="ml-1.5 text-muted-foreground">
                          ({machine.heroMetric.label})
                        </span>
                      </td>
                      <td className="hidden max-w-[240px] truncate px-3 py-2.5 text-[11px] text-muted-foreground lg:table-cell">
                        {machine.breakScenario.title}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => {
                            playMechanicalClick()
                            onSelectMachine(machine)
                          }}
                          className="cursor-pointer gap-1 font-mono text-[11px]"
                        >
                          <span>Launch</span>
                          <ArrowUpRight className="size-3" />
                        </Button>
                      </td>
                    </tr>
                  })}
                  {filteredMachines.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-xs text-muted-foreground"
                      >
                        No simulations matched your filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
