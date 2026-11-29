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
  Sparkles,
  Network,
  Brain,
  Database,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
  const [activeDomainFilter, setActiveDomainFilter] = React.useState<string>("all")

  const activeMachine = MACHINES[selectedMachineIndex] ?? MACHINES[0]

  const handleLaunchMachine = (m: MachineDefinition) => {
    playMechanicalClick()
    onSelectMachine(m)
  }

  const filteredMachines = React.useMemo(() => {
    if (activeDomainFilter === "all") return MACHINES
    if (activeDomainFilter === "machines") {
      return MACHINES.filter((m) =>
        ["Aerospace", "Horology", "Biomedical", "Automotive", "Hydraulics", "Robotics"].includes(m.category)
      )
    }
    if (activeDomainFilter === "ai") {
      return MACHINES.filter((m) => m.category === "Deep Learning")
    }
    if (activeDomainFilter === "systems") {
      return MACHINES.filter((m) => m.category === "Distributed Systems")
    }
    return MACHINES
  }, [activeDomainFilter])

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
                EXPLAINER LAB
              </Badge>
            </div>
            <span className="text-[10px] text-muted-foreground hidden sm:block">
              Interactive Systems, AI, Protocols & Mechanics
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
            3D Studio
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
            href="#standards"
            className="hover:text-foreground transition-colors"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById("standards")?.scrollIntoView({ behavior: "smooth" })
            }}
          >
            Disciplines
          </a>
          <a
            href="#physics"
            className="hover:text-foreground transition-colors"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById("physics")?.scrollIntoView({ behavior: "smooth" })
            }}
          >
            Physics & Solvers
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
              INTERACTIVE EXPLAINER MATRIX • BROWSER-NATIVE • REAL 3D SOLVER
            </span>
          </div>

          {/* Multi-Domain Explainer Headline */}
          <div className="apple-display text-4xl sm:text-6xl lg:text-7xl font-extrabold max-w-4xl tracking-tight leading-[1.08]">
            <span className="block mb-2">Understand Anything at</span>
            <TextGenerateEffect
              words="Physical Reality & Architectural Depth"
              className="apple-display text-4xl sm:text-6xl lg:text-7xl font-extrabold bg-linear-to-r from-foreground via-foreground/90 to-primary/80 bg-clip-text text-transparent"
            />
          </div>

          {/* Subtitle */}
          <p className="mt-6 max-w-3xl text-base sm:text-lg text-muted-foreground font-normal leading-relaxed">
            From aerospace turbofans and mechanical watch escapements to Transformer attention matrices, distributed consensus, and network protocols. True interactive 3D simulations, real governing equations, and zero hand-waving.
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
              Enter Interactive Workbench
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
              Inspect 3D Explainer
              <ArrowRight className="size-4" />
            </Button>
          </div>

          {/* KPI Specs Strip */}
          <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-6 w-full max-w-4xl border border-border/60 py-6 text-left apple-glass bg-background/50 rounded-2xl px-6 sm:px-8 shadow-sm">
            <div>
              <div className="font-mono text-2xl font-bold tracking-tight text-foreground">1:1 Scale</div>
              <div className="text-xs text-muted-foreground mt-0.5">Real Dimensional Precision</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tracking-tight text-foreground">PBR Optics</div>
              <div className="text-xs text-muted-foreground mt-0.5">Studio Materials & Lights</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tracking-tight text-foreground">RK4 ODE</div>
              <div className="text-xs text-muted-foreground mt-0.5">Continuous Dynamic Solvers</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tracking-tight text-foreground">4 View Modes</div>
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
              Interactive 3D Simulation Inside Unibody Hardware
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base mt-3">
              Deconstruct mechanisms, architectures, and algorithms in full 3D. Toggle volumetric cross-sections, explode internal components, or track governing mathematical equations.
            </p>
          </div>

          {/* Topic Selection Bar for the MacBook Display across Physical and Computational domains */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {MACHINES.map((m, idx) => (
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
                {m.category === "Deep Learning" ? (
                  <Brain className="size-3.5 text-emerald-400" />
                ) : m.category === "Distributed Systems" ? (
                  <Network className="size-3.5 text-amber-400" />
                ) : (
                  <Box className="size-3.5 text-primary" />
                )}
                {m.shortName}
              </Button>
            ))}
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
                  inputs={{ throttle: 80, bypass: 10, rpm: 1800, seqLen: 4096, nodes: 5 }}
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

      {/* 4. Open Engineering Standards & True Client Engine Section */}
      <section id="standards" className="py-24 border-b relative bg-linear-to-b from-muted/15 via-background to-background overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: True Technical Metrics */}
            <div className="lg:col-span-5 flex flex-col space-y-6">
              <div>
                <Badge variant="outline" className="mb-3 font-mono text-xs border-primary/40 text-primary">
                  <GlobeIcon className="size-3 mr-1" /> OPEN ENGINEERING STANDARDS
                </Badge>
                <h2 className="apple-display text-3xl sm:text-4xl font-bold tracking-tight">
                  Explaining the Principles Powering Our Modern World
                </h2>
                <p className="text-muted-foreground text-sm sm:text-base mt-3 leading-relaxed">
                  Bridging mechanical engineering, distributed consensus, neural architectures, and internet protocols through interactive browser-native simulation.
                </p>
              </div>

              {/* 100% TRUE Client-Side Architectural Metrics Grid */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl border border-border/60 bg-card/60 p-4 shadow-xs backdrop-blur-xs">
                  <div className="flex items-center gap-2 text-primary text-xs font-mono mb-1">
                    <Activity className="size-3.5" />
                    <span>CLIENT ENGINE</span>
                  </div>
                  <div className="font-mono text-2xl font-bold tracking-tight">WebGL2</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Zero server streaming needed</div>
                </div>

                <div className="rounded-xl border border-border/60 bg-card/60 p-4 shadow-xs backdrop-blur-xs">
                  <div className="flex items-center gap-2 text-primary text-xs font-mono mb-1">
                    <Zap className="size-3.5" />
                    <span>NUMERICAL SOLVER</span>
                  </div>
                  <div className="font-mono text-2xl font-bold tracking-tight">RK4 ODE</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">In-browser continuous math</div>
                </div>

                <div className="rounded-xl border border-border/60 bg-card/60 p-4 shadow-xs backdrop-blur-xs">
                  <div className="flex items-center gap-2 text-primary text-xs font-mono mb-1">
                    <Volume2 className="size-3.5" />
                    <span>AUDIO SYNTHESIS</span>
                  </div>
                  <div className="font-mono text-2xl font-bold tracking-tight">Web Audio</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Dynamic procedural acoustics</div>
                </div>

                <div className="rounded-xl border border-border/60 bg-card/60 p-4 shadow-xs backdrop-blur-xs">
                  <div className="flex items-center gap-2 text-primary text-xs font-mono mb-1">
                    <Layers className="size-3.5" />
                    <span>DISCIPLINES</span>
                  </div>
                  <div className="font-mono text-2xl font-bold tracking-tight">6 Fields</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Machines, AI, Systems & Net</div>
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
                  <Compass className="size-4" />
                  Explore All Topics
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
                  Drag to rotate global knowledge standards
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
              Deep Comprehension Matrix
            </Badge>
            <h2 className="apple-display text-3xl sm:text-4xl font-bold tracking-tight">
              Engineered for Complete Technical Clarity
            </h2>
            <p className="text-muted-foreground text-sm mt-2">
              Every explainer is built from real physics equations, RFC network protocol frames, or distributed state machine logic.
            </p>
          </div>

          {/* Bento Grid: 6 Comprehensive Capabilities with Generous Apple-Grade Padding */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Bento Card 1: Volumetric CSG Cutaways */}
            <Card3D className="size-full p-6 sm:p-7 flex flex-col justify-between">
              <BorderBeam size={180} duration={14} delay={0} colorFrom="#38bdf8" colorTo="#818cf8" />
              <div className="flex flex-col gap-3.5">
                <div className="size-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
                  <Scissors className="size-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground tracking-tight">Solid Volumetric Cutaways</h3>
                  <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                    Clean section caps with technical cross-hatch lines cut open housings to expose spinning blisks, pistons, and internal flows.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div className="rounded-xl bg-muted/60 p-3 font-mono text-[11px] border border-border/50 text-foreground/90 shadow-2xs">
                  Plane: n · x + d ≤ 0 • Solid Caps • Zero Hollow Shells
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Components are closed mathematical solids, preventing paper-thin visual artifacts.
                </p>
              </div>
            </Card3D>

            {/* Bento Card 2: RK4 Numerical Integration */}
            <Card3D className="size-full p-6 sm:p-7 flex flex-col justify-between">
              <BorderBeam size={180} duration={14} delay={3} colorFrom="#a855f7" colorTo="#ec4899" />
              <div className="flex flex-col gap-3.5">
                <div className="size-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
                  <Binary className="size-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground tracking-tight">Runge-Kutta 4th Order Solvers</h3>
                  <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                    Continuous numerical integration calculating real-time momentum thrust, fluid perfusion, and gear backlash.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div className="rounded-xl bg-muted/60 p-3 font-mono text-[11px] border border-border/50 text-foreground/90 shadow-2xs">
                  dω/dt = I⁻¹(τ - ω × Iω) • Adaptive Δt Step
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Telemetry values are computed dynamically on each animation frame with physical constants.
                </p>
              </div>
            </Card3D>

            {/* Bento Card 3: Computed Failure Scenarios */}
            <Card3D className="size-full p-6 sm:p-7 flex flex-col justify-between">
              <BorderBeam size={180} duration={14} delay={6} colorFrom="#f97316" colorTo="#ef4444" />
              <div className="flex flex-col gap-3.5">
                <div className="size-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
                  <Flame className="size-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground tracking-tight">Dynamic Failure Simulation</h3>
                  <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                    Simulate exact failure modes: fan blade off, cavitation surge, magnetic decoupling, or network partitions.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div className="rounded-xl bg-muted/60 p-3 font-mono text-[11px] border border-border/50 text-foreground/90 shadow-2xs">
                  Imbalance: 450 kN • Ballistic Shroud • Auto-Decouple
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Observe the calculated chain reaction and containment ring stresses under catastrophic overload.
                </p>
              </div>
            </Card3D>

            {/* Bento Card 4: Physically Based Studio Radiometry */}
            <Card3D className="size-full p-6 sm:p-7 flex flex-col justify-between">
              <div className="flex flex-col gap-3.5">
                <div className="size-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
                  <Sparkles className="size-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground tracking-tight">Studio PBR Photometry</h3>
                  <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                    Titanium alloys, synthetic sapphire crystals, DLC diamond coatings, and composites rendered with physical BRDFs.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div className="rounded-xl bg-muted/60 p-3 font-mono text-[11px] border border-border/50 text-foreground/90 shadow-2xs">
                  Cook-Torrance BRDF • GGX Microfacets • Fresnel Dielectrics
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Subtle rim lights and multi-point studio lighting isolate internal geometry.
                </p>
              </div>
            </Card3D>

            {/* Bento Card 5: Micron-Precision CAD Geometry */}
            <Card3D className="size-full p-6 sm:p-7 flex flex-col justify-between">
              <div className="flex flex-col gap-3.5">
                <div className="size-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
                  <Scale className="size-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground tracking-tight">Manufactured Micron Tolerances</h3>
                  <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                    Modeled to ISO 286 dimensional standards with genuine gear pitch diameters, backlash clearances, and eccentric journals.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div className="rounded-xl bg-muted/60 p-3 font-mono text-[11px] border border-border/50 text-foreground/90 shadow-2xs">
                  ISO 286-1: h6/g5 Tolerance • ±0.005mm Backlash Fit
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Components interlock seamlessly without polygonal overlap or intersecting meshes.
                </p>
              </div>
            </Card3D>

            {/* Bento Card 6: Synthesized Mechanical Audio */}
            <Card3D className="size-full p-6 sm:p-7 flex flex-col justify-between">
              <div className="flex flex-col gap-3.5">
                <div className="size-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
                  <Volume2 className="size-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground tracking-tight">Dynamic Acoustic Synthesizer</h3>
                  <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                    Native Web Audio API acoustic synthesis generating realistic escapement clicks, hydraulic hums, and turbine whines.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div className="rounded-xl bg-muted/60 p-3 font-mono text-[11px] border border-border/50 text-foreground/90 shadow-2xs">
                  Web Audio API • RPM Harmonic Tracking • FM Synthesis
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Sound dynamically tracks engine throttle and rotational velocity in real-time.
                </p>
              </div>
            </Card3D>
          </div>
        </div>
      </section>

      {/* 6. Multi-Disciplinary Topics Catalog Showcase */}
      <section id="mechanisms" className="py-24 bg-muted/20 relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <Badge variant="outline" className="mb-2 font-mono text-xs">
                Available Interactive Topics
              </Badge>
              <h2 className="apple-display text-3xl sm:text-4xl font-bold tracking-tight">
                Explore Explainer Modules ({filteredMachines.length})
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                Aerospace turbofans, high horology tourbillons, Transformer neural attention, and Raft consensus clusters.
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

          {/* Discipline Filters */}
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {[
              { id: "all", label: "All Disciplines", icon: Layers },
              { id: "machines", label: "Physical Machines", icon: Box },
              { id: "ai", label: "AI & Deep Learning", icon: Brain },
              { id: "systems", label: "Distributed Systems", icon: Database },
            ].map((tab) => {
              const Icon = tab.icon
              return (
                <Button
                  key={tab.id}
                  variant={activeDomainFilter === tab.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    playMechanicalClick()
                    setActiveDomainFilter(tab.id)
                  }}
                  className="h-8 text-xs font-mono gap-1.5 apple-press"
                >
                  <Icon className="size-3.5" />
                  {tab.label}
                </Button>
              )
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMachines.map((machine) => (
              <Card3D
                key={machine.id}
                onClick={() => handleLaunchMachine(machine)}
                className="group relative flex flex-col justify-between overflow-hidden cursor-pointer p-6 sm:p-7 rounded-2xl"
              >
                <div className="flex flex-col gap-3.5">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      {machine.category}
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground">{machine.dimensions.scale}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold group-hover:text-primary transition-colors tracking-tight">
                      {machine.name}
                    </h3>
                    <p className="line-clamp-2 text-xs text-muted-foreground mt-1.5 leading-relaxed">
                      {machine.tagline}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-4 mt-6">
                  <div className="flex items-baseline justify-between rounded-xl bg-muted/50 p-3 border border-border/40">
                    <span className="text-xs text-muted-foreground">{machine.heroMetric.label}</span>
                    <span className="font-mono text-sm font-semibold text-foreground">
                      {machine.heroMetric.initial} {machine.heroMetric.unit}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border/50">
                    <span>{machine.parts.length} Assembly Components</span>
                    <span className="flex items-center gap-1 font-medium text-primary group-hover:translate-x-0.5 transition-transform">
                      Inspect Stage
                      <ArrowRight className="size-3.5" />
                    </span>
                  </div>
                </div>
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
              Surface-Level Diagram vs That Explains It
            </h2>
            <p className="text-muted-foreground text-sm mt-2">
              Why true 3D spatial models and governing equations deliver deeper understanding.
            </p>
          </div>

          <div className="rounded-2xl border border-border/60 overflow-hidden bg-card/60 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-border/60 bg-muted/40">
                    <th className="p-4 font-semibold text-foreground">Capability</th>
                    <th className="p-4 font-semibold text-muted-foreground">Generic 2D / Baked Diagram</th>
                    <th className="p-4 font-semibold text-primary">That Explains It Interactive Matrix</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  <tr>
                    <td className="p-4 font-semibold text-foreground">Geometric Dimensions</td>
                    <td className="p-4 text-muted-foreground">Arbitrary unit scales, unverified decorative shapes</td>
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
                    <td className="p-4 text-muted-foreground">Static looping GIF or non-interactive video</td>
                    <td className="p-4 text-foreground font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5 text-emerald-500" />
                      Continuous Runge-Kutta 4th Order Physics Solvers
                    </td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-foreground">Material Shading</td>
                    <td className="p-4 text-muted-foreground">Unlit flat colors or basic Phong shading</td>
                    <td className="p-4 text-foreground font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5 text-emerald-500" />
                      PBR Studio Optics (Titanium, Sapphire, DLC, Carbon)
                    </td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-foreground">Dynamic Failure Modes</td>
                    <td className="p-4 text-muted-foreground">None (mechanism operates in an ideal vacuum)</td>
                    <td className="p-4 text-foreground font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5 text-emerald-500" />
                      Dynamic Stress Simulation (Blade Off, Cavitation)
                    </td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-foreground">Acoustic Feedback</td>
                    <td className="p-4 text-muted-foreground">Silent or repetitive stock audio loops</td>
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

      {/* 8. Futuristic Call To Action Banner */}
      <section className="py-20 relative overflow-hidden bg-muted/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl relative z-10 text-center">
          <div className="relative rounded-3xl border border-primary/30 bg-card/80 p-8 sm:p-12 shadow-2xl backdrop-blur-md overflow-hidden">
            <BorderBeam size={300} duration={12} delay={0} colorFrom="#38bdf8" colorTo="#818cf8" />

            <Badge variant="outline" className="mb-4 font-mono text-xs border-primary/40 text-primary">
              <Zap className="size-3 mr-1" /> IMMEDIATE ACCESS
            </Badge>

            <h2 className="apple-display text-3xl sm:text-5xl font-extrabold tracking-tight">
              Ready to Demystify Complex Systems?
            </h2>

            <p className="mt-4 max-w-xl mx-auto text-sm sm:text-base text-muted-foreground">
              Launch our interactive 3D workbench to inspect internal assemblies, test failure limits, and understand governing formulas.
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
                <span>CLIENT ENGINE: ONLINE • WEBGL2 & WEB AUDIO READY</span>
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
                3D Studio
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
                href="#standards"
                className="hover:text-foreground transition-colors"
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById("standards")?.scrollIntoView({ behavior: "smooth" })
                }}
              >
                Disciplines
              </a>
              <a
                href="#physics"
                className="hover:text-foreground transition-colors"
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById("physics")?.scrollIntoView({ behavior: "smooth" })
                }}
              >
                Physics & Solvers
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
              © 2026 That Explains It — The Interactive Technical Explainer Platform.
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
