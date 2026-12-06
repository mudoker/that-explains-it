import * as React from "react"
import { BookOpen, Camera, Download, HardDrive, Sliders, Trash2, Upload, Zap } from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { playMechanicalClick, playModeSwitch } from "@/lib/audio"
import {
  DEFAULT_APP_SETTINGS,
  SETTINGS_PRESETS,
  type AppSettings,
  type SettingsPreset,
} from "@/lib/settings"

interface SettingUpdater {
  settings: AppSettings
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void
}

export function SettingsPresetBar({
  onApplyPreset,
}: {
  onApplyPreset: (preset: SettingsPreset) => void
}) {
  return (
    <Card className="border-border/80">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Zap className="size-4 text-amber-500" />
          <span>Quick Workspace Profiles</span>
        </CardTitle>
        <CardDescription className="text-xs">
          Apply a curated preset across graphics, physics solvers, and wiki reading speed in one click.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2.5 sm:grid-cols-3">
        {SETTINGS_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => {
              playModeSwitch()
              onApplyPreset(preset)
            }}
            className="flex cursor-pointer flex-col items-start rounded-lg border border-border/80 bg-muted/25 p-3 text-left transition-colors hover:border-primary/70 hover:bg-accent/50"
          >
            <span className="text-xs font-semibold text-foreground">{preset.label}</span>
            <span className="mt-1 font-mono text-[10px] leading-snug text-muted-foreground">
              {preset.tagline}
            </span>
          </button>
        ))}
      </CardContent>
    </Card>
  )
}

