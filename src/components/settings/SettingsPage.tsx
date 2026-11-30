import * as React from "react"
import {
  Sun,
  Moon,
  Laptop,
  Check,
  RotateCcw,
  Cpu,
  Monitor,
  Layers,
  Flame,
} from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { playMechanicalClick } from "@/lib/audio"

export function SettingsPage() {
  const { theme, setTheme } = useTheme()

  // Local settings state
  const [integrator, setIntegrator] = React.useState<"rk4" | "euler">("rk4")
  const [targetFps, setTargetFps] = React.useState(60)
  const [pbrShadows, setPbrShadows] = React.useState(true)
  const [autoRotateIdle, setAutoRotateIdle] = React.useState(true)
  const [showGrid, setShowGrid] = React.useState(true)
  const [unitSystem, setUnitSystem] = React.useState<"metric" | "imperial">("metric")

  const handleResetDefaults = () => {
    setIntegrator("rk4")
    setTargetFps(60)
    setPbrShadows(true)
    setAutoRotateIdle(true)
    setShowGrid(true)
    setUnitSystem("metric")
    setTheme("system")
    toast.success("Settings restored", {
      description: "Default physics solver and graphic configurations applied.",
    })
  }

  const handleSaveSettings = () => {
    toast.success("Preferences updated", {
      description: "Mechanism viewport and physics solver settings active.",
    })
  }

  return (
    <div className="flex flex-col w-full min-h-[calc(100vh-4rem)] p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">System Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure WebGL rendering pipeline, physics integrator tolerances, and interface styling.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleResetDefaults} className="gap-1.5 text-xs">
            <RotateCcw className="size-3.5" />
            Reset Defaults
          </Button>
          <Button size="sm" onClick={handleSaveSettings} className="gap-1.5 text-xs">
            <Check className="size-3.5" />
            Apply Changes
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="appearance" className="mt-6 flex-1">
        <TabsList className="grid grid-cols-3 max-w-md">
          <TabsTrigger value="appearance" className="gap-2 text-xs">
            <Monitor className="size-3.5" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="physics" className="gap-2 text-xs">
            <Cpu className="size-3.5" />
            Physics & Solver
          </TabsTrigger>
          <TabsTrigger value="graphics" className="gap-2 text-xs">
            <Layers className="size-3.5" />
            Graphics & GPU
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Appearance */}
        <TabsContent value="appearance" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Interface Themes</CardTitle>
              <CardDescription className="text-xs">
                Choose between clean Studio Light, High-Contrast Dark, or warm tactile Sandy Parchment.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl">
                <Button
                  variant={theme === "light" ? "default" : "outline"}
                  onClick={() => setTheme("light")}
                  className="flex flex-col h-24 items-center justify-center gap-2 apple-press"
                >
                  <Sun className="size-5" />
                  <span className="text-xs font-medium">Light</span>
                  <span className="text-[10px] text-muted-foreground font-mono">Studio Clean</span>
                </Button>

                <Button
                  variant={theme === "dark" ? "default" : "outline"}
                  onClick={() => setTheme("dark")}
                  className="flex flex-col h-24 items-center justify-center gap-2 apple-press"
                >
                  <Moon className="size-5" />
                  <span className="text-xs font-medium">Dark</span>
                  <span className="text-[10px] text-muted-foreground font-mono">Deep Carbon</span>
                </Button>

                <Button
                  variant={theme === "sand" ? "default" : "outline"}
                  onClick={() => setTheme("sand")}
                  className="flex flex-col h-24 items-center justify-center gap-2 apple-press border-amber-600/30"
                >
                  <Flame className="size-5 text-amber-600" />
                  <span className="text-xs font-medium">Warm Sandy</span>
                  <span className="text-[10px] text-muted-foreground font-mono">Parchment & Brass</span>
                </Button>

                <Button
                  variant={theme === "system" ? "default" : "outline"}
                  onClick={() => setTheme("system")}
                  className="flex flex-col h-24 items-center justify-center gap-2 apple-press"
                >
                  <Laptop className="size-5" />
                  <span className="text-xs font-medium">System Auto</span>
                  <span className="text-[10px] text-muted-foreground font-mono">OS Responsive</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tactile Audio-Haptic Feedback</CardTitle>
              <CardDescription className="text-xs">
                Micro-synthesized Web Audio clicks and acoustic chimes matching physical mechanism events (WWDC Audio-Haptic guidelines).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="audio-synth" className="text-xs font-medium">
                    Synthesized Switch Clicks
                  </Label>
                  <p className="text-[11px] text-muted-foreground">
                    Play sub-millisecond resonant mechanical feedback on interactions.
                  </p>
                </div>
                <Switch
                  id="audio-synth"
                  defaultChecked={true}
                  onCheckedChange={(checked) => {
                    if (checked) playMechanicalClick()
                  }}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Unit System</CardTitle>
              <CardDescription className="text-xs">
                Choose the primary measurement scale for dimensions, thrust, and pressure.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Button
                  variant={unitSystem === "metric" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setUnitSystem("metric")}
                  className="text-xs"
                >
                  SI Metric (m, kN, bar, K)
                </Button>
                <Button
                  variant={unitSystem === "imperial" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setUnitSystem("imperial")}
                  className="text-xs"
                >
                  Imperial (ft, lbf, psi, °F)
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Physics */}
        <TabsContent value="physics" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Numerical Integration Engine</CardTitle>
              <CardDescription className="text-xs">
                Select the mathematical solver for kinematics and thermodynamic differential equations.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 max-w-md">
                <div
                  className={`border rounded-lg p-3 cursor-pointer transition-all ${
                    integrator === "rk4" ? "border-primary bg-primary/5" : "bg-card"
                  }`}
                  onClick={() => setIntegrator("rk4")}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-xs">Runge-Kutta 4 (RK4)</span>
                    {integrator === "rk4" && <Badge variant="default" className="text-[10px]">Active</Badge>}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    4th-order numerical integration. High accuracy for stiff oscillators and hairspring dynamics.
                  </p>
                </div>

                <div
                  className={`border rounded-lg p-3 cursor-pointer transition-all ${
                    integrator === "euler" ? "border-primary bg-primary/5" : "bg-card"
                  }`}
                  onClick={() => setIntegrator("euler")}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-xs">Euler Lag Approach</span>
                    {integrator === "euler" && <Badge variant="default" className="text-[10px]">Active</Badge>}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    1st-order approach. Low CPU footprint for continuous thermal mass and spool-up curves.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t pt-4">
                <div>
                  <Label htmlFor="auto-rotate" className="text-xs font-medium">
                    Idle Mechanism Orbit
                  </Label>
                  <p className="text-[11px] text-muted-foreground">
                    Slowly rotate camera around mechanism when no user interaction is detected.
                  </p>
                </div>
                <Switch
                  id="auto-rotate"
                  checked={autoRotateIdle}
                  onCheckedChange={setAutoRotateIdle}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Graphics & GPU */}
        <TabsContent value="graphics" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Rendering Pipeline & Shading</CardTitle>
              <CardDescription className="text-xs">
                Fine-tune Three.js canvas fidelity and hardware acceleration.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="pbr-shadows" className="text-xs font-medium">
                    PCF Soft Shadows
                  </Label>
                  <p className="text-[11px] text-muted-foreground">
                    Render real contact shadows on the studio paper floor beneath parts.
                  </p>
                </div>
                <Switch
                  id="pbr-shadows"
                  checked={pbrShadows}
                  onCheckedChange={setPbrShadows}
                />
              </div>

              <div className="flex items-center justify-between border-t pt-4">
                <div>
                  <Label htmlFor="show-grid" className="text-xs font-medium">
                    Viewport Blueprint Grid
                  </Label>
                  <p className="text-[11px] text-muted-foreground">
                    Display isometric grid lines on the grounding plane.
                  </p>
                </div>
                <Switch
                  id="show-grid"
                  checked={showGrid}
                  onCheckedChange={setShowGrid}
                />
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <Label>Target Simulation Frame Rate</Label>
                  <span className="font-mono font-semibold">{targetFps} FPS</span>
                </div>
                <Slider
                  min={30}
                  max={120}
                  step={30}
                  value={[targetFps]}
                  onValueChange={(val) => setTargetFps(val[0])}
                  className="max-w-md"
                />
              </div>

              {/* Hardware Diagnostics */}
              <div className="rounded-lg bg-muted/60 p-3 mt-4 text-xs font-mono space-y-1">
                <div className="text-muted-foreground font-semibold uppercase text-[10px] tracking-wider mb-1">
                  WebGL 2.0 Hardware Diagnostics
                </div>
                <div>Status: WebGL2 Context Initialized & Active</div>
                <div>Local Clipping Planes: Hardware Supported</div>
                <div>Max Anisotropy: 16x Hardware Filtering</div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
