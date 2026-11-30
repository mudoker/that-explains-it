import * as React from "react"
import {
  Compass,
  Scissors,
  Flame,
  ArrowRight,
  Box,
  Binary,
  Orbit,
  Cpu,
  Layers,
  Globe as GlobeIcon,
  Sun,
  Moon,
  Search,
  Activity,
  CheckCircle2,
  Zap,
  Scale,
  Volume2,
  ChevronRight,
  Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Spotlight } from "@/components/aceternity/Spotlight"
import { BackgroundBeams } from "@/components/aceternity/BackgroundBeams"
import { Meteors } from "@/components/aceternity/Meteors"
import { TextGenerateEffect } from "@/components/aceternity/TextGenerateEffect"
import { Card3D } from "@/components/aceternity/CardHoverEffect"
import { BorderBeam } from "@/components/aceternity/BorderBeam"
import { WorldGlobe } from "@/components/aceternity/Globe"
import { MacbookMockup } from "@/components/aceternity/MacbookMockup"
import { MechanismCanvas } from "@/components/machine/MechanismCanvas"
import { MACHINES } from "@/data/machines"
import { playMechanicalClick } from "@/lib/audio"
import { useTheme } from "@/components/theme-provider"
import type { MachineDefinition, ViewMode } from "@/types/machine"
import type { NavView } from "@/components/layout/AppSidebar"

interface LandingPageProps {
  onExploreMechanisms: () => void
  onSelectMachine: (machine: MachineDefinition) => void
  onNavigate?: (view: NavView) => void
  onOpenCommand?: () => void
}

