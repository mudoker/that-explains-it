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
  Volume2,
  VolumeX,
  Wrench,
  Keyboard,
  Wifi,
  WifiOff,
  Compass,
  Download,
  Sparkles,
  BookOpen,
} from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { playMechanicalClick, playModeSwitch } from "@/lib/audio"
import {
  DEFAULT_APP_SETTINGS,
  loadAppSettings,
  saveAppSettings,
  type AppSettings,
  type SettingsPreset,
} from "@/lib/settings"
import {
  CameraInspectionCard,
  SettingsPresetBar,
  StorageImportCard,
  DensityLivePreview,
  MotionLivePreview,
  WikiReadingSettingsTab,
} from "./SettingsExtraTabs"

interface SettingsPageProps {
  onPreviewNotFound?: () => void
  onPreviewNetworkError?: () => void
  isOnline?: boolean
}

interface WebGLDiagnostics {
  supported: boolean
  renderer: string
  maxTextureSize: number
  maxAnisotropy: number
  dpr: number
}

function probeWebGLDiagnostics(): WebGLDiagnostics {
  if (typeof window === "undefined") {
    return {
      supported: false,
      renderer: "Unavailable",
      maxTextureSize: 0,
      maxAnisotropy: 0,
      dpr: 1,
    }
  }
  try {
    const canvas = document.createElement("canvas")
    const gl = canvas.getContext("webgl2")
    if (!gl) {
      return {
        supported: false,
        renderer: "WebGL2 unavailable",
        maxTextureSize: 0,
        maxAnisotropy: 0,
        dpr: window.devicePixelRatio || 1,
      }
    }
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info")
    const renderer = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER))
    const maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 0
    const anisoExt =
      gl.getExtension("EXT_texture_filter_anisotropic") ||
      gl.getExtension("MOZ_EXT_texture_filter_anisotropic") ||
      gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic")
    const maxAnisotropy = anisoExt
      ? Number(gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) || 0
      : 0

    return {
      supported: true,
      renderer,
      maxTextureSize,
      maxAnisotropy,
      dpr: window.devicePixelRatio || 1,
    }
  } catch {
    return {
      supported: false,
      renderer: "Probe blocked",
      maxTextureSize: 0,
      maxAnisotropy: 0,
      dpr: window.devicePixelRatio || 1,
    }
  }
}

const THEME_OPTIONS = [
  {
    id: "light" as const,
    label: "Light",
    description: "Studio Clean",
    icon: Sun,
    swatches: ["#ffffff", "#f4f4f5", "#18181b"],
  },
  {
    id: "dark" as const,
    label: "Dark",
    description: "Deep Carbon",
    icon: Moon,
    swatches: ["#141414", "#27272a", "#fafafa"],
  },
  {
    id: "sand" as const,
    label: "Warm Sandy",
    description: "Parchment & Brass",
    icon: Flame,
    swatches: ["#f5efe2", "#e7dcc8", "#6f3c08"],
  },
  {
    id: "system" as const,
    label: "System Auto",
    description: "OS Responsive",
    icon: Laptop,
    swatches: ["#ffffff", "#71717a", "#18181b"],
  },
]

const KEYBOARD_SHORTCUTS = [
  { keys: ["⌘", "K"], action: "Open Command Palette / Quick Jump" },
  { keys: ["⌘", "B"], action: "Collapse or expand navigation sidebar" },
  { keys: ["M"], action: "Pause or resume live visual animations (GPU Safe)" },
  { keys: ["D"], action: "Cycle Light, Dark, and Warm Sandy themes" },
  { keys: ["1", "2", "3"], action: "Switch Solid / Cutaway / X-Ray 3D modes" },
  { keys: ["Esc"], action: "Dismiss active modal or command dialog" },
]

