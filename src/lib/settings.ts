// Persisted workspace settings store (localStorage-backed with live cross-component sync)

export interface AppSettings {
  audioEnabled: boolean
  audioVolume: number // 0 to 100
  unitSystem: "metric" | "imperial"
  density: "comfortable" | "compact"
  reducedMotion: "system" | "reduce" | "normal"
  integrator: "rk4" | "euler"
  solverSubsteps: 1 | 2 | 4
  autoRotateIdle: boolean
  pbrShadows: boolean
  showGrid: boolean
  targetFps: number
  pixelRatioCap: 1 | 1.5 | 2
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  audioEnabled: true,
  audioVolume: 75,
  unitSystem: "metric",
  density: "comfortable",
  reducedMotion: "system",
  integrator: "rk4",
  solverSubsteps: 2,
  autoRotateIdle: true,
  pbrShadows: true,
  showGrid: true,
  targetFps: 60,
  pixelRatioCap: 2,
}

const STORAGE_KEY = "that-explains-it-settings"
const SETTINGS_EVENT = "that-explains-it:settings-change"

export function loadAppSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_APP_SETTINGS
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_APP_SETTINGS
    const parsed = JSON.parse(raw) as Partial<AppSettings>
    return {
      ...DEFAULT_APP_SETTINGS,
      ...parsed,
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
