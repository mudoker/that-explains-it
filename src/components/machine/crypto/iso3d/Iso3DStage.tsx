import * as React from "react"
import * as THREE from "three"
import { ZoomIn, ZoomOut, RotateCcw, RotateCw, ChevronDown, Video } from "lucide-react"
import {
  StageCameraBar,
  getPresetAngles,
  type CameraPresetId,
} from "@/components/machine/StageCameraBar"

export interface Iso3DLabelSpec {
  id: string
  text: string
  pos: [number, number, number]
  icon?:
    | "person"
    | "signal"
    | "network"
    | "globe"
    | "bank"
    | "coin"
    | "bolt"
    | "key"
    | "shield"
    | "phone"
    | "alert"
    | "block"
  variant?: "default" | "accent" | "danger" | "safe"
}

export interface Iso3DSceneHandle {
  update: (time: number, attackMode: boolean) => void
  getLabelPos?: (id: string) => [number, number, number] | null
}

interface Iso3DStageProps {
  height?: number
  frustumSize?: number
  target?: [number, number, number]
  time: number
  attackMode: boolean
  labels: Iso3DLabelSpec[]
  banner?: string
  narrative?: { step: string; text: string; tone?: "default" | "accent" | "safe" | "danger" }
  buildScene: (scene: THREE.Scene) => Iso3DSceneHandle
  ariaLabel: string
}

const DEFAULT_DEG = { az: 45, el: 35.264 }
const DEG2RAD = Math.PI / 180

const PRESET_LIST: { id: CameraPresetId; label: string }[] = [
  { id: "iso", label: "Iso" },
  { id: "front", label: "Front" },
  { id: "side", label: "Side" },
  { id: "back", label: "Back" },
  { id: "top", label: "Top" },
]

const ICON_EMOJI: Record<NonNullable<Iso3DLabelSpec["icon"]>, string> = {
  person: "👤",
  signal: "📶",
  network: "⑂",
  globe: "🌐",
  bank: "🏛",
  coin: "₿",
  bolt: "⚡",
  key: "🔑",
  shield: "🛡",
  phone: "📱",
  alert: "⚠",
  block: "▣",
}