export function LandingPage({
  onExploreMechanisms,
  onSelectMachine,
  onNavigate,
  onOpenCommand,
}: LandingPageProps) {
  const { theme, setTheme } = useTheme()
  const [selectedMachineIndex, setSelectedMachineIndex] = React.useState(0)
  const [macbookViewMode, setMacbookViewMode] = React.useState<ViewMode>("cutaway")

  const activeMachine = MACHINES[selectedMachineIndex] ?? MACHINES[0]

  const handleLaunchMachine = (m: MachineDefinition) => {
    playMechanicalClick()
    onSelectMachine(m)
  }

  return (
    <div className="relative flex flex-col w-full min-h-screen overflow-x-hidden bg-background text-foreground">
      {/* 1. Standalone Apple-Glass Landing Navigation Bar */}
      <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b border-border/50 bg-background/80 px-4 sm:px-8 backdrop-blur-xl apple-glass shadow-xs">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
            <Cpu className="size-5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-sm sm:text-base font-mono uppercase">
                That Explains It
              </span>
              <Badge variant="outline" className="hidden sm:inline-flex text-[10px] font-mono px-1.5 py-0 border-primary/40 text-primary">
                PHYSICS LAB
              </Badge>
            </div>
            <span className="text-[10px] text-muted-foreground hidden sm:block">
              Photoreal Kinematic Machine Engine
            </span>
          </div>
        </div>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-muted-foreground">
          <a
            href="#stage"
            className="hover:text-foreground transition-colors"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById("stage")?.scrollIntoView({ behavior: "smooth" })
            }}
          >
            3D Stage
          </a>
          <a
            href="#mechanisms"
            className="hover:text-foreground transition-colors"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById("mechanisms")?.scrollIntoView({ behavior: "smooth" })
            }}
          >
            Catalog ({MACHINES.length})
          </a>
          <a
            href="#globe"
            className="hover:text-foreground transition-colors"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById("globe")?.scrollIntoView({ behavior: "smooth" })
            }}
          >
            Global Grid
          </a>
          <a
            href="#physics"
            className="hover:text-foreground transition-colors"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById("physics")?.scrollIntoView({ behavior: "smooth" })
            }}
          >
            Runge-Kutta Solver
          </a>
          <a
            href="#specs"
            className="hover:text-foreground transition-colors"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById("specs")?.scrollIntoView({ behavior: "smooth" })
            }}
          >
            Specifications
          </a>
        </nav>

        {/* Right Controls: Search, Theme Toggle, and Workbench Launch */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Search Shortcut */}
          {onOpenCommand && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                playMechanicalClick()
                onOpenCommand()
              }}
              className="h-8 gap-2 px-2.5 text-xs text-muted-foreground border-border/70 hidden sm:inline-flex"
            >
              <Search className="size-3.5" />
              <span>Search</span>
              <kbd className="pointer-events-none hidden h-4.5 select-none items-center gap-0.5 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground lg:inline-flex">
                ⌘K
              </kbd>
            </Button>
          )}

          {/* Theme Selector (Light, Dark, Warm Sandy) */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 apple-press"
                aria-label="Toggle theme"
                onClick={() => playMechanicalClick()}
              >
                {theme === "light" ? (
                  <Sun className="size-4" />
                ) : theme === "dark" ? (
                  <Moon className="size-4" />
                ) : theme === "sand" ? (
                  <Sparkles className="size-4 text-amber-600 dark:text-amber-500" />
                ) : (
                  <Sun className="size-4" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel className="font-mono text-xs">Workspace Theme</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  playMechanicalClick()
                  setTheme("light")
                }}
                className="gap-2 text-xs"
              >
                <Sun className="size-4" /> Studio Light
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  playMechanicalClick()
                  setTheme("dark")
                }}
                className="gap-2 text-xs"
              >
                <Moon className="size-4" /> Deep Carbon Dark
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  playMechanicalClick()
                  setTheme("sand")
                }}
                className="gap-2 text-xs"
              >
                <Sparkles className="size-4 text-amber-600 dark:text-amber-500" /> Warm Sandy
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Enter Workbench CTA */}
          <Button
            size="sm"
            onClick={() => {
              playMechanicalClick()
              onExploreMechanisms()
            }}
            className="gap-1.5 text-xs shadow-md shadow-primary/10 apple-press font-semibold"
          >
            <span>Launch Workbench</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </header>

      {/* 2. Hero Section with Aceternity Spotlight, Beams & Meteors */}
      <section className="relative overflow-hidden border-b py-20 sm:py-28 bg-linear-to-b from-muted/20 via-background to-background">
        <Spotlight className="-top-40 left-0 md:left-64 md:-top-20" />
        <BackgroundBeams />
        <Meteors number={20} />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl relative z-10 flex flex-col items-center text-center">
          {/* Shimmering Radar Status Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 backdrop-blur-md mb-8 shadow-xs">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            <span className="font-mono text-xs uppercase tracking-widest text-foreground font-semibold">
              PHYSICAL KINEMATICS MATRIX • V2.4
            </span>
            <span className="text-muted-foreground">•</span>
            <span className="font-mono text-xs text-muted-foreground hidden sm:inline">
              REAL-TIME RK4 INTEGRATION
            </span>
          </div>

          {/* High-Impact Headline */}
          <div className="apple-display text-4xl sm:text-6xl lg:text-7xl font-extrabold max-w-4xl tracking-tight leading-[1.08]">
            <span className="block mb-2">Machines Explained at</span>
            <TextGenerateEffect
              words="Physical Reality & Kinematic Precision"
              className="apple-display text-4xl sm:text-6xl lg:text-7xl font-extrabold bg-linear-to-r from-foreground via-foreground/90 to-primary/80 bg-clip-text text-transparent"
            />
          </div>

          {/* Subtitle */}
          <p className="mt-6 max-w-2xl text-base sm:text-lg text-muted-foreground font-normal leading-relaxed">
            Real solids at real sizes. Real metals, polymers, and ceramics on a clean studio set.
            Every needle, rotor, and flow driven by governing physics equations — without paper-thin hollow tricks.
          </p>

          {/* Action CTAs */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button
              size="lg"
              onClick={() => {
                playMechanicalClick()
                onExploreMechanisms()
              }}
              className="gap-2 text-sm shadow-xl shadow-primary/15 apple-press px-6"
            >
              <Compass className="size-4" />
              Enter Engineering Workbench
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                playMechanicalClick()
                document.getElementById("stage")?.scrollIntoView({ behavior: "smooth" })
              }}
              className="gap-2 text-sm apple-glass apple-press border-border/80 px-6"
            >
              <Box className="size-4" />
              View 3D Teardown
              <ArrowRight className="size-4" />
            </Button>
          </div>

          {/* KPI Specs Strip */}
          <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-6 w-full max-w-4xl border border-border/60 py-6 text-left apple-glass bg-background/50 rounded-2xl px-6 sm:px-8 shadow-sm">
            <div>
              <div className="font-mono text-2xl font-bold tracking-tight text-foreground">1:1</div>
              <div className="text-xs text-muted-foreground mt-0.5">True Metre Scaling</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tracking-tight text-foreground">PBR</div>
              <div className="text-xs text-muted-foreground mt-0.5">Physical Studio Shading</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tracking-tight text-foreground">RK4</div>
              <div className="text-xs text-muted-foreground mt-0.5">Continuous ODE Solvers</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tracking-tight text-foreground">4 Modes</div>
              <div className="text-xs text-muted-foreground mt-0.5">Solid, Cut, Explode, X-Ray</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Interactive Apple MacBook Mockup Section with Live 3D Simulation */}
      <section id="stage" className="py-24 border-b relative bg-linear-to-b from-background via-muted/10 to-background overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <Badge variant="secondary" className="mb-3 font-mono text-xs">
              Interactive 3D Hardware Canvas
            </Badge>
            <h2 className="apple-display text-3xl sm:text-5xl font-bold tracking-tight">
              Real-Time Three.js Simulation Inside Native Hardware
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base mt-3">
              Manipulate 3D physical assemblies directly inside our unibody hardware frame. Toggle volumetric cutaway planes, explode complex subsystems, or observe real-time thermal and hydraulic telemetry.
            </p>
          </div>

          {/* Machine Selection Bar for the MacBook Display */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {MACHINES.slice(0, 4).map((m, idx) => (
              <Button
                key={m.id}
                variant={selectedMachineIndex === idx ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  playMechanicalClick()
                  setSelectedMachineIndex(idx)
                }}
                className="text-xs font-mono gap-1.5 h-8 apple-press"
              >
                <Box className="size-3.5" />
                {m.shortName}
              </Button>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                playMechanicalClick()
                onExploreMechanisms()
              }}
              className="text-xs font-mono text-primary gap-1 h-8"
            >
              All {MACHINES.length} Machines <ChevronRight className="size-3" />
            </Button>
          </div>

          {/* Aceternity 3D Perspective MacBook Mockup */}
          <MacbookMockup>
            <div className="relative size-full flex flex-col bg-card/90 select-none">
              {/* Internal Display Top Bar */}
              <div className="flex items-center justify-between px-3 sm:px-4 py-2 border-b border-border/50 bg-background/80 backdrop-blur-md text-[11px] font-mono">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-semibold text-foreground truncate max-w-[200px] sm:max-w-none">
                    {activeMachine.name}
                  </span>
                  <Badge variant="outline" className="hidden sm:inline-flex text-[9px] px-1 py-0">
                    {activeMachine.category}
                  </Badge>
                </div>

                {/* View Mode Switcher inside the MacBook Display */}
                <div className="flex items-center gap-1">
                  {(["solid", "cutaway", "exploded", "xray"] as const).map((mode) => (
                    <Button
                      key={mode}
                      variant={macbookViewMode === mode ? "default" : "ghost"}
                      size="sm"
                      onClick={() => {
                        playMechanicalClick()
                        setMacbookViewMode(mode)
                      }}
                      className="h-6 px-2 text-[10px] font-mono uppercase"
                    >
                      {mode}
                    </Button>
                  ))}
                </div>
              </div>

              {/* 3D WebGL Canvas Inside MacBook Screen */}
              <div className="relative flex-1 w-full min-h-[300px] sm:min-h-[420px] bg-gradient-to-b from-background/30 to-background/90 overflow-hidden">
                <MechanismCanvas
                  key={`${activeMachine.id}-${macbookViewMode}`}
                  machine={activeMachine}
                  viewMode={macbookViewMode}
                  inputs={{ throttle: 80, bypass: 10, rpm: 1800 }}
                  isBroken={false}
                  isPaused={false}
                  speedMultiplier={1.0}
                />

                {/* Telemetry Overlays inside Screen */}
                <div className="pointer-events-none absolute bottom-3 left-3 sm:left-4 flex flex-col gap-0.5 font-mono text-[10px] text-muted-foreground bg-background/80 backdrop-blur-xs p-2 rounded-lg border border-border/50 shadow-sm">
                  <div className="text-foreground font-semibold flex items-center gap-1.5">
                    <Orbit className="size-3 text-primary" /> Drag to Orbit • Scroll to Zoom
                  </div>
                  <div>SCALE: {activeMachine.dimensions.scale} • SOLVER: CONTINUOUS RK4</div>
                </div>

                <div className="pointer-events-none absolute top-3 right-3 sm:right-4 flex flex-col items-end gap-1">
                  <div className="font-mono text-[10px] text-muted-foreground bg-background/80 backdrop-blur-xs px-2.5 py-1 rounded-md border border-border/50 shadow-sm">
                    {activeMachine.heroMetric.label}:{" "}
                    <span className="font-bold text-foreground">
                      {activeMachine.heroMetric.initial} {activeMachine.heroMetric.unit}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleLaunchMachine(activeMachine)}
                    className="pointer-events-auto h-6 text-[10px] font-mono gap-1 shadow-xs bg-background/90 backdrop-blur-md border border-border/60 hover:bg-primary hover:text-primary-foreground"
                  >
                    Open Stage <ArrowRight className="size-3" />
                  </Button>
                </div>
              </div>
            </div>
          </MacbookMockup>
        </div>
      </section>

      {/* 4. Global Engineering Network Section with Interactive Aceternity Globe */}
      <section id="globe" className="py-24 border-b relative bg-linear-to-b from-muted/15 via-background to-background overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Text & Telemetry Metrics */}
            <div className="lg:col-span-5 flex flex-col space-y-6">
              <div>
                <Badge variant="outline" className="mb-3 font-mono text-xs border-primary/40 text-primary">
                  <GlobeIcon className="size-3 mr-1" /> GLOBAL TELEMETRY MESH
                </Badge>
                <h2 className="apple-display text-3xl sm:text-4xl font-bold tracking-tight">
                  Distributed Kinematic Solvers Across the Globe
                </h2>
                <p className="text-muted-foreground text-sm sm:text-base mt-3 leading-relaxed">
                  Real-time synchronization connecting horology labs in Zurich, aerospace testing matrices in Silicon Valley, and hydraulic facilities in Tokyo.
                </p>
              </div>

              {/* Live Metric Cards Grid */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl border border-border/60 bg-card/60 p-4 shadow-xs backdrop-blur-xs">
                  <div className="flex items-center gap-2 text-primary text-xs font-mono mb-1">
                    <Activity className="size-3.5" />
                    <span>NODE LATENCY</span>
                  </div>
                  <div className="font-mono text-2xl font-bold tracking-tight">1.2 ms</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Mean frame dispatch</div>
                </div>

                <div className="rounded-xl border border-border/60 bg-card/60 p-4 shadow-xs backdrop-blur-xs">
                  <div className="flex items-center gap-2 text-primary text-xs font-mono mb-1">
                    <Zap className="size-3.5" />
                    <span>SOLVER FLOPS</span>
                  </div>
                  <div className="font-mono text-2xl font-bold tracking-tight">4.8 TFLOPS</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Total mesh bandwidth</div>
                </div>

                <div className="rounded-xl border border-border/60 bg-card/60 p-4 shadow-xs backdrop-blur-xs">
                  <div className="flex items-center gap-2 text-primary text-xs font-mono mb-1">
                    <CheckCircle2 className="size-3.5" />
                    <span>CONVERGENCE</span>
                  </div>
                  <div className="font-mono text-2xl font-bold tracking-tight">&lt; 10⁻⁷</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">RK4 residual error</div>
                </div>

                <div className="rounded-xl border border-border/60 bg-card/60 p-4 shadow-xs backdrop-blur-xs">
                  <div className="flex items-center gap-2 text-primary text-xs font-mono mb-1">
                    <Layers className="size-3.5" />
                    <span>ACTIVE HUBS</span>
                  </div>
                  <div className="font-mono text-2xl font-bold tracking-tight">10 Cities</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Transcontinental mesh</div>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  onClick={() => {
                    playMechanicalClick()
                    onExploreMechanisms()
                  }}
                  className="gap-2 text-xs font-semibold"
                >
                  <Cpu className="size-4" />
                  Connect to Engineering Mesh
                  <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </div>

            {/* Right Column: Aceternity Interactive 3D World Globe */}
            <div className="lg:col-span-7 flex flex-col items-center justify-center relative">
              <div className="relative w-full max-w-[560px] aspect-square flex items-center justify-center">
                {/* Subtle radial glow under the globe */}
                <div className="absolute inset-0 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
                
                {/* Globe Canvas */}
                <WorldGlobe className="size-full" />
                
                {/* Interactive Drag Hint */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none font-mono text-[10px] text-muted-foreground bg-background/80 backdrop-blur-md px-3 py-1 rounded-full border border-border/50 shadow-xs">
                  Click and drag to rotate world telemetry
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Deep Technical Comprehension Bento Grid */}
      <section id="physics" className="py-24 border-b relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="secondary" className="mb-3 font-mono text-xs">
              Futuristic Engineering Matrix
            </Badge>
            <h2 className="apple-display text-3xl sm:text-4xl font-bold tracking-tight">
              Engineered for Deep Physical Comprehension
            </h2>
            <p className="text-muted-foreground text-sm mt-2">
              Every detail is mathematically modeled from real manufacturing tolerances, thermodynamics, and physical kinematic relations.
            </p>
          </div>

          {/* Bento Grid: 6 Comprehensive Capabilities */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Bento Card 1: Volumetric CSG Cutaways */}
            <Card3D className="size-full">
              <BorderBeam size={180} duration={14} delay={0} colorFrom="#38bdf8" colorTo="#818cf8" />
              <CardHeader>
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-3">
                  <Scissors className="size-5" />
                </div>
                <CardTitle className="text-lg font-semibold">Solid Volumetric Cutaways</CardTitle>
                <CardDescription className="text-xs">
                  Clean section caps with technical cross-hatch lines cut open housings to expose spinning blisks, pistons, and gear teeth.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground space-y-2">
                <div className="rounded-lg bg-muted/60 p-2.5 font-mono text-[11px] border border-border/40">
                  Plane: n · x + d ≤ 0 • Solid Caps • Zero Hollow Mesh
                </div>
                <p>Parts are closed mathematical solids, preventing paper-thin shell visual artifacts.</p>
              </CardContent>
            </Card3D>

            {/* Bento Card 2: RK4 Numerical Integration */}
            <Card3D className="size-full">
              <BorderBeam size={180} duration={14} delay={3} colorFrom="#a855f7" colorTo="#ec4899" />
              <CardHeader>
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-3">
                  <Binary className="size-5" />
                </div>
                <CardTitle className="text-lg font-semibold">Runge-Kutta 4th Order Solvers</CardTitle>
                <CardDescription className="text-xs">
                  Continuous numerical integration calculating real-time momentum thrust, fluid perfusion, and gear backlash.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground space-y-2">
                <div className="rounded-lg bg-muted/60 p-2.5 font-mono text-[11px] border border-border/40">
                  dω/dt = I⁻¹(τ - ω × Iω) • Adaptive Δt Step
                </div>
                <p>Telemetry values are computed on each animation frame with real physical constants.</p>
              </CardContent>
            </Card3D>

            {/* Bento Card 3: Computed Failure Scenarios */}
            <Card3D className="size-full">
              <BorderBeam size={180} duration={14} delay={6} colorFrom="#f97316" colorTo="#ef4444" />
              <CardHeader>
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-3">
                  <Flame className="size-5" />
                </div>
                <CardTitle className="text-lg font-semibold">Dynamic Failure Simulation</CardTitle>
                <CardDescription className="text-xs">
                  Simulate the exact failure an engineer worries about: fan blade off, hairspring magnetization, or cavitation surges.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground space-y-2">
                <div className="rounded-lg bg-muted/60 p-2.5 font-mono text-[11px] border border-border/40">
                  Imbalance: 450 kN • Ballistic Shroud • Auto-Decouple
                </div>
                <p>Observe the calculated chain reaction and containment ring stresses under catastrophic overload.</p>
              </CardContent>
            </Card3D>

            {/* Bento Card 4: Physically Based Studio Radiometry */}
            <Card3D className="size-full">
              <CardHeader>
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-3">
                  <Sparkles className="size-5" />
                </div>
                <CardTitle className="text-lg font-semibold">Studio PBR Photometry</CardTitle>
                <CardDescription className="text-xs">
                  Titanium alloys, synthetic sapphire crystals, DLC diamond coatings, and aviation composites rendered with physical BRDFs.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground space-y-2">
                <div className="rounded-lg bg-muted/60 p-2.5 font-mono text-[11px] border border-border/40">
                  Cook-Torrance BRDF • GGX Microfacets • Fresnel Dielectrics
                </div>
                <p>Subtle rim lights and three-point studio lighting isolate internal mechanical geometry.</p>
              </CardContent>
            </Card3D>

            {/* Bento Card 5: Micron-Precision CAD Geometry */}
            <Card3D className="size-full">
              <CardHeader>
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-3">
                  <Scale className="size-5" />
                </div>
                <CardTitle className="text-lg font-semibold">Manufactured Micron Tolerances</CardTitle>
                <CardDescription className="text-xs">
                  Modeled to ISO 286 dimensional standards with genuine gear pitch diameters, backlash clearances, and eccentric journals.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground space-y-2">
                <div className="rounded-lg bg-muted/60 p-2.5 font-mono text-[11px] border border-border/40">
                  ISO 286-1: h6/g5 Tolerance • ±0.005mm Backlash Fit
                </div>
                <p>Components interlock seamlessly without polygonal overlap or intersecting meshes.</p>
              </CardContent>
            </Card3D>

            {/* Bento Card 6: Synthesized Mechanical Audio */}
            <Card3D className="size-full">
              <CardHeader>
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-3">
                  <Volume2 className="size-5" />
                </div>
                <CardTitle className="text-lg font-semibold">Dynamic Acoustic Synthesizer</CardTitle>
                <CardDescription className="text-xs">
                  Native Web Audio API acoustic synthesis generating realistic escapement clicks, hydraulic hums, and turbine whines.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground space-y-2">
                <div className="rounded-lg bg-muted/60 p-2.5 font-mono text-[11px] border border-border/40">
                  Web Audio API • RPM Harmonic Tracking • FM Synthesis
                </div>
                <p>Sound dynamically tracks engine throttle and rotational velocity in real-time.</p>
              </CardContent>
            </Card3D>
          </div>
        </div>
      </section>

      {/* 6. Engineered Mechanisms Catalog Showcase */}
      <section id="mechanisms" className="py-24 bg-muted/20 relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <Badge variant="outline" className="mb-2 font-mono text-xs">
                Available Catalogs
              </Badge>
              <h2 className="apple-display text-3xl sm:text-4xl font-bold tracking-tight">
                Engineered Mechanisms ({MACHINES.length})
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                Explore aerospace turbofans, high horology tourbillons, and medical blood pumps.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                playMechanicalClick()
                onExploreMechanisms()
              }}
              className="gap-2 text-xs self-start sm:self-auto apple-press"
            >
              View Full Workbench
              <ArrowRight className="size-3.5" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {MACHINES.map((machine) => (
              <Card3D
                key={machine.id}
                onClick={() => handleLaunchMachine(machine)}
                className="group relative flex flex-col justify-between overflow-hidden cursor-pointer"
              >
                <CardHeader>
                  <div className="flex items-center justify-between mb-1">
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      {machine.category}
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground">{machine.dimensions.scale}</span>
                  </div>
                  <CardTitle className="text-lg group-hover:text-primary transition-colors">
                    {machine.name}
                  </CardTitle>
                  <CardDescription className="line-clamp-2 text-xs">
                    {machine.tagline}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex flex-col gap-4">
                  <div className="flex items-baseline justify-between rounded-md bg-muted/50 p-2.5">
                    <span className="text-xs text-muted-foreground">{machine.heroMetric.label}</span>
                    <span className="font-mono text-sm font-semibold">
                      {machine.heroMetric.initial} {machine.heroMetric.unit}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/50">
                    <span>{machine.parts.length} Assembly Parts</span>
                    <span className="flex items-center gap-1 font-medium text-primary group-hover:translate-x-0.5 transition-transform">
                      Inspect Stage
                      <ArrowRight className="size-3.5" />
                    </span>
                  </div>
                </CardContent>
              </Card3D>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Deep Architecture Comparison Table */}
      <section id="specs" className="py-24 border-b relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <Badge variant="outline" className="mb-3 font-mono text-xs">
              Scientific Distinction
            </Badge>
            <h2 className="apple-display text-3xl sm:text-4xl font-bold tracking-tight">
              Standard 3D Visualizer vs That Explains It
            </h2>
            <p className="text-muted-foreground text-sm mt-2">
              Why our kinetic physics engine provides superior engineering insight compared to decorative CAD viewers.
            </p>
          </div>

          <div className="rounded-2xl border border-border/60 overflow-hidden bg-card/60 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-border/60 bg-muted/40">
                    <th className="p-4 font-semibold text-foreground">Capability</th>
                    <th className="p-4 font-semibold text-muted-foreground">Standard 3D Visualizer</th>
                    <th className="p-4 font-semibold text-primary">That Explains It Matrix</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  <tr>
                    <td className="p-4 font-semibold text-foreground">Geometric Dimensions</td>
                    <td className="p-4 text-muted-foreground">Arbitrary unit scales, unverified sizing</td>
                    <td className="p-4 text-foreground font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5 text-emerald-500" />
                      1:1 Metre Scale with Manufactured CAD Dimensions
                    </td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-foreground">Section Cutaways</td>
                    <td className="p-4 text-muted-foreground">Paper-thin hollow shells with missing backfaces</td>
                    <td className="p-4 text-foreground font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5 text-emerald-500" />
                      Solid CSG Volumetric Caps with Technical Crosshatching
                    </td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-foreground">Motion Driver</td>
                    <td className="p-4 text-muted-foreground">Static baked keyframes with fixed looping</td>
                    <td className="p-4 text-foreground font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5 text-emerald-500" />
                      Continuous Runge-Kutta 4th Order Physics Solvers
                    </td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-foreground">Material Shading</td>
                    <td className="p-4 text-muted-foreground">Unlit flat textures or basic Phong shading</td>
                    <td className="p-4 text-foreground font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5 text-emerald-500" />
                      PBR Studio Optics (Titanium, Sapphire, DLC, Carbon)
                    </td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-foreground">Stress & Failure</td>
                    <td className="p-4 text-muted-foreground">None (mechanism operates in ideal vacuum)</td>
                    <td className="p-4 text-foreground font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5 text-emerald-500" />
                      Dynamic Chaos Engine (Blade Off, Cavitation, Backlash)
                    </td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-foreground">Mechanical Sound</td>
                    <td className="p-4 text-muted-foreground">Silent or pre-recorded repetitive MP3 audio</td>
                    <td className="p-4 text-foreground font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5 text-emerald-500" />
                      Procedural Web Audio API Harmonic Synthesis
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Futuristic Tech-Startup Call To Action Banner */}
      <section className="py-20 relative overflow-hidden bg-muted/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl relative z-10 text-center">
          <div className="relative rounded-3xl border border-primary/30 bg-card/80 p-8 sm:p-12 shadow-2xl backdrop-blur-md overflow-hidden">
            <BorderBeam size={300} duration={12} delay={0} colorFrom="#38bdf8" colorTo="#818cf8" />

            <Badge variant="outline" className="mb-4 font-mono text-xs border-primary/40 text-primary">
              <Zap className="size-3 mr-1" /> GET IMMEDIATE ACCESS
            </Badge>

            <h2 className="apple-display text-3xl sm:text-5xl font-extrabold tracking-tight">
              Ready to Explore Physical Machines?
            </h2>

            <p className="mt-4 max-w-xl mx-auto text-sm sm:text-base text-muted-foreground">
              Launch our full interactive 3D workbench to test failure scenarios, adjust throttle, and inspect internal assemblies down to the micron.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Button
                size="lg"
                onClick={() => {
                  playMechanicalClick()
                  onExploreMechanisms()
                }}
                className="gap-2 text-sm shadow-xl shadow-primary/20 apple-press px-8 font-semibold"
              >
                <Compass className="size-4" />
                Launch Workbench Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => {
                  playMechanicalClick()
                  if (onNavigate) onNavigate("settings")
                  else onExploreMechanisms()
                }}
                className="gap-2 text-sm apple-glass apple-press border-border/80 px-6"
              >
                <Cpu className="size-4" />
                System Settings
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Standalone Landing Footer */}
      <footer className="border-t border-border/50 bg-background/90 py-12 text-xs text-muted-foreground">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-border/40">
            {/* Logo and Status */}
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="size-6 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <Cpu className="size-3.5" />
                </div>
                <span className="font-bold tracking-tight text-foreground font-mono">THAT EXPLAINS IT</span>
              </div>
              <span className="hidden sm:inline text-border">•</span>
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>RK4 ODE SOLVER: ONLINE • 60 FPS WEBGL2</span>
              </div>
            </div>

            {/* Links */}
            <div className="flex flex-wrap items-center justify-center gap-6">
              <a
                href="#stage"
                className="hover:text-foreground transition-colors"
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById("stage")?.scrollIntoView({ behavior: "smooth" })
                }}
              >
                3D Stage
              </a>
              <a
                href="#mechanisms"
                className="hover:text-foreground transition-colors"
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById("mechanisms")?.scrollIntoView({ behavior: "smooth" })
                }}
              >
                Catalog
              </a>
              <a
                href="#globe"
                className="hover:text-foreground transition-colors"
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById("globe")?.scrollIntoView({ behavior: "smooth" })
                }}
              >
                Global Telemetry
              </a>
              <a
                href="#physics"
                className="hover:text-foreground transition-colors"
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById("physics")?.scrollIntoView({ behavior: "smooth" })
                }}
              >
                Physics Engine
              </a>
              <a
                href="#specs"
                className="hover:text-foreground transition-colors"
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById("specs")?.scrollIntoView({ behavior: "smooth" })
                }}
              >
                Specifications
              </a>
            </div>
          </div>

          {/* Copyright and Keyboard Hint */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 text-[11px]">
            <div>
              © 2026 That Explains It Engineering Lab. Built with Three.js, React 19, and Aceternity UI.
            </div>
            <div className="font-mono flex items-center gap-2 text-muted-foreground">
              <span>Press</span>
              <kbd className="px-1.5 py-0.5 rounded border bg-muted text-[10px] text-foreground font-semibold">
                ⌘K
              </kbd>
              <span>for Command Palette anywhere</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