export function SettingsPage({
  onPreviewNotFound,
  onPreviewNetworkError,
  isOnline = true,
}: SettingsPageProps) {
  const { theme, setTheme } = useTheme()
  const [settings, setSettings] = React.useState<AppSettings>(() => loadAppSettings())
  const [hasPendingChanges, setHasPendingChanges] = React.useState(false)
  const [gpuDiagnostics] = React.useState<WebGLDiagnostics>(() =>
    probeWebGLDiagnostics()
  )

  const updateSetting = <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K]
  ) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value }
      saveAppSettings(next)
      return next
    })
    setHasPendingChanges(true)
  }

  const handleResetDefaults = () => {
    setSettings(DEFAULT_APP_SETTINGS)
    saveAppSettings(DEFAULT_APP_SETTINGS)
    setTheme("system")
    setHasPendingChanges(false)
    playModeSwitch(true)
    toast.success("Settings restored to defaults", {
      description:
        "Theme, audio synthesizer, RK4 solver, and GPU defaults have been reset.",
    })
  }

  const handleSaveSettings = () => {
    saveAppSettings(settings)
    setHasPendingChanges(false)
    playModeSwitch()
    toast.success("Preferences saved", {
      description:
        "All appearance, physics solver, and WebGL graphics settings are active.",
    })
  }

  const handleApplyPreset = (preset: SettingsPreset) => {
    setSettings((prev) => {
      const next = { ...prev, ...preset.patch }
      saveAppSettings(next)
      return next
    })
    setHasPendingChanges(false)
    toast.success(`Applied "${preset.label}" profile`, {
      description: preset.tagline,
    })
  }

  const handleDownloadSettings = () => {
    playMechanicalClick()
    const payload = JSON.stringify({ theme, ...settings }, null, 2)
    const blob = new Blob([payload], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "that-explains-it-settings.json"
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Downloaded settings JSON backup")
  }

  const handleImportSettings = (parsed: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...parsed }
      saveAppSettings(next)
      return next
    })
    setHasPendingChanges(false)
  }

  const handleClearStorage = () => {
    try {
      window.localStorage.removeItem("that-explains-it-settings")
    } catch {
      // ignore
    }
    setSettings(DEFAULT_APP_SETTINGS)
    saveAppSettings(DEFAULT_APP_SETTINGS)
    setTheme("system")
    setHasPendingChanges(false)
    playModeSwitch(true)
    toast.success("Local storage cleared & defaults restored")
  }

  const handleExportSettings = () => {
    playMechanicalClick()
    const payload = JSON.stringify({ theme, ...settings }, null, 2)
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard
        .writeText(payload)
        .then(() => {
          toast.success("Settings copied as JSON", {
            description: "Workspace configuration copied to your clipboard.",
          })
        })
        .catch(() => {
          toast.info("Export ready", { description: "Clipboard permission was denied." })
        })
    } else {
      toast.info("Clipboard unavailable in this browser context.")
    }
  }

  const effectiveStepMs = (1000 / (settings.targetFps * settings.solverSubsteps)).toFixed(
    2
  )

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-5xl flex-col p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              System Settings
            </h1>
            <Badge
              variant="secondary"
              className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400"
            >
              {hasPendingChanges ? "Synced Locally" : "Saved"}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Manage workspace themes, synthesized audio feedback, physics solver tolerances, and WebGL rendering diagnostics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetDefaults}
            className="gap-1.5 text-xs"
          >
            <RotateCcw className="size-3.5" />
            <span>Reset Defaults</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSaveSettings}
            className="gap-1.5 text-xs"
          >
            <Check className="size-3.5" />
            <span>Apply Changes</span>
          </Button>
        </div>
      </div>

      {/* Quick 1-Click Workspace Profiles */}
      <div className="mt-5">
        <SettingsPresetBar onApplyPreset={handleApplyPreset} />
      </div>

      {/* Settings Tabs */}
      <Tabs defaultValue="appearance" className="mt-5 flex-1">
        <TabsList className="grid w-full max-w-3xl grid-cols-2 gap-1 sm:grid-cols-5">
          <TabsTrigger value="appearance" className="gap-1.5 text-xs">
            <Monitor className="size-3.5" />
            <span>Appearance</span>
          </TabsTrigger>
          <TabsTrigger value="wiki" className="gap-1.5 text-xs">
            <BookOpen className="size-3.5" />
            <span>Wiki &amp; Crypto</span>
          </TabsTrigger>
          <TabsTrigger value="physics" className="gap-1.5 text-xs">
            <Cpu className="size-3.5" />
            <span>Physics &amp; Solver</span>
          </TabsTrigger>
          <TabsTrigger value="graphics" className="gap-1.5 text-xs">
            <Layers className="size-3.5" />
            <span>Graphics &amp; GPU</span>
          </TabsTrigger>
          <TabsTrigger value="workspace" className="gap-1.5 text-xs">
            <Wrench className="size-3.5" />
            <span>Diagnostics</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="wiki" className="mt-6 space-y-6">
          <WikiReadingSettingsTab settings={settings} updateSetting={updateSetting} />
        </TabsContent>

        {/* ===================================================================
            TAB 1: APPEARANCE, AUDIO & UNITS
            =================================================================== */}
        <TabsContent value="appearance" className="mt-6 space-y-6">
          <Card className="border-border/80">
            <CardHeader>
              <CardTitle className="text-base">Interface Themes</CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                Select Studio Clean light mode, high-contrast Deep Carbon dark mode, warm Parchment &amp; Brass, or sync automatically with your OS.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                role="radiogroup"
                aria-label="Interface theme"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
              >
                {THEME_OPTIONS.map((option) => {
                  const Icon = option.icon
                  const isSelected = theme === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => {
                        playMechanicalClick()
                        setTheme(option.id)
                      }}
                      className={`group relative flex flex-col items-center justify-center gap-2 rounded-xl border p-4 text-center transition-all apple-press focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-border bg-card text-card-foreground hover:border-primary/50 hover:bg-accent/50"
                      }`}
                    >
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="absolute top-2.5 right-2.5 flex size-5 items-center justify-center rounded-full bg-primary-foreground/15 text-primary-foreground"
                        >
                          <Check className="size-3" />
                        </span>
                      )}

                      <Icon
                        className={`size-5 ${
                          option.id === "sand"
                            ? isSelected
                              ? "text-amber-300"
                              : "text-amber-600 dark:text-amber-400"
                            : isSelected
                              ? "text-primary-foreground"
                              : "text-foreground"
                        }`}
                      />

                      <div className="space-y-0.5">
                        <div className="text-xs font-semibold leading-none">
                          {option.label}
                        </div>
                        <div
                          className={`font-mono text-[11px] leading-tight ${
                            isSelected
                              ? "text-primary-foreground/85"
                              : "text-muted-foreground"
                          }`}
                        >
                          {option.description}
                        </div>
                      </div>

                      {/* Mini Palette Preview Swatches */}
                      <div
                        className="mt-1 flex items-center gap-1"
                        aria-hidden="true"
                      >
                        {option.swatches.map((hex, idx) => (
                          <span
                            key={idx}
                            className={`size-2.5 rounded-full border ${
                              isSelected
                                ? "border-primary-foreground/40"
                                : "border-border"
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                {settings.audioEnabled ? (
                  <Volume2 className="size-4 text-primary" />
                ) : (
                  <VolumeX className="size-4 text-muted-foreground" />
                )}
                <span>Tactile Audio Feedback</span>
              </CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                Synthesized Web Audio clicks and mode-switch chimes provide subtle acoustic feedback for buttons and simulation controls.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label htmlFor="audio-synth" className="text-xs font-medium">
                    Synthesized Switch Clicks
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Enable low-latency mechanical clicks across navigation and controls.
                  </p>
                </div>
                <Switch
                  id="audio-synth"
                  checked={settings.audioEnabled}
                  onCheckedChange={(checked) => {
                    updateSetting("audioEnabled", checked)
                    if (checked) playMechanicalClick(true)
                  }}
                />
              </div>

              <div className="space-y-2.5 border-t border-border/70 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <Label htmlFor="audio-volume">Acoustic Output Level</Label>
                  <span className="font-mono font-semibold tabular-nums">
                    {settings.audioEnabled ? `${settings.audioVolume}%` : "Muted"}
                  </span>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Slider
                    id="audio-volume"
                    min={0}
                    max={100}
                    step={5}
                    disabled={!settings.audioEnabled}
                    value={[settings.audioVolume]}
                    onValueChange={(val) => updateSetting("audioVolume", val[0])}
                    className="max-w-sm"
                  />
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!settings.audioEnabled}
                      onClick={() => playMechanicalClick(true)}
                      className="h-7 text-xs"
                    >
                      Test Click
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!settings.audioEnabled}
                      onClick={() => playModeSwitch(true)}
                      className="h-7 text-xs"
                    >
                      Test Chime
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardHeader>
              <CardTitle className="text-base">Measurement &amp; Interface Preferences</CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                Choose engineering measurement units and layout comfort tailored to your screen density.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label className="text-xs font-medium">Primary Unit System</Label>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    type="button"
                    variant={settings.unitSystem === "metric" ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      playMechanicalClick()
                      updateSetting("unitSystem", "metric")
                    }}
                    className="text-xs"
                  >
                    SI Metric (m, kN, bar, K)
                  </Button>
                  <Button
                    type="button"
                    variant={settings.unitSystem === "imperial" ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      playMechanicalClick()
                      updateSetting("unitSystem", "imperial")
                    }}
                    className="text-xs"
                  >
                    Imperial (ft, lbf, psi, °F)
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-border/70 pt-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Information Density</Label>
                  <div className="flex items-center gap-2">
                    {(["comfortable", "compact"] as const).map((mode) => (
                      <Button
                        key={mode}
                        type="button"
                        variant={settings.density === mode ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          playMechanicalClick()
                          updateSetting("density", mode)
                        }}
                        className="text-xs capitalize"
                      >
                        {mode}
                      </Button>
                    ))}
                  </div>
                  <DensityLivePreview
                    density={settings.density}
                    unitSystem={settings.unitSystem}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-medium">Motion Preference</Label>
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { value: "normal", label: "Normal" },
                        { value: "fast", label: "Speed Up" },
                        { value: "reduce", label: "Reduce" },
                        { value: "none", label: "None" },
                      ] as const
                    ).map((pref) => (
                      <Button
                        key={pref.value}
                        type="button"
                        variant={settings.reducedMotion === pref.value ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          playMechanicalClick()
                          updateSetting("reducedMotion", pref.value)
                        }}
                        className="text-xs"
                      >
                        {pref.label}
                      </Button>
                    ))}
                  </div>
                  <MotionLivePreview reducedMotion={settings.reducedMotion} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===================================================================
            TAB 2: PHYSICS & SOLVER
            =================================================================== */}
        <TabsContent value="physics" className="mt-6 space-y-6">
          <Card className="border-border/80">
            <CardHeader>
              <CardTitle className="text-base">Numerical Integration Engine</CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                Configure the differential equation integrator driving real-time kinematics, thermodynamic cycles, and dynamic telemetry.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    playMechanicalClick()
                    updateSetting("integrator", "rk4")
                  }}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    settings.integrator === "rk4"
                      ? "border-primary bg-primary/8 ring-1 ring-primary/30"
                      : "border-border bg-card hover:border-primary/40"
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">Runge-Kutta 4 (RK4)</span>
                    {settings.integrator === "rk4" && (
                      <Badge variant="default" className="text-[10px]">
                        Active
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    4th-order numerical integration with superior phase stability for stiff oscillators, escapements, and radial crank kinetics.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playMechanicalClick()
                    updateSetting("integrator", "euler")
                  }}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    settings.integrator === "euler"
                      ? "border-primary bg-primary/8 ring-1 ring-primary/30"
                      : "border-border bg-card hover:border-primary/40"
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">Semi-Implicit Euler</span>
                    {settings.integrator === "euler" && (
                      <Badge variant="default" className="text-[10px]">
                        Active
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Lightweight 1st-order step solver tuned for minimal CPU overhead on battery-constrained laptops.
                  </p>
                </button>
              </div>

              <div className="space-y-2.5 border-t border-border/70 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Label className="text-xs font-medium">Sub-Step Precision Multiplier</Label>
                    <p className="text-xs text-muted-foreground">
                      Higher sub-steps improve numerical stability during high-RPM bursts.
                    </p>
                  </div>
                  <Badge variant="outline" className="font-mono text-[11px] tabular-nums">
                    Δt = {effectiveStepMs} ms
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  {([1, 2, 4] as const).map((sub) => (
                    <Button
                      key={sub}
                      type="button"
                      size="sm"
                      variant={settings.solverSubsteps === sub ? "default" : "outline"}
                      onClick={() => {
                        playMechanicalClick()
                        updateSetting("solverSubsteps", sub)
                      }}
                      className="font-mono text-xs"
                    >
                      {sub}x Sub-steps
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-border/70 pt-4">
                <div className="space-y-0.5">
                  <Label htmlFor="auto-rotate" className="text-xs font-medium">
                    Idle Mechanism Orbit
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Gently orbit the 3D camera when the viewport is idle and unobstructed.
                  </p>
                </div>
                <Switch
                  id="auto-rotate"
                  checked={settings.autoRotateIdle}
                  onCheckedChange={(checked) => updateSetting("autoRotateIdle", checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===================================================================
            TAB 3: GRAPHICS & GPU
            =================================================================== */}
        <TabsContent value="graphics" className="mt-6 space-y-6">
          <Card className="border-border/80">
            <CardHeader>
              <CardTitle className="text-base">Rendering Pipeline &amp; Shading</CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                Tune Three.js shadow maps, viewport grid overlays, frame pacing, and pixel density scaling.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label htmlFor="pbr-shadows" className="text-xs font-medium">
                    PCF Soft Shadows
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Render soft contact shadows on the drafting-paper floor beneath assemblies.
                  </p>
                </div>
                <Switch
                  id="pbr-shadows"
                  checked={settings.pbrShadows}
                  onCheckedChange={(checked) => updateSetting("pbrShadows", checked)}
                />
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-border/70 pt-4">
                <div className="space-y-0.5">
                  <Label htmlFor="show-grid" className="text-xs font-medium">
                    Viewport Blueprint Grid
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Display isometric drafting reference lines on the ground plane.
                  </p>
                </div>
                <Switch
                  id="show-grid"
                  checked={settings.showGrid}
                  onCheckedChange={(checked) => updateSetting("showGrid", checked)}
                />
              </div>

              <div className="space-y-2.5 border-t border-border/70 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <Label htmlFor="target-fps">Target Simulation Frame Rate</Label>
                  <span className="font-mono font-semibold tabular-nums">
                    {settings.targetFps} FPS
                  </span>
                </div>
                <Slider
                  id="target-fps"
                  min={30}
                  max={120}
                  step={30}
                  value={[settings.targetFps]}
                  onValueChange={(val) => updateSetting("targetFps", val[0])}
                  className="max-w-md"
                />
              </div>

              <div className="space-y-2 border-t border-border/70 pt-4">
                <Label className="text-xs font-medium">Pixel Ratio Cap (HiDPI Scaling)</Label>
                <div className="flex items-center gap-2">
                  {([1, 1.5, 2] as const).map((ratio) => (
                    <Button
                      key={ratio}
                      type="button"
                      size="sm"
                      variant={settings.pixelRatioCap === ratio ? "default" : "outline"}
                      onClick={() => {
                        playMechanicalClick()
                        updateSetting("pixelRatioCap", ratio)
                      }}
                      className="font-mono text-xs"
                    >
                      {ratio}x DPR
                    </Button>
                  ))}
                </div>
              </div>

              {/* Live Hardware WebGL2 Diagnostics */}
              <div className="space-y-1.5 rounded-lg border border-border/70 bg-muted/45 p-3.5 font-mono text-xs">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <span>Live WebGL 2.0 Hardware Diagnostics</span>
                  <Badge
                    variant="outline"
                    className={`text-[10px] ${
                      gpuDiagnostics.supported
                        ? "border-emerald-500/40 text-emerald-700 dark:text-emerald-400"
                        : "border-destructive/40 text-destructive"
                    }`}
                  >
                    {gpuDiagnostics.supported ? "WebGL2 Ready" : "Fallback"}
                  </Badge>
                </div>
                <div className="truncate text-foreground">
                  Renderer: {gpuDiagnostics.renderer}
                </div>
                <div className="text-muted-foreground">
                  Max Texture: {gpuDiagnostics.maxTextureSize || "—"} px · Anisotropy:{" "}
                  {gpuDiagnostics.maxAnisotropy ? `${gpuDiagnostics.maxAnisotropy}x` : "N/A"}{" "}
                  · Display DPR: {gpuDiagnostics.dpr.toFixed(1)}x
                </div>
              </div>
            </CardContent>
          </Card>

          <CameraInspectionCard settings={settings} updateSetting={updateSetting} />
        </TabsContent>

        {/* ===================================================================
            TAB 4: WORKSPACE DIAGNOSTICS, SHORTCUTS & ERROR PREVIEW
            =================================================================== */}
        <TabsContent value="workspace" className="mt-6 space-y-6">
          <Card className="border-border/80">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Keyboard className="size-4 text-primary" />
                <span>Keyboard Shortcuts</span>
              </CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                Global shortcuts available anywhere in the dashboard, 3D stage, or settings workspace.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {KEYBOARD_SHORTCUTS.map((shortcut) => (
                  <div
                    key={shortcut.action}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border/70 bg-muted/25 px-3 py-2.5"
                  >
                    <span className="text-xs text-foreground">{shortcut.action}</span>
                    <div className="flex shrink-0 items-center gap-1">
                      {shortcut.keys.map((key) => (
                        <kbd
                          key={key}
                          className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground shadow-2xs"
                        >
                          {key}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  {isOnline ? (
                    <Wifi className="size-4 text-emerald-500" />
                  ) : (
                    <WifiOff className="size-4 text-destructive" />
                  )}
                  <span>Error Recovery &amp; Route Diagnostics</span>
                </CardTitle>
                <Badge
                  variant="outline"
                  className={`font-mono text-[10px] ${
                    isOnline
                      ? "border-emerald-500/40 text-emerald-700 dark:text-emerald-400"
                      : "border-destructive/40 text-destructive"
                  }`}
                >
                  {isOnline ? "Network Online" : "Offline Detected"}
                </Badge>
              </div>
              <CardDescription className="text-xs leading-relaxed">
                Preview the application&apos;s 404 Not Found and Network Error recovery screens or export your local configuration.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2.5">
              {onPreviewNotFound && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    playMechanicalClick()
                    onPreviewNotFound()
                  }}
                  className="gap-1.5 text-xs"
                >
                  <Compass className="size-3.5" />
                  <span>Preview 404 Page</span>
                </Button>
              )}

              {onPreviewNetworkError && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    playMechanicalClick()
                    onPreviewNetworkError()
                  }}
                  className="gap-1.5 text-xs"
                >
                  <WifiOff className="size-3.5" />
                  <span>Preview Network Error</span>
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleExportSettings}
                className="gap-1.5 text-xs"
              >
                <Download className="size-3.5" />
                <span>Copy Settings JSON</span>
              </Button>

              <div className="ml-auto hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
                <Sparkles className="size-3.5 text-primary" />
                <span>Stored in localStorage</span>
              </div>
            </CardContent>
          </Card>

          <StorageImportCard
            settings={settings}
            onImportSettings={handleImportSettings}
            onDownloadSettings={handleDownloadSettings}
            onClearStorage={handleClearStorage}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
