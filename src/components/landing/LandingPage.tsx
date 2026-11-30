import * as React from "react"
import {
  Compass,
  Scissors,
  Flame,
  ArrowRight,
  Box,
  Binary,
  Orbit,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Spotlight } from "@/components/aceternity/Spotlight"
import { BackgroundBeams } from "@/components/aceternity/BackgroundBeams"
import { Meteors } from "@/components/aceternity/Meteors"
import { TextGenerateEffect } from "@/components/aceternity/TextGenerateEffect"
import { Card3D } from "@/components/aceternity/CardHoverEffect"
import { BorderBeam } from "@/components/aceternity/BorderBeam"
import { MechanismCanvas } from "@/components/machine/MechanismCanvas"
import { MACHINES } from "@/data/machines"
import { playMechanicalClick } from "@/lib/audio"
import type { MachineDefinition } from "@/types/machine"

interface LandingPageProps {
  onExploreMechanisms: () => void
  onSelectMachine: (machine: MachineDefinition) => void
}

export function LandingPage({ onExploreMechanisms, onSelectMachine }: LandingPageProps) {
  const previewMachine = MACHINES[0] // GE9X Turbofan Engine
  const [heroMode, setHeroMode] = React.useState<"solid" | "cutaway" | "exploded">("cutaway")

  return (
    <div className="flex flex-col w-full min-h-[calc(100vh-4rem)] overflow-hidden">
      {/* Hero Section with Aceternity Spotlight & Beams */}
      <section className="relative overflow-hidden border-b py-16 md:py-28 bg-linear-to-b from-muted/25 via-background to-background">
        <Spotlight className="-top-40 left-0 md:left-64 md:-top-20" />
        <BackgroundBeams />
        <Meteors number={18} />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl relative z-10 flex flex-col items-center text-center">
          {/* Futuristic Shimmering Radar Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 backdrop-blur-md mb-8 shadow-xs">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            <span className="font-mono text-xs uppercase tracking-widest text-foreground font-semibold">
              ENGINEERING SIMULATION MATRIX • V1.0
            </span>
            <span className="text-muted-foreground">•</span>
            <span className="font-mono text-xs text-muted-foreground hidden sm:inline">
              REAL 3D SOLVER
            </span>
          </div>

          {/* Headline with Negative Tracking Typography */}
          <div className="apple-display text-4xl sm:text-6xl lg:text-7xl font-extrabold max-w-4xl tracking-tight">
            <span className="block mb-2">Machines Explained at</span>
            <TextGenerateEffect
              words="Physical Reality & Kinematic Precision"
              className="apple-display text-4xl sm:text-6xl lg:text-7xl font-extrabold bg-linear-to-r from-foreground via-foreground/90 to-primary/80 bg-clip-text text-transparent"
            />
          </div>

          <p className="mt-6 max-w-2xl text-base sm:text-lg text-muted-foreground font-normal leading-relaxed">
            Real solids at real sizes. Real metals, polymers, and ceramics on a clean studio set.
            Every needle, rotor, and flow driven by governing physics equations.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button
              size="lg"
              onClick={() => {
                playMechanicalClick()
                onExploreMechanisms()
              }}
              className="gap-2 text-sm shadow-lg shadow-primary/10 apple-press"
            >
              <Compass className="size-4" />
              Explore All Mechanisms
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                playMechanicalClick()
                onSelectMachine(previewMachine)
              }}
              className="gap-2 text-sm apple-glass apple-press border-border/70"
            >
              <Box className="size-4" />
              Launch GE9X Stage
              <ArrowRight className="size-4" />
            </Button>
          </div>

          {/* Interactive Floating 3D Holostage Preview inside Landing Hero */}
          <div className="mt-14 w-full max-w-4xl relative rounded-3xl border border-border/80 bg-card/60 p-2 shadow-2xl backdrop-blur-md overflow-hidden group">
            <BorderBeam size={280} duration={12} delay={0} colorFrom="#38bdf8" colorTo="#818cf8" />

            {/* Stage HUD Top Bar */}
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/50 text-xs font-mono text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold text-foreground">LIVE STAGE: {previewMachine.name}</span>
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline">1:1 SCALE METRE MODEL</span>
              </div>

              {/* View Mode Switcher in Preview */}
              <div className="flex items-center gap-1">
                {(["solid", "cutaway", "exploded"] as const).map((mode) => (
                  <Button
                    key={mode}
                    variant={heroMode === mode ? "default" : "ghost"}
                    size="sm"
                    onClick={() => {
                      playMechanicalClick()
                      setHeroMode(mode)
                    }}
                    className="h-6 px-2 text-[10px] font-mono capitalize"
                  >
                    {mode}
                  </Button>
                ))}
              </div>
            </div>

            {/* 3D Canvas Box */}
            <div className="h-80 sm:h-96 w-full relative bg-linear-to-b from-background/40 to-background/90 rounded-2xl overflow-hidden">
              <MechanismCanvas
                machine={previewMachine}
                viewMode={heroMode}
                inputs={{ throttle: 85, bypass: 10 }}
                isBroken={false}
                isPaused={false}
                speedMultiplier={1.0}
              />

              {/* Holographic Crosshair Overlay */}
              <div className="pointer-events-none absolute bottom-3 left-4 flex flex-col gap-0.5 font-mono text-[10px] text-muted-foreground bg-background/70 backdrop-blur-xs p-2 rounded-lg border border-border/40">
                <div className="text-foreground font-semibold flex items-center gap-1.5">
                  <Orbit className="size-3 text-primary" /> Drag to Orbit • Scroll to Zoom
                </div>
                <div>CYCLE: BRAYTON DYNAMICS • TIT: 1,750 K • N1: 2,700 RPM</div>
              </div>

              <div className="pointer-events-none absolute top-3 right-4 font-mono text-[10px] text-muted-foreground bg-background/70 backdrop-blur-xs px-2.5 py-1 rounded-md border border-border/40">
                THRUST: <span className="font-bold text-foreground">338.4 kN</span>
              </div>
            </div>
          </div>

          {/* Core Specs Bar with Translucent Apple Glass */}
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-6 w-full max-w-4xl border-y border-border/60 py-6 text-left apple-glass bg-background/40 rounded-2xl px-6">
            <div>
              <div className="font-mono text-2xl font-bold tracking-tight">1:1</div>
              <div className="text-xs text-muted-foreground">True Metre Dimensions</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tracking-tight">PBR</div>
              <div className="text-xs text-muted-foreground">Studio Material Shading</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tracking-tight">RK4</div>
              <div className="text-xs text-muted-foreground">Dynamic Numerical Solvers</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tracking-tight">4 Modes</div>
              <div className="text-xs text-muted-foreground">Solid, Cut, Explode, X-Ray</div>
            </div>
          </div>
        </div>
      </section>

      {/* Futuristic Bento Grid Capabilities Section */}
      <section className="py-24 border-b relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="secondary" className="mb-3 font-mono text-xs">
              Futuristic Engineering Matrix
            </Badge>
            <h2 className="apple-display text-3xl sm:text-4xl font-bold tracking-tight">
              Designed For Deep Technical Comprehension
            </h2>
            <p className="text-muted-foreground text-sm mt-2">
              Every detail is engineered from real manufacturing tolerances, thermodynamics, and physical kinematic relations.
            </p>
          </div>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Bento Card 1: Cutaways */}
            <Card3D className="size-full">
              <CardHeader>
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-3">
                  <Scissors className="size-5" />
                </div>
                <CardTitle className="text-lg font-semibold">Solid Volumetric Cutaways</CardTitle>
                <CardDescription className="text-xs">
                  Clean section caps with technical hatch lines cut open housings to expose spinning blisks, pistons, and gear teeth.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground space-y-2">
                <div className="rounded-lg bg-muted/60 p-2.5 font-mono text-[11px] border border-border/40">
                  CSG Plane: [A: 0, 1, 0] • Section Hatches • Zero Hollow Surfaces
                </div>
                <p>Parts are closed mathematical solids, preventing paper-thin shell visual artifacts.</p>
              </CardContent>
            </Card3D>

            {/* Bento Card 2: Physics Engine */}
            <Card3D className="size-full">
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
                  T = 2 * pi * sqrt(I / K) • eta = 1 - (1 / r_p^k)
                </div>
                <p>Telemetry values are computed on each animation frame with real physical constants.</p>
              </CardContent>
            </Card3D>

            {/* Bento Card 3: Failure Scenarios */}
            <Card3D className="size-full">
              <CardHeader>
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-3">
                  <Flame className="size-5" />
                </div>
                <CardTitle className="text-lg font-semibold">Computed Failure Scenarios</CardTitle>
                <CardDescription className="text-xs">
                  Simulate the exact failure an engineer worries about: fan blade off, hairspring magnetization, or cavitation surges.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground space-y-2">
                <div className="rounded-lg bg-muted/60 p-2.5 font-mono text-[11px] border border-border/40">
                  Imbalance: 450 kN • Ballistic Shroud • Automatic Decouple
                </div>
                <p>Observe the calculated chain reaction and containment ring stresses under catastrophic overload.</p>
              </CardContent>
            </Card3D>
          </div>
        </div>
      </section>

      {/* Mechanism Showcase Carousel/Grid */}
      <section className="py-20 bg-muted/20 relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <Badge variant="outline" className="mb-2 font-mono text-xs">
                Available Catalogs
              </Badge>
              <h2 className="apple-display text-3xl font-bold tracking-tight">Engineered Mechanisms</h2>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                playMechanicalClick()
                onExploreMechanisms()
              }}
              className="gap-2 text-xs self-start sm:self-auto apple-press"
            >
              View All 6 Mechanisms
              <ArrowRight className="size-3.5" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {MACHINES.map((machine) => (
              <Card3D
                key={machine.id}
                onClick={() => {
                  playMechanicalClick()
                  onSelectMachine(machine)
                }}
                className="group relative flex flex-col justify-between overflow-hidden"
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

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                    <span>{machine.parts.length} Assembly Parts</span>
                    <span className="flex items-center gap-1 font-medium text-primary">
                      Launch Mechanism
                      <ArrowRight className="size-3.5" />
                    </span>
                  </div>
                </CardContent>
              </Card3D>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
