import * as React from "react"
import { ArrowUpRight, BookOpen, Cpu, Network } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { groupMachinesByDomain } from "@/data/domains"
import type { MachineDefinition } from "@/types/machine"
import { playMechanicalClick } from "@/lib/audio"

interface WebsiteDiagramsProps {
  machines: MachineDefinition[]
  onSelectMachine: (machine: MachineDefinition) => void
}

interface ExperienceNodeInfo {
  id: string
  step: string
  title: string
  subtitle: string
  detail: string
  badge: string
}

export function WebsiteDiagrams({
  machines,
  onSelectMachine,
}: WebsiteDiagramsProps) {
  const [selectedNodeId, setSelectedNodeId] = React.useState<string>("solver")
  const [selectedMachineId, setSelectedMachineId] = React.useState<string | null>(
    () => machines[0]?.id ?? null
  )

  const domains = React.useMemo(
    () => groupMachinesByDomain(machines),
    [machines]
  )

  // Always resolve against live machines list so deletions/edits reflect immediately
  const selectedMachinePreview = React.useMemo(() => {
    if (machines.length === 0) return null
    return (
      machines.find((m) => m.id === selectedMachineId) ?? machines[0] ?? null
    )
  }, [machines, selectedMachineId])

  const learningFlowNodes: ExperienceNodeInfo[] = React.useMemo(() => {
    const totalInputs = machines.reduce((acc, m) => acc + m.inputs.length, 0)
    const totalEquations = machines.reduce(
      (acc, m) => acc + m.equations.length,
      0
    )
    const totalParts = machines.reduce((acc, m) => acc + m.parts.length, 0)

    return [
      {
        id: "explore",
        step: "01 · DISCOVER",
        title: "Choose a Mechanism",
        subtitle: `${domains.length} Engineering ${domains.length === 1 ? "Discipline" : "Disciplines"}`,
        detail:
          "Browse interactive models automatically grouped by engineering discipline across the catalog.",
        badge: `${machines.length} ${machines.length === 1 ? "Model" : "Models"}`,
      },
      {
        id: "controls",
        step: "02 · EXPERIMENT",
        title: "Tune Live Parameters",
        subtitle: "Sliders & Stress Injection",
        detail:
          "Adjust physical and algorithmic inputs in real time—or inject fault & chaos scenarios to watch systems respond.",
        badge: `${totalInputs} Live Controls`,
      },
      {
        id: "solver",
        step: "03 · COMPUTE",
        title: "Real-Time Physics Solver",
        subtitle: "Governing Equations @ 60 Hz",
        detail:
          "Every movement and KPI readout is computed directly from each model's live governing equations.",
        badge: `${totalEquations} Equations`,
      },
      {
        id: "viewport",
        step: "04 · INSPECT",
        title: "3D Interactive Stage",
        subtitle: "Solid · Cutaway · Exploded · X-Ray",
        detail:
          "Switch inspection modes seamlessly, scrub cycle angles, and highlight individual sub-assemblies in 3D.",
        badge: `${totalParts} Parts`,
      },
      {
        id: "manual",
        step: "05 · MASTER",
        title: "Textbook Folio & Quiz",
        subtitle: "Derivations, Diagrams & BOM",
        detail:
          "Cross-reference live 3D motion against illustrated manual chapters, cycle plots, bills of materials, and quizzes.",
        badge: "Interactive Manual",
      },
    ]
  }, [machines, domains.length])

  const selectedNode =
    learningFlowNodes.find((n) => n.id === selectedNodeId) ??
    learningFlowNodes[0]

  // Dynamic SVG dimensions so added/removed models or domains never clip or leave dead space
  const taxonomyLayout = React.useMemo(() => {
    const colCount = Math.max(1, domains.length)
    const svgWidth = Math.max(900, colCount * 220 + 40)
    const colSpacing = (svgWidth - 40) / colCount
    const maxItems = Math.max(1, ...domains.map((d) => d.machines.length))
    const svgHeight = Math.max(240, 152 + maxItems * 42 + 18)

    const positionedDomains = domains.map((domain, idx) => ({
      ...domain,
      centerX: 20 + colSpacing * (idx + 0.5),
    }))

    return { svgWidth, svgHeight, positionedDomains }
  }, [domains])

  return (
    <Card className="overflow-hidden border-border/80">
      <CardHeader className="flex flex-col gap-2 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <Network className="size-4 text-primary" />
            <span>Interactive Learning &amp; Domain Maps</span>
          </CardTitle>
          <CardDescription className="text-xs">
            Automatically updates as models are added or removed. Click any node in the domain map to inspect or launch it.
          </CardDescription>
        </div>
        <Badge variant="outline" className="w-fit font-mono text-[10px]">
          Live Catalog Map · {machines.length} Models
        </Badge>
      </CardHeader>

      <CardContent className="pt-0">
        <Tabs defaultValue="taxonomy" className="w-full">
          <TabsList className="mb-4 grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="taxonomy" className="gap-1.5 text-xs">
              <Cpu className="size-3.5" />
              <span>Domain Taxonomy</span>
            </TabsTrigger>
            <TabsTrigger value="experience" className="gap-1.5 text-xs">
              <BookOpen className="size-3.5" />
              <span>How It Works</span>
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Fully Dynamic Domain Taxonomy Map */}
          <TabsContent value="taxonomy" className="space-y-4">
            {domains.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-10 text-center text-xs text-muted-foreground">
                No models are currently registered in the simulation catalog.
              </div>
            ) : (
              <>
                <div className="overflow-x-auto rounded-xl border border-border/70 bg-muted/25 p-3 sm:p-4">
                  <svg
                    viewBox={`0 0 ${taxonomyLayout.svgWidth} ${taxonomyLayout.svgHeight}`}
                    className="block h-auto w-full min-w-[680px]"
                    role="img"
                    aria-label="That Explains It dynamic simulation domain taxonomy map"
                  >
                    {/* Root Platform Hub */}
                    <g
                      transform={`translate(${taxonomyLayout.svgWidth / 2 - 120}, 16)`}
                    >
                      <rect
                        width="240"
                        height="44"
                        rx="10"
                        className="fill-primary stroke-primary"
                      />
                      <text
                        x="120"
                        y="27"
                        textAnchor="middle"
                        className="fill-primary-foreground font-mono text-[11.5px] font-semibold"
                      >
                        THAT EXPLAINS IT · {machines.length} MODELS
                      </text>
                    </g>

                    {taxonomyLayout.positionedDomains.map((cluster) => (
                      <g key={cluster.id}>
                        <path
                          d={`M ${taxonomyLayout.svgWidth / 2} 60 C ${taxonomyLayout.svgWidth / 2} 86, ${cluster.centerX} 76, ${cluster.centerX} 102`}
                          fill="none"
                          stroke={cluster.color}
                          strokeOpacity="0.6"
                          strokeWidth="1.75"
                        />

                        <g transform={`translate(${cluster.centerX - 82}, 102)`}>
                          <rect
                            width="164"
                            height="34"
                            rx="8"
                            className="fill-card"
                            stroke={cluster.color}
                            strokeWidth="1.5"
                          />
                          <circle cx="16" cy="17" r="4" fill={cluster.color} />
                          <text
                            x="28"
                            y="21"
                            className="fill-foreground text-[11.5px] font-semibold"
                          >
                            {cluster.label.length > 15
                              ? `${cluster.label.slice(0, 14)}…`
                              : cluster.label}
                          </text>
                          <text
                            x="152"
                            y="21"
                            textAnchor="end"
                            className="fill-muted-foreground font-mono text-[10px]"
                          >
                            {cluster.machines.length}
                          </text>
                        </g>

                        {cluster.machines.map((machine, idx) => {
                          const y = 152 + idx * 42
                          const isSelected =
                            selectedMachinePreview?.id === machine.id

                          return (
                            <g key={machine.id}>
                              <path
                                d={`M ${cluster.centerX - 66} 136 L ${cluster.centerX - 66} ${y + 16} L ${cluster.centerX - 52} ${y + 16}`}
                                fill="none"
                                stroke={cluster.color}
                                strokeOpacity="0.45"
                                strokeWidth="1.25"
                              />
                              <g
                                transform={`translate(${cluster.centerX - 52}, ${y})`}
                                className="cursor-pointer"
                                onClick={() => {
                                  playMechanicalClick()
                                  setSelectedMachineId(machine.id)
                                }}
                              >
                                <rect
                                  width="174"
                                  height="32"
                                  rx="7"
                                  className={`transition-colors ${
                                    isSelected
                                      ? "fill-primary/12 stroke-primary"
                                      : "fill-card stroke-border hover:stroke-primary/60"
                                  }`}
                                  strokeWidth={isSelected ? 1.75 : 1}
                                />
                                <text
                                  x="10"
                                  y="20"
                                  className="fill-foreground text-[11px] font-medium"
                                >
                                  {machine.shortName.length > 22
                                    ? `${machine.shortName.slice(0, 21)}…`
                                    : machine.shortName}
                                </text>
                              </g>
                            </g>
                          )
                        })}
                      </g>
                    ))}
                  </svg>
                </div>

                {/* Selected Mechanism Launch Bar */}
                {selectedMachinePreview && (
                  <div className="flex flex-col justify-between gap-3 rounded-lg border border-border/70 bg-card p-3.5 sm:flex-row sm:items-center">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="secondary"
                          className="font-mono text-[10px]"
                        >
                          {selectedMachinePreview.category}
                        </Badge>
                        <span className="truncate text-sm font-semibold">
                          {selectedMachinePreview.name}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {selectedMachinePreview.tagline} —{" "}
                        {selectedMachinePreview.parts.length} parts ·{" "}
                        {selectedMachinePreview.equations.length} equations ·{" "}
                        {selectedMachinePreview.heroMetric.label}:{" "}
                        <span className="font-mono font-medium text-foreground">
                          {selectedMachinePreview.heroMetric.initial}{" "}
                          {selectedMachinePreview.heroMetric.unit}
                        </span>
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      className="shrink-0 cursor-pointer gap-1.5 text-xs"
                      onClick={() => {
                        playMechanicalClick()
                        onSelectMachine(selectedMachinePreview)
                      }}
                    >
                      <span>Open 3D Stage</span>
                      <ArrowUpRight className="size-3.5" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </TabsContent>

          {/* TAB 2: Interactive Learning Experience Flow */}
          <TabsContent value="experience" className="space-y-4">
            <div className="overflow-x-auto rounded-xl border border-border/70 bg-muted/25 p-3 sm:p-4">
              <svg
                viewBox="0 0 900 210"
                className="block h-auto w-full min-w-[680px]"
                role="img"
                aria-label="Interactive learning workflow diagram"
              >
                <defs>
                  <marker
                    id="learn-arrow"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path
                      d="M 0 1 L 10 5 L 0 9 z"
                      className="fill-muted-foreground/70"
                    />
                  </marker>
                  <pattern
                    id="learn-grid"
                    width="24"
                    height="24"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle
                      cx="1"
                      cy="1"
                      r="0.8"
                      className="fill-muted-foreground/20"
                    />
                  </pattern>
                </defs>

                <rect width="900" height="210" rx="10" fill="url(#learn-grid)" />

                {learningFlowNodes.map((node, index) => {
                  const x = 18 + index * 176
                  const isSelected = selectedNodeId === node.id
                  return (
                    <g key={node.id}>
                      {index < learningFlowNodes.length - 1 && (
                        <path
                          d={`M ${x + 158} 105 L ${x + 174} 105`}
                          fill="none"
                          strokeWidth="1.75"
                          markerEnd="url(#learn-arrow)"
                          className="stroke-primary/70"
                        />
                      )}
                      <g
                        transform={`translate(${x}, 56)`}
                        className="cursor-pointer"
                        onClick={() => {
                          playMechanicalClick()
                          setSelectedNodeId(node.id)
                        }}
                      >
                        <rect
                          width="156"
                          height="98"
                          rx="10"
                          className={`transition-colors ${
                            isSelected
                              ? "fill-primary/12 stroke-primary"
                              : "fill-card stroke-border hover:stroke-primary/60"
                          }`}
                          strokeWidth={isSelected ? 2 : 1.25}
                        />
                        <text
                          x="12"
                          y="24"
                          className="fill-muted-foreground font-mono text-[9px] uppercase"
                        >
                          {node.step}
                        </text>
                        <text
                          x="12"
                          y="48"
                          className="fill-foreground text-[12px] font-semibold"
                        >
                          {node.title}
                        </text>
                        <text
                          x="12"
                          y="66"
                          className="fill-muted-foreground font-mono text-[9.5px]"
                        >
                          {node.subtitle.slice(0, 22)}
                        </text>
                        <rect
                          x="12"
                          y="75"
                          width="112"
                          height="15"
                          rx="4"
                          className="fill-muted/70"
                        />
                        <text
                          x="18"
                          y="85.5"
                          className="fill-foreground font-mono text-[8.5px]"
                        >
                          {node.badge}
                        </text>
                      </g>
                    </g>
                  )
                })}
              </svg>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-lg border border-border/70 bg-card p-3.5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {selectedNode.step}
                  </Badge>
                  <span className="text-sm font-semibold">
                    {selectedNode.title}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {selectedNode.detail}
                </p>
              </div>
              <Badge variant="outline" className="shrink-0 font-mono text-[11px]">
                {selectedNode.badge}
              </Badge>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
