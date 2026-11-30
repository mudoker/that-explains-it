import * as React from "react"
import {
  Play,
  Pause,
  RotateCcw,
  Scissors,
  Layers,
  Sparkles,
  Eye,
  Info,
  Wrench,
  AlertTriangle,
  Box,
  Flame,
  ArrowLeft,
} from "lucide-react"
import type { MachineDefinition, ViewMode } from "@/types/machine"
import { MechanismCanvas } from "./MechanismCanvas"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { toast } from "sonner"
import { playMechanicalClick, playModeSwitch, playFailureWarning } from "@/lib/audio"

interface MechanismStageProps {
  machine: MachineDefinition
  onNavigateHome?: () => void
}

export function MechanismStage({ machine, onNavigateHome }: MechanismStageProps) {
  const [viewMode, setViewMode] = React.useState<ViewMode>("solid")
  const [isPaused, setIsPaused] = React.useState(false)
  const [speedMultiplier, setSpeedMultiplier] = React.useState(1.0)
  const [isBroken, setIsBroken] = React.useState(false)

  // Solver inputs state initialized from machine defaults
  const [inputs, setInputs] = React.useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {}
    machine.inputs.forEach((inp) => {
      initial[inp.id] = inp.defaultVal
    })
    return initial
  })

  // Compute live hero metric
  const computedHero = machine.heroMetric.compute(inputs, isBroken)

  const handleInputChange = (id: string, val: number) => {
    setInputs((prev) => ({ ...prev, [id]: val }))
  }

  const handleTriggerBreak = () => {
    if (isBroken) {
      playMechanicalClick()
      setIsBroken(false)
      toast.success("Mechanism reset", {
        description: "Operating state restored to normal nominal tolerances.",
      })
    } else {
      playFailureWarning()
      setIsBroken(true)
      toast.error(machine.breakScenario.title, {
        description: machine.breakScenario.consequence,
      })
    }
  }

  return (
    <div className="relative flex h-[calc(100vh-4rem)] w-full flex-col overflow-hidden bg-background">
      {/* Stage Header Overlay */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between p-4 sm:p-6">
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-border/60 bg-background/70 p-3.5 apple-glass shadow-xs">
          {onNavigateHome && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onNavigateHome}
              className="size-8 shrink-0"
              aria-label="Back to mechanism catalog"
            >
              <ArrowLeft className="size-4" />
            </Button>
          )}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs uppercase tracking-wider">
                {machine.category}
              </Badge>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="font-mono text-xs text-muted-foreground">{machine.dimensions.scale}</span>
            </div>
            <h1 className="text-lg font-semibold tracking-tight sm:text-xl">{machine.name}</h1>
            <p className="max-w-md text-xs text-muted-foreground line-clamp-1">{machine.tagline}</p>
          </div>
        </div>

        {/* View Mode Toolbar */}
        <div className="pointer-events-auto flex items-center gap-1 rounded-2xl border border-border/60 bg-background/70 p-1.5 apple-glass shadow-xs">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={viewMode === "solid" ? "default" : "ghost"}
                size="sm"
                onClick={() => {
                  playModeSwitch()
                  setViewMode("solid")
                }}
                className="gap-1.5 text-xs"
              >
                <Box className="size-3.5" />
                <span className="hidden sm:inline">Solid</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Full PBR Surface with studio illumination</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={viewMode === "cutaway" ? "default" : "ghost"}
                size="sm"
                onClick={() => {
                  playModeSwitch()
                  setViewMode("cutaway")
                }}
                className="gap-1.5 text-xs"
              >
                <Scissors className="size-3.5" />
                <span className="hidden sm:inline">Cutaway</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Section planes revealing core rotating elements</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={viewMode === "exploded" ? "default" : "ghost"}
                size="sm"
                onClick={() => {
                  playModeSwitch()
                  setViewMode("exploded")
                }}
                className="gap-1.5 text-xs"
              >
                <Layers className="size-3.5" />
                <span className="hidden sm:inline">Exploded</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Disassemble parts along assembly axes</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={viewMode === "xray" ? "default" : "ghost"}
                size="sm"
                onClick={() => {
                  playModeSwitch()
                  setViewMode("xray")
                }}
                className="gap-1.5 text-xs"
              >
                <Eye className="size-3.5" />
                <span className="hidden sm:inline">X-Ray</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Translucent outer casings for internal visibility</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* 3D WebGL Canvas Layer */}
      <div className="relative flex-1">
        <MechanismCanvas
          machine={machine}
          viewMode={viewMode}
          inputs={inputs}
          isBroken={isBroken}
          isPaused={isPaused}
          speedMultiplier={speedMultiplier}
        />
      </div>

      {/* Left Hero Telemetry HUD */}
      <div className="pointer-events-none absolute bottom-24 left-4 z-20 sm:bottom-8 sm:left-6">
        <div className="pointer-events-auto flex flex-col gap-2 rounded-2xl border border-border/60 bg-background/70 p-4 apple-glass shadow-md sm:min-w-72">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {machine.heroMetric.label}
            </span>
            <Badge
              variant={computedHero.isWarning ? "destructive" : "secondary"}
              className="gap-1 font-mono text-[11px]"
            >
              {computedHero.isWarning ? <AlertTriangle className="size-3" /> : <Sparkles className="size-3" />}
              {computedHero.state}
            </Badge>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
              {computedHero.formatted}
            </span>
            <span className="font-serif text-lg italic text-muted-foreground sm:text-xl">
              {machine.heroMetric.unit}
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className={`h-full transition-all duration-300 ${
                computedHero.isWarning ? "bg-destructive" : "bg-primary"
              }`}
              style={{
                width: `${Math.min(100, Math.max(0, (computedHero.value / machine.heroMetric.max) * 100))}%`,
              }}
            />
          </div>

          <p className="font-mono text-xs text-muted-foreground">{computedHero.subText}</p>
        </div>
      </div>

      {/* Right Controls & Info Triggers */}
      <div className="pointer-events-none absolute top-24 right-4 z-20 flex flex-col gap-2 sm:right-6">
        {/* Parts & Bill of Materials Drawer */}
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="pointer-events-auto gap-2 bg-background/85 backdrop-blur-md shadow-xs"
            >
              <Wrench className="size-4" />
              <span className="hidden sm:inline">Parts & Assembly</span>
              <Badge variant="secondary" className="size-5 rounded-full p-0 flex items-center justify-center text-[10px]">
                {machine.parts.length}
              </Badge>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
            <SheetHeader>
              <SheetTitle>{machine.name} Assembly</SheetTitle>
              <SheetDescription>
                Full bill of materials, alloys, and physical specifications.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-6 flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted/50 p-3 text-xs">
                <div>
                  <span className="text-muted-foreground">Length / Span:</span>{" "}
                  <span className="font-mono font-medium">{machine.dimensions.length}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Dry Weight:</span>{" "}
                  <span className="font-mono font-medium">{machine.dimensions.weight}</span>
                </div>
                {machine.dimensions.diameter && (
                  <div>
                    <span className="text-muted-foreground">Diameter:</span>{" "}
                    <span className="font-mono font-medium">{machine.dimensions.diameter}</span>
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground">Rated Point:</span>{" "}
                  <span className="font-medium text-[11px]">{machine.operatingPoint}</span>
                </div>
              </div>

              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-2">
                Subsystems & Components
              </h4>

              <div className="flex flex-col gap-2">
                {machine.parts.map((part) => (
                  <div
                    key={part.id}
                    className="flex flex-col gap-1 rounded-md border bg-card p-2.5 text-xs shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{part.name}</span>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        x{part.count}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span>{part.material}</span>
                      {part.massKg !== undefined && (
                        <span className="font-mono text-[11px]">{part.massKg} kg</span>
                      )}
                    </div>
                    <span className="text-[11px] text-muted-foreground/80">{part.role}</span>
                  </div>
                ))}
              </div>
            </div>
          </SheetContent>
        </Sheet>

        {/* Physics & Equations Drawer */}
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="pointer-events-auto gap-2 bg-background/85 backdrop-blur-md shadow-xs"
            >
              <Info className="size-4" />
              <span className="hidden sm:inline">Equations & Solver</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Physics & Solver Equations</SheetTitle>
              <SheetDescription>
                Real governing mathematical relations evaluated on every tick.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-6 flex flex-col gap-4">
              {machine.equations.map((eq, i) => (
                <div key={i} className="flex flex-col gap-1.5 rounded-lg border bg-card p-3 shadow-2xs">
                  <span className="font-medium text-xs">{eq.name}</span>
                  <div className="rounded bg-muted/80 p-2 font-mono text-xs text-foreground overflow-x-auto">
                    {eq.formula}
                  </div>
                  <p className="text-xs text-muted-foreground">{eq.description}</p>
                </div>
              ))}

              <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs">
                <h5 className="font-semibold text-amber-600 dark:text-amber-400">Failure Consequence Model</h5>
                <p className="mt-1 text-muted-foreground">{machine.breakScenario.solverImpact}</p>
              </div>
            </div>
          </SheetContent>
        </Sheet>

        {/* Break Test Button */}
        <Button
          variant={isBroken ? "destructive" : "outline"}
          size="sm"
          onClick={handleTriggerBreak}
          className="pointer-events-auto gap-2 bg-background/85 backdrop-blur-md shadow-xs"
        >
          {isBroken ? <RotateCcw className="size-4" /> : <Flame className="size-4" />}
          <span>{isBroken ? "Reset Failure" : "Simulate Break"}</span>
        </Button>
      </div>

      {/* Bottom Interactive Solver Controls */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
        <div className="pointer-events-auto flex flex-wrap items-center gap-4 rounded-2xl border border-border/60 bg-background/75 p-3 apple-glass shadow-lg sm:px-6">
          {/* Pause / Play */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsPaused(!isPaused)}
            className="size-8"
            aria-label={isPaused ? "Play mechanism simulation" : "Pause mechanism simulation"}
          >
            {isPaused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </Button>

          {/* Speed Presets */}
          <div className="flex items-center gap-1 rounded-lg border bg-muted/40 p-1">
            {[0.5, 1.0, 2.0].map((spd) => (
              <Button
                key={spd}
                variant={speedMultiplier === spd ? "default" : "ghost"}
                size="sm"
                onClick={() => setSpeedMultiplier(spd)}
                className="h-6 px-2 text-[11px]"
              >
                {spd}x
              </Button>
            ))}
          </div>

          <div className="hidden h-5 w-px bg-border sm:block" />

          {/* Dynamic Slider Inputs from Machine Definition */}
          {machine.inputs.map((inp) => (
            <div key={inp.id} className="flex items-center gap-3 min-w-48 sm:min-w-56">
              <span className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                {inp.label}:
              </span>
              <div className="flex-1">
                <Slider
                  min={inp.min}
                  max={inp.max}
                  step={inp.step}
                  value={[inputs[inp.id] ?? inp.defaultVal]}
                  onValueChange={(vals) => handleInputChange(inp.id, vals[0])}
                  disabled={isBroken}
                />
              </div>
              <span className="font-mono text-xs font-semibold w-12 text-right">
                {inputs[inp.id] ?? inp.defaultVal} {inp.unit}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