export function Iso3DStage({
  height = 360,
  frustumSize = 7.4,
  target = [0, 0.6, 0],
  time,
  attackMode,
  labels,
  banner,
  narrative,
  buildScene,
  ariaLabel,
}: Iso3DStageProps) {
  const wrapperRef = React.useRef<HTMLDivElement | null>(null)
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const labelRefs = React.useRef<Record<string, HTMLDivElement | null>>({})
  const timeRef = React.useRef(time)
  const attackRef = React.useRef(attackMode)
  const labelsRef = React.useRef(labels)
  const buildSceneRef = React.useRef(buildScene)

  const tx = target[0]
  const ty = target[1]
  const tz = target[2]

  const [activePreset, setActivePreset] = React.useState<CameraPresetId | null>("iso")
  const [autoRotate, setAutoRotate] = React.useState(false)
  const [zoomDisplay, setZoomDisplay] = React.useState(1)
  const [isCompact, setIsCompact] = React.useState(false)
  const [dropdownOpen, setDropdownOpen] = React.useState(false)
  const [inViewport, setInViewport] = React.useState(false)

  const camRef = React.useRef({
    az: DEFAULT_DEG.az * DEG2RAD,
    el: DEFAULT_DEG.el * DEG2RAD,
    targetAz: DEFAULT_DEG.az * DEG2RAD,
    targetEl: DEFAULT_DEG.el * DEG2RAD,
    zoom: 1,
    targetZoom: 1,
    panX: 0,
    panY: 0,
    panZ: 0,
    autoRotate: false,
    mode: "none" as "none" | "orbit" | "pan",
    lastX: 0,
    lastY: 0,
  })

  React.useEffect(() => {
    timeRef.current = time
    attackRef.current = attackMode
    labelsRef.current = labels
    buildSceneRef.current = buildScene
    camRef.current.autoRotate = autoRotate
  }, [time, attackMode, labels, buildScene, autoRotate])

  // Track container width for responsive single-line header + lazy WebGL mounting
  React.useEffect(() => {
    const wrap = wrapperRef.current
    if (!wrap) return

    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 800
      setIsCompact(w < 720)
    })
    ro.observe(wrap)

    // Mount WebGL ONLY when near viewport (keeps active WebGL contexts <= 2 for mobile/low-end smoothness!)
    const io = new IntersectionObserver(
      (entries) => {
        setInViewport(Boolean(entries[0]?.isIntersecting))
      },
      { rootMargin: "280px 0px" }
    )
    io.observe(wrap)

    return () => {
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  const selectPreset = React.useCallback((preset: CameraPresetId) => {
    const angles = getPresetAngles(preset, DEFAULT_DEG)
    camRef.current.targetAz = angles.az * DEG2RAD
    camRef.current.targetEl = angles.el * DEG2RAD
    if (preset === "iso") {
      camRef.current.panX = 0
      camRef.current.panY = 0
      camRef.current.panZ = 0
    }
    setAutoRotate(false)
    setActivePreset(preset)
    setDropdownOpen(false)
  }, [])

  const toggleAutoRotate = React.useCallback(() => {
    setAutoRotate((prev) => {
      const next = !prev
      if (next) setActivePreset(null)
      return next
    })
  }, [])

  const adjustZoom = React.useCallback((delta: number) => {
    const next = Math.max(0.5, Math.min(2.4, camRef.current.targetZoom + delta))
    camRef.current.targetZoom = next
    setZoomDisplay(Number(next.toFixed(1)))
  }, [])

  const resetAll = React.useCallback(() => {
    camRef.current.targetAz = DEFAULT_DEG.az * DEG2RAD
    camRef.current.targetEl = DEFAULT_DEG.el * DEG2RAD
    camRef.current.targetZoom = 1
    camRef.current.panX = 0
    camRef.current.panY = 0
    camRef.current.panZ = 0
    setAutoRotate(false)
    setActivePreset("iso")
    setZoomDisplay(1)
  }, [])

  // Lazily mount & cleanly dispose WebGL context when entering/leaving viewport
  React.useEffect(() => {
    if (!inViewport) return
    const el = containerRef.current
    if (!el) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xf5eee0)
    // Seamless endless horizon fog matching warm sand background
    scene.fog = new THREE.Fog(0xf5eee0, 32, 68)

    const width = el.clientWidth || 800
    const curH = el.clientHeight || height
    const aspect = width / curH
    const camera = new THREE.OrthographicCamera(
      (-frustumSize * aspect) / 2,
      (frustumSize * aspect) / 2,
      frustumSize / 2,
      -frustumSize / 2,
      0.1,
      120
    )

    const isMobile = window.innerWidth < 768
    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      powerPreference: "high-performance",
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5))
    renderer.setSize(width, curH)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    el.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight(0xfffdf8, 0xd9ccb8, 1.1))
    const keyLight = new THREE.DirectionalLight(0xfff7eb, 1.35)
    keyLight.position.set(10, 16, 10)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(isMobile ? 256 : 512, isMobile ? 256 : 512)
    keyLight.shadow.camera.left = -10
    keyLight.shadow.camera.right = 10
    keyLight.shadow.camera.top = 10
    keyLight.shadow.camera.bottom = -10
    keyLight.shadow.bias = -0.0006
    scene.add(keyLight)

    // Endless drafting grid (160x160 snapped to camera target each frame!)
    const grid = new THREE.GridHelper(160, 160, 0xdfd3be, 0xdfd3be)
    grid.position.y = 0.002
    scene.add(grid)

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.ShadowMaterial({ opacity: 0.16, color: 0x2d261c })
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    const handle = buildSceneRef.current(scene)
    const lookTarget = new THREE.Vector3(tx, ty, tz)
    const projVec = new THREE.Vector3()

    const onResize = () => {
      if (!el) return
      const w = el.clientWidth || 800
      const h = el.clientHeight || height
      const asp = w / h
      camera.left = (-frustumSize * asp) / 2
      camera.right = (frustumSize * asp) / 2
      camera.top = frustumSize / 2
      camera.bottom = -frustumSize / 2
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    const ro = new ResizeObserver(onResize)
    ro.observe(el)

    let rafId = 0
    const renderLoop = () => {
      rafId = requestAnimationFrame(renderLoop)
      if (document.hidden) return

      const c = camRef.current
      if (c.autoRotate && c.mode === "none") {
        c.targetAz += 0.0085
      }
      c.az += (c.targetAz - c.az) * 0.14
      c.el += (c.targetEl - c.el) * 0.14
      c.zoom += (c.targetZoom - c.zoom) * 0.16

      if (Math.abs(camera.zoom - c.zoom) > 0.001) {
        camera.zoom = c.zoom
        camera.updateProjectionMatrix()
      }

      const dist = 24
      lookTarget.set(tx + c.panX, ty + c.panY, tz + c.panZ)
      // Snap endless grid & shadow floor to integer grid cells around pan target
      grid.position.x = Math.round(lookTarget.x)
      grid.position.z = Math.round(lookTarget.z)
      floor.position.x = lookTarget.x
      floor.position.z = lookTarget.z

      camera.position.set(
        lookTarget.x + dist * Math.cos(c.el) * Math.sin(c.az),
        lookTarget.y + dist * Math.sin(c.el),
        lookTarget.z + dist * Math.cos(c.el) * Math.cos(c.az)
      )
      camera.lookAt(lookTarget)

      handle.update(timeRef.current, attackRef.current)
      renderer.render(scene, camera)

      const curW = el.clientWidth || 800
      const curHNow = el.clientHeight || height
      for (const lbl of labelsRef.current) {
        const node = labelRefs.current[lbl.id]
        if (!node) continue
        const p = handle.getLabelPos?.(lbl.id) ?? lbl.pos
        projVec.set(p[0], p[1], p[2]).project(camera)
        const sx = (projVec.x * 0.5 + 0.5) * curW
        const sy = (-projVec.y * 0.5 + 0.5) * curHNow
        node.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`
      }
    }
    rafId = requestAnimationFrame(renderLoop)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry?.dispose()
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
          for (const m of mats) m?.dispose()
        }
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement)
      }
    }
  }, [inViewport, frustumSize, height, tx, ty, tz])

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button === 1) {
      e.preventDefault()
      toggleAutoRotate()
      return
    }
    camRef.current.mode = e.button === 2 || e.shiftKey ? "pan" : "orbit"
    camRef.current.lastX = e.clientX
    camRef.current.lastY = e.clientY
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const c = camRef.current
    if (c.mode === "none") return
    const dx = e.clientX - c.lastX
    const dy = e.clientY - c.lastY
    c.lastX = e.clientX
    c.lastY = e.clientY

    if (c.mode === "orbit") {
      c.targetAz -= dx * 0.0085
      c.targetEl = Math.max(0.14, Math.min(1.42, c.targetEl + dy * 0.0085))
      setActivePreset(null)
    } else {
      const scale = 0.012 / c.zoom
      const rightX = Math.cos(c.az)
      const rightZ = -Math.sin(c.az)
      const fwdX = -Math.sin(c.az)
      const fwdZ = -Math.cos(c.az)
      c.panX -= (dx * rightX - dy * fwdX) * scale
      c.panZ -= (dx * rightZ - dy * fwdZ) * scale
    }
  }

  const onPointerUp = (e: React.PointerEvent) => {
    camRef.current.mode = "none"
    try {
      ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
    } catch {
      // already released
    }
  }

  const onWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) {
      e.preventDefault()
      adjustZoom(e.deltaY > 0 ? -0.15 : 0.15)
    }
  }

  const currentPresetLabel =
    PRESET_LIST.find((p) => p.id === activePreset)?.label ?? (autoRotate ? "360°" : "Free")

  return (
    <div
      ref={wrapperRef}
      className="overflow-hidden rounded-md border-[1.5px] border-[#1E1B18] bg-[#F5EEE0] select-none"
    >
      {/* Strictly Single-Line Compact Header Bar (Title left + Responsive View Selector right) */}
      <div className="flex h-11 flex-nowrap items-center justify-between gap-2 border-b border-[#D9CCB5] bg-[#EFE6D4] px-3 font-mono text-[10px]">
        <span
          className="min-w-0 flex-1 truncate font-bold tracking-wide text-[#1E1B18]"
          title={banner}
        >
          {banner ?? "3D ISOMETRIC DIORAMA"}
        </span>

        {/* Responsive View Selector: Inline StageCameraBar on wide, Compact Dropdown on narrow/mobile */}
        {!isCompact ? (
          <div className="shrink-0">
            <StageCameraBar
              autoRotate={autoRotate}
              activePreset={activePreset}
              onSelectPreset={selectPreset}
              onToggleAutoRotate={toggleAutoRotate}
            />
          </div>
        ) : (
          <div className="relative flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className="flex h-8 items-center gap-1 rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] px-2 font-mono text-[10px] font-bold text-[var(--ink-primary)] shadow-[1.5px_1.5px_0_var(--ink-primary)]"
              aria-expanded={dropdownOpen}
            >
              <Video className="size-3 text-[#EC8B53]" />
              <span>{currentPresetLabel}</span>
              <ChevronDown className="size-3" />
            </button>

            <button
              type="button"
              onClick={toggleAutoRotate}
              className={`flex h-8 items-center gap-1 rounded-sm border-[1.5px] border-[var(--ink-primary)] px-2 font-mono text-[10px] font-bold shadow-[1.5px_1.5px_0_var(--ink-primary)] ${
                autoRotate
                  ? "bg-[var(--iso-claude-orange)] text-[var(--ink-primary)]"
                  : "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
              }`}
              title="Toggle 360° turntable spin"
            >
              <RotateCw className={`size-3 ${autoRotate ? "animate-spin" : ""}`} />
            </button>

            {dropdownOpen && (
              <div className="absolute top-9 right-0 z-30 w-28 rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-1 shadow-[2px_2px_0_var(--ink-primary)]">
                {PRESET_LIST.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectPreset(p.id)}
                    className={`flex w-full items-center justify-between rounded-xs px-2 py-1 text-left font-mono text-[10px] font-bold ${
                      activePreset === p.id
                        ? "bg-[var(--iso-claude-orange)] text-[var(--ink-primary)]"
                        : "text-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)]"
                    }`}
                  >
                    <span>{p.label}</span>
                    {activePreset === p.id && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Endless Interactive 3D WebGL Canvas + Projected Labels + Floating Zoom FAB */}
      <div
        className="relative w-full"
        style={{ height: `clamp(245px, 48vw, ${height}px)` }}
        role="img"
        aria-label={ariaLabel}
      >
        <div
          ref={containerRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={resetAll}
          onContextMenu={(e) => e.preventDefault()}
          onWheel={onWheel}
          className="h-full w-full touch-pan-y cursor-grab active:cursor-grabbing"
          title="Drag: 360° orbit · Right/Shift-drag: pan · Ctrl+Wheel or FAB: zoom · Double-click: reset"
        />

        {/* Projected 3D Labels */}
        {inViewport && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {labels.map((lbl) => {
              const variantClass =
                lbl.variant === "danger"
                  ? "border-[#C43B2E] bg-[#FDECEB] text-[#C43B2E] shadow-[0_2px_0_#C43B2E]"
                  : lbl.variant === "accent"
                  ? "border-[#1E1B18] bg-[#FDF0E6] text-[#1E1B18] shadow-[0_2px_0_#1E1B18]"
                  : lbl.variant === "safe"
                  ? "border-[#1E1B18] bg-[#EBF7E8] text-[#1E1B18] shadow-[0_2px_0_#1E1B18]"
                  : "border-[#1E1B18] bg-[#FFFDF9] text-[#1E1B18] shadow-[0_2px_0_#1E1B18]"
              return (
                <div
                  key={lbl.id}
                  ref={(node) => {
                    labelRefs.current[lbl.id] = node
                  }}
                  className={`absolute top-0 left-0 inline-flex items-center gap-1 whitespace-nowrap rounded-full border-[1.5px] px-2 py-0.5 font-mono text-[9.5px] font-bold will-change-transform sm:text-[10px] ${variantClass}`}
                >
                  {lbl.icon && <span className="text-[10px] leading-none">{ICON_EMOJI[lbl.icon]}</span>}
                  <span>{lbl.text}</span>
                </div>
              )
            })}
          </div>
        )}

        {/* Floating Zoom & Reset Action Bar (FAB) docked bottom-right on the canvas */}
        <div
          className="absolute right-2.5 bottom-2.5 z-10 flex h-8 items-center gap-0.5 rounded-full border-[1.5px] border-[#1E1B18] bg-[#FFFDF9]/95 px-1.5 font-mono shadow-[2px_2px_0_#1E1B18] backdrop-blur-xs"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => adjustZoom(-0.2)}
            className="flex h-6 w-6 items-center justify-center rounded-full text-[#1E1B18] hover:bg-[#FBE9D7]"
            title="Zoom out"
          >
            <ZoomOut className="size-3.5" />
          </button>
          <span className="min-w-[30px] text-center text-[10px] font-bold text-[#1E1B18]">
            {zoomDisplay.toFixed(1)}×
          </span>
          <button
            type="button"
            onClick={() => adjustZoom(0.2)}
            className="flex h-6 w-6 items-center justify-center rounded-full text-[#1E1B18] hover:bg-[#FBE9D7]"
            title="Zoom in"
          >
            <ZoomIn className="size-3.5" />
          </button>
          <div className="mx-0.5 h-4 w-px bg-[#DBCDB5]" />
          <button
            type="button"
            onClick={resetAll}
            className="flex h-6 w-6 items-center justify-center rounded-full text-[#1E1B18] hover:bg-[#EC8B53]"
            title="Reset view, pan & zoom"
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Synchronized Live Narrative Strip — fixed min-h-[54px] (2 lines) so height NEVER jumps! */}
      {narrative && (
        <div
          className={`flex min-h-[54px] items-center gap-2.5 border-t border-[#D9CCB5] px-3 py-2 font-mono text-[11px] leading-[1.45] ${
            narrative.tone === "danger"
              ? "bg-[#FDECEB] text-[#9E2A22]"
              : narrative.tone === "safe"
              ? "bg-[#EBF5E8] text-[#1E462A]"
              : "bg-[#EFE6D4] text-[#1E1A16]"
          }`}
        >
          <span
            className={`shrink-0 rounded-xs border border-[#1E1B18] px-1.5 py-0.5 text-[9.5px] font-bold uppercase ${
              narrative.tone === "danger"
                ? "bg-[#E86A5D] text-white"
                : narrative.tone === "safe"
                ? "bg-[#66C282] text-[#1E1A16]"
                : "bg-[#EC8B53] text-[#1E1A16]"
            }`}
          >
            {narrative.step}
          </span>
          <span className="text-[11px] font-medium">{narrative.text}</span>
        </div>
      )}
    </div>
  )
}
