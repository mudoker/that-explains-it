// Persisted workspace settings store (localStorage-backed with live cross-component sync)

export interface AppSettings {
  audioEnabled: boolean
  audioVolume: number // 0 to 100
  unitSystem: "metric" | "imperial"
  density: "comfortable" | "compact"
  reducedMotion: "normal" | "fast" | "reduce" | "none"
  integrator: "rk4" | "euler"
  solverSubsteps: 1 | 2 | 4
  autoRotateIdle: boolean
  pbrShadows: boolean
  showGrid: boolean
  targetFps: number
  pixelRatioCap: 1 | 1.5 | 2
  // Wiki, Cryptography & Reading preferences
  wikiFontScale: "sm" | "md" | "lg"
  wikiDefaultSpeed: 0.5 | 1 | 2
  wikiAutoPlay: boolean
  showPioneerPortraits: boolean
  showKaTeXFormulas: boolean
  showAttackControls: boolean
  // 3D Camera & Inspection preferences
  defaultViewMode: "solid" | "cutaway" | "xray"
  orbitDamping: number // 4 to 20 (maps to 0.04..0.20)
  showScaleBar: boolean
  showPartCallouts: boolean
  // Accessibility & UI polish
  highContrastInk: boolean
  showKeyHints: boolean
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  audioEnabled: true,
  audioVolume: 75,
  unitSystem: "metric",
  density: "comfortable",
  reducedMotion: "normal",
  integrator: "rk4",
  solverSubsteps: 2,
  autoRotateIdle: true,
  pbrShadows: true,
  showGrid: true,
  targetFps: 60,
  pixelRatioCap: 2,
  wikiFontScale: "md",
  wikiDefaultSpeed: 1,
  wikiAutoPlay: true,
  showPioneerPortraits: true,
  showKaTeXFormulas: true,
  showAttackControls: true,
  defaultViewMode: "solid",
  orbitDamping: 10,
  showScaleBar: true,
  showPartCallouts: true,
  highContrastInk: false,
  showKeyHints: true,
}

export interface SettingsPreset {
  id: string
  label: string
  tagline: string
  patch: Partial<AppSettings>
}

export const SETTINGS_PRESETS: SettingsPreset[] = [
  {
    id: "studio",
    label: "Studio Precision",
    tagline: "60 FPS · 2× DPR · RK4 4× · Full VFX & Callouts",
    patch: {
      targetFps: 60,
      pixelRatioCap: 2,
      pbrShadows: true,
      integrator: "rk4",
      solverSubsteps: 4,
      wikiAutoPlay: true,
      wikiDefaultSpeed: 1,
      showScaleBar: true,
      showPartCallouts: true,
    },
  },
  {
    id: "battery",
    label: "Battery Saver",
    tagline: "30 FPS · 1× DPR · Shadows Off · Paused Diagrams",
    patch: {
      targetFps: 30,
      pixelRatioCap: 1,
      pbrShadows: false,
      autoRotateIdle: false,
      integrator: "euler",
      solverSubsteps: 1,
      reducedMotion: "reduce",
      wikiAutoPlay: false,
    },
  },
  {
    id: "reading",
    label: "Deep Wiki Study",
    tagline: "112% Font · 0.5× Slow-Mo · High Contrast · Pioneers On",
    patch: {
      wikiFontScale: "lg",
      wikiDefaultSpeed: 0.5,
      wikiAutoPlay: true,
      showPioneerPortraits: true,
      showKaTeXFormulas: true,
      highContrastInk: true,
      density: "comfortable",
    },
  },
]

const STORAGE_KEY = "that-explains-it-settings"
const SETTINGS_EVENT = "that-explains-it:settings-change"

export function loadAppSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_APP_SETTINGS
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_APP_SETTINGS
    const parsed = JSON.parse(raw) as Partial<AppSettings> & { reducedMotion?: string }
    const validMotions = new Set(["normal", "fast", "reduce", "none"])
    const migratedMotion =
      parsed.reducedMotion && validMotions.has(parsed.reducedMotion)
        ? (parsed.reducedMotion as AppSettings["reducedMotion"])
        : DEFAULT_APP_SETTINGS.reducedMotion
    return {
      ...DEFAULT_APP_SETTINGS,
      ...parsed,
      reducedMotion: migratedMotion,
    }
  } catch {
    return DEFAULT_APP_SETTINGS
  }
}

export function saveAppSettings(next: AppSettings): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    window.dispatchEvent(new CustomEvent<AppSettings>(SETTINGS_EVENT, { detail: next }))
  } catch {
    // Ignore storage quota / private mode failures gracefully
  }
}

export function subscribeAppSettings(listener: (settings: AppSettings) => void): () => void {
  if (typeof window === "undefined") return () => {}
  const handleCustom = (event: Event) => {
    const customEvent = event as CustomEvent<AppSettings>
    if (customEvent.detail) {
      listener(customEvent.detail)
    } else {
      listener(loadAppSettings())
    }
  }
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      listener(loadAppSettings())
    }
  }
  window.addEventListener(SETTINGS_EVENT, handleCustom)
  window.addEventListener("storage", handleStorage)
  return () => {
    window.removeEventListener(SETTINGS_EVENT, handleCustom)
    window.removeEventListener("storage", handleStorage)
  }
}