export function WikiReadingSettingsTab({ settings, updateSetting }: SettingUpdater) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpen className="size-4 text-primary" />
            <span>Wiki, Cryptography &amp; Reading Preferences</span>
          </CardTitle>
          <CardDescription>
            Control typography scale, default animation pacing, and visual modules across encyclopedia pages.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Font Scale */}
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <Label className="text-sm font-medium">Article Reading Font Scale</Label>
              <p className="text-xs text-muted-foreground">
                Adjust long-form wiki prose sizing for comfortable reading.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {(
                [
                  ["sm", "Compact (95%)"],
                  ["md", "Standard (100%)"],
                  ["lg", "Large (112%)"],
                ] as const
              ).map(([id, label]) => (
                <Button
                  key={id}
                  type="button"
                  size="sm"
                  variant={settings.wikiFontScale === id ? "default" : "outline"}
                  className="h-8 text-xs"
                  onClick={() => {
                    playMechanicalClick()
                    updateSetting("wikiFontScale", id)
                  }}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          {/* Default Animation Speed */}
          <div className="flex flex-col justify-between gap-3 border-t border-border/60 pt-4 sm:flex-row sm:items-center">
            <div>
              <Label className="text-sm font-medium">Default Diagram Animation Speed</Label>
              <p className="text-xs text-muted-foreground">
                Initial playback multiplier when opening Cryptography &amp; Web3 animated visuals.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {([0.5, 1, 2] as const).map((spd) => (
                <Button
                  key={spd}
                  type="button"
                  size="sm"
                  variant={settings.wikiDefaultSpeed === spd ? "default" : "outline"}
                  className="h-8 font-mono text-xs"
                  onClick={() => {
                    playMechanicalClick()
                    updateSetting("wikiDefaultSpeed", spd)
                  }}
                >
                  {spd}×
                </Button>
              ))}
            </div>
          </div>

          {/* Boolean Switches */}
          {(
            [
              ["wikiAutoPlay", "Auto-Play Animated Visuals", "Start multi-entity SVG simulations automatically on page open (press [M] anytime to pause)."],
              ["showPioneerPortraits", "Historical Pioneer Portraits", "Show historical pioneer portrait cards inside §1 Origin sections."],
              ["showKaTeXFormulas", "Inline KaTeX Mathematical Equations", "Render typeset LaTeX formulas inside wiki sections and appendices."],
              ["showAttackControls", "Adversarial / Tamper Simulation Controls", "Display 1-click MITM, forgery, double-spend, and Q-Day attack toggles."],
              ["highContrastInk", "High-Contrast Borders & Ink", "Strengthen panel outlines and emphasis contrast for accessibility."],
              ["showKeyHints", "Keyboard Shortcut Badges", "Show shortcut keycaps like [M], ⌘K, and ⌘B across toolbars."],
            ] as const
          ).map(([key, title, desc]) => (
            <div
              key={key}
              className="flex items-center justify-between gap-4 border-t border-border/60 pt-4"
            >
              <div>
                <Label htmlFor={`setting-${key}`} className="text-sm font-medium">
                  {title}
                </Label>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
              <Switch
                id={`setting-${key}`}
                checked={settings[key]}
                onCheckedChange={(checked) => {
                  playMechanicalClick()
                  updateSetting(key, checked)
                }}
              />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

export function CameraInspectionCard({ settings, updateSetting }: SettingUpdater) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Camera className="size-4 text-primary" />
          <span>3D Camera &amp; Inspection Defaults</span>
        </CardTitle>
        <CardDescription>
          Configure initial cutaway state, orbit damping feel, and CAD overlays on 3D stages.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <Label className="text-sm font-medium">Default 3D View Mode</Label>
            <p className="text-xs text-muted-foreground">
              Choose whether mechanisms load sealed, cut open, or in translucent X-Ray.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {(["solid", "cutaway", "xray"] as const).map((mode) => (
              <Button
                key={mode}
                type="button"
                size="sm"
                variant={settings.defaultViewMode === mode ? "default" : "outline"}
                className="h-8 capitalize text-xs"
                onClick={() => {
                  playMechanicalClick()
                  updateSetting("defaultViewMode", mode)
                }}
              >
                {mode === "xray" ? "X-Ray" : mode}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2 border-t border-border/60 pt-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Camera Orbit Damping</Label>
            <Badge variant="outline" className="font-mono text-[11px]">
              {(settings.orbitDamping / 100).toFixed(2)}
            </Badge>
          </div>
          <Slider
            value={[settings.orbitDamping]}
            min={4}
            max={20}
            step={1}
            onValueChange={(val) => updateSetting("orbitDamping", val[0] ?? 10)}
          />
          <p className="text-xs text-muted-foreground">
            Lower values feel heavier and smoother; higher values stop camera momentum faster.
          </p>
        </div>

        {(
          [
            ["showScaleBar", "Calibrated CAD Metric Scale Bar", "Display live zoom-calibrated metric scale bar in 3D viewports."],
            ["showPartCallouts", "Hover Part Leader Callouts", "Show floating technical callout tags when hovering 3D sub-assemblies."],
          ] as const
        ).map(([key, title, desc]) => (
          <div key={key} className="flex items-center justify-between gap-4 border-t border-border/60 pt-4">
            <div>
              <Label htmlFor={`cam-${key}`} className="text-sm font-medium">{title}</Label>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </div>
            <Switch
              id={`cam-${key}`}
              checked={settings[key]}
              onCheckedChange={(checked) => {
                playMechanicalClick()
                updateSetting(key, checked)
              }}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export function StorageImportCard({
  settings,
  onImportSettings,
  onDownloadSettings,
  onClearStorage,
}: {
  settings: AppSettings
  onImportSettings: (parsed: Partial<AppSettings>) => void
  onDownloadSettings: () => void
  onClearStorage: () => void
}) {
  const fileRef = React.useRef<HTMLInputElement>(null)
  const storageBytes = React.useMemo(() => {
    try {
      return new Blob([JSON.stringify(settings)]).size
    } catch {
      return 0
    }
  }, [settings])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<AppSettings>
        const validKeys = Object.keys(DEFAULT_APP_SETTINGS)
        const filtered: Partial<AppSettings> = {}
        for (const k of validKeys) {
          if (k in parsed) {
            ;(filtered as Record<string, unknown>)[k] = (parsed as Record<string, unknown>)[k]
          }
        }
        onImportSettings(filtered)
        toast.success("Settings imported", { description: `Loaded ${Object.keys(filtered).length} preferences from ${file.name}.` })
      } catch {
        toast.error("Invalid settings JSON file")
      }
    }
    reader.readAsText(file)
    e.target.value = ""
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <HardDrive className="size-4 text-primary" />
          <span>Backup, Import &amp; Local Storage</span>
        </CardTitle>
        <CardDescription>
          Export your workspace configuration to a JSON file, restore a saved backup, or clear local storage.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/70 bg-muted/25 px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <Sliders className="size-3.5 text-muted-foreground" />
            <span>Persisted Settings Payload</span>
          </div>
          <Badge variant="secondary" className="font-mono text-[11px]">
            {storageBytes} bytes · localStorage
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" className="gap-1.5 text-xs" onClick={onDownloadSettings}>
            <Download className="size-3.5" />
            Download JSON Backup
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="gap-1.5 text-xs"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="size-3.5" />
            Import JSON Backup
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleFileChange} />
          <Button
            type="button"
            size="sm"
            variant="destructive"
            className="ml-auto gap-1.5 text-xs"
            onClick={onClearStorage}
          >
            <Trash2 className="size-3.5" />
            Clear Local Storage
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function DensityLivePreview({
  density,
  unitSystem,
}: {
  density: AppSettings["density"]
  unitSystem: AppSettings["unitSystem"]
}) {
  const isCompact = density === "compact"
  const rows =
    unitSystem === "imperial"
      ? [
          { label: "Thrust Output", value: "27,420 lbf", delta: "+3.2%" },
          { label: "Turbine Inlet", value: "2,480 °F", delta: "Nominal" },
          { label: "Core Pressure", value: "412 psi", delta: "28:1 OPR" },
        ]
      : [
          { label: "Thrust Output", value: "122.0 kN", delta: "+3.2%" },
          { label: "Turbine Inlet", value: "1,633 K", delta: "Nominal" },
          { label: "Core Pressure", value: "28.4 bar", delta: "28:1 OPR" },
        ]

  return (
    <div className="mt-2.5 rounded-lg border border-border/80 bg-muted/30 p-2.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Live UI Preview · {isCompact ? "Compact" : "Comfortable"}
        </span>
        <Badge variant="secondary" className="h-4 px-1.5 font-mono text-[9px]">
          {isCompact ? "8px pad · 4px gap" : "14px pad · 8px gap"}
        </Badge>
      </div>

      <div
        className={`rounded-md border border-border/70 bg-card transition-all duration-200 ${
          isCompact ? "space-y-1 p-2" : "space-y-2 p-3.5"
        }`}
      >
        <div className="flex items-center justify-between border-b border-border/60 pb-1.5">
          <span className={`font-semibold text-foreground ${isCompact ? "text-[11px]" : "text-xs"}`}>
            Turbofan Telemetry Card
          </span>
          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
            LIVE
          </span>
        </div>

        <div className={isCompact ? "space-y-1" : "space-y-2"}>
          {rows.map((row) => (
            <div
              key={row.label}
              className={`flex items-center justify-between rounded border border-border/50 bg-muted/25 ${
                isCompact ? "px-2 py-1 text-[11px]" : "px-2.5 py-2 text-xs"
              }`}
            >
              <span className="text-muted-foreground">{row.label}</span>
              <div className="flex items-center gap-2 font-mono">
                <span className="font-semibold text-foreground tabular-nums">{row.value}</span>
                <span className="text-[10px] text-primary">{row.delta}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function MotionLivePreview({
  reducedMotion,
}: {
  reducedMotion: AppSettings["reducedMotion"]
}) {
  const [phase, setPhase] = React.useState(0)

  const modeSpec = React.useMemo(() => {
    switch (reducedMotion) {
      case "fast":
        return {
          badge: "Speed Up (2.0×)",
          intervalMs: 700,
          transitionClass: "transition-all duration-200 ease-out",
          timingText: "200ms ease-out · snappy 2.0×",
          autoCycle: true,
        }
      case "reduce":
        return {
          badge: "Reduced (0.5×)",
          intervalMs: 2200,
          transitionClass: "transition-all duration-150 linear",
          timingText: "150ms minimal · slowed 0.5×",
          autoCycle: true,
        }
      case "none":
        return {
          badge: "None (Static)",
          intervalMs: 0,
          transitionClass: "transition-none",
          timingText: "0ms instant cut · auto-motion off",
          autoCycle: false,
        }
      case "normal":
      default:
        return {
          badge: "Normal (1.0×)",
          intervalMs: 1400,
          transitionClass: "transition-all duration-700 ease-out",
          timingText: "700ms ease-out · smooth 1.0×",
          autoCycle: true,
        }
    }
  }, [reducedMotion])

  React.useEffect(() => {
    if (!modeSpec.autoCycle) return
    const id = window.setInterval(() => {
      setPhase((p) => (p + 1) % 3)
    }, modeSpec.intervalMs)
    return () => window.clearInterval(id)
  }, [modeSpec.autoCycle, modeSpec.intervalMs])

  const positions = [8, 50, 88]
  const stageLabels = ["Queued", "In Transit", "Delivered"]
  const activePos = positions[phase]

  return (
    <div className="mt-2.5 rounded-lg border border-border/80 bg-muted/30 p-2.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Live Motion Preview · {modeSpec.badge}
        </span>
        <button
          type="button"
          onClick={() => setPhase((p) => (p + 1) % 3)}
          className="rounded border border-border/80 bg-background px-1.5 py-0.5 font-mono text-[9px] font-medium text-foreground hover:bg-muted"
        >
          Step ({phase + 1}/3)
        </button>
      </div>

      <div className="space-y-2.5 rounded-md border border-border/70 bg-card p-3">
        {/* Track with animated or instant-cut signal capsule */}
        <div className="relative flex h-9 items-center justify-between rounded-md border border-border/60 bg-muted/30 px-3">
          <div className="z-10 flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-blue-500" />
            <span className="font-mono text-[10px] font-semibold text-foreground">SRC</span>
          </div>

          <div className="relative mx-2 h-1 flex-1 rounded-full bg-border/80">
            <div
              className={`h-full rounded-full bg-primary ${modeSpec.transitionClass}`}
              style={{ width: `${activePos}%` }}
            />
            <div
              className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/50 bg-primary px-2 py-0.5 font-mono text-[9px] font-bold text-primary-foreground shadow-sm ${modeSpec.transitionClass}`}
              style={{ left: `${activePos}%` }}
            >
              PKT
            </div>
          </div>

          <div className="z-10 flex items-center gap-1.5">
            <span className="font-mono text-[10px] font-semibold text-foreground">DST</span>
            <span className="size-2 rounded-full bg-emerald-500" />
          </div>
        </div>

        {/* Status footer explaining active transition behavior */}
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="text-muted-foreground">
            State:{" "}
            <span className="font-mono font-semibold text-foreground">
              {stageLabels[phase]}
            </span>
          </span>
          <span className="font-mono text-[10px] text-muted-foreground">
            {modeSpec.timingText}
          </span>
        </div>
      </div>
    </div>
  )
}
