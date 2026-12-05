import * as React from "react"
import * as THREE from "three"
import type { FailureMode, MachineDefinition, ViewMode } from "@/types/machine"
import { MODEL_REGISTRY } from "@/models"
import { createEmptyMovingPartsState, type MovingPartsState } from "@/lib/three/types"
import { computeLiveScaleBar, parseMeters } from "@/lib/three/scale-utils"
import { stepMechanismAnimation } from "@/lib/three/animator"
import { StageScaleBar } from "./StageScaleBar"
import { StageCameraBar, getPresetAngles, type CameraPresetId } from "./StageCameraBar"
import { PartCalloutOverlay, type HoverCalloutInfo } from "./PartCalloutOverlay"

export interface MechanismCanvasProps {
  machine: MachineDefinition
  viewMode: ViewMode
  inputs: Record<string, number>
  isBroken: boolean
  failureMode?: FailureMode | null
  activeCylinderIndex?: number
  isPaused: boolean
  speedMultiplier: number
  highlightedPartId?: string | null
  scrubAngle?: number | null
  onAngleChange?: (angleDegrees: number) => void
  onSelectPart?: (partId: string | null) => void
}

export function MechanismCanvas({
  machine,
  viewMode,
  inputs,
  isBroken,
  failureMode = null,
  isPaused,
  speedMultiplier,
  highlightedPartId = null,
  scrubAngle = null,
  onAngleChange,
  onSelectPart,
}: MechanismCanvasProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const rendererRef = React.useRef<THREE.WebGLRenderer | null>(null)
  const sceneRef = React.useRef<THREE.Scene | null>(null)
  const cameraRef = React.useRef<THREE.PerspectiveCamera | null>(null)
  const partsRef = React.useRef<MovingPartsState>(createEmptyMovingPartsState())
  const raycasterRef = React.useRef(new THREE.Raycaster())

  const modelConfig = MODEL_REGISTRY[machine.id] ?? MODEL_REGISTRY["turbofan"]
  const baseDist = modelConfig.camera.dist
  const metersPerSceneUnit = React.useMemo(() => {
    const dim = machine.id === "radial-engine" ? machine.dimensions.diameter || machine.dimensions.length : machine.dimensions.length
    return parseMeters(dim) / modelConfig.sceneSpanUnits
  }, [machine, modelConfig.sceneSpanUnits])

  const camAngleRef = React.useRef({ ...modelConfig.camera })
  const autoRotateRef = React.useRef(false)
  const [autoRotate, setAutoRotate] = React.useState(false)
  const [activePreset, setActivePreset] = React.useState<CameraPresetId | null>("iso")
  const dragRef = React.useRef({ active: false, moved: false, x: 0, y: 0 })
  const [hoverInfo, setHoverInfo] = React.useState<HoverCalloutInfo | null>(null)
  const [scaleInfo, setScaleInfo] = React.useState(() =>
    computeLiveScaleBar(baseDist, 36, 720, metersPerSceneUnit, baseDist)
  )

  const effectiveHighlightId = hoverInfo?.partId ?? highlightedPartId

  // Latest props in refs for 60fps loop
  const propsRef = React.useRef({ inputs, isBroken, failureMode, isPaused, speedMultiplier, highlightedPartId: effectiveHighlightId, scrubAngle, onAngleChange })
  React.useEffect(() => {
    propsRef.current = { inputs, isBroken, failureMode, isPaused, speedMultiplier, highlightedPartId: effectiveHighlightId, scrubAngle, onAngleChange }
  }, [inputs, isBroken, failureMode, isPaused, speedMultiplier, effectiveHighlightId, scrubAngle, onAngleChange])

  const syncScaleBar = React.useCallback(() => {
    const h = containerRef.current?.clientHeight || 720
    setScaleInfo(computeLiveScaleBar(camAngleRef.current.dist, 36, h, metersPerSceneUnit, baseDist))
  }, [metersPerSceneUnit, baseDist])

  React.useEffect(() => {
    camAngleRef.current = { ...modelConfig.camera }
    syncScaleBar()
  }, [machine.id, modelConfig.camera, syncScaleBar])

  // Scene bootstrap & animation loop
  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new THREE.Scene()
    sceneRef.current = scene
    const camera = new THREE.PerspectiveCamera(36, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 100)
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" })
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.localClippingEnabled = true
    rendererRef.current = renderer
    container.appendChild(renderer.domElement)

    // Warm Drafting Studio Lights
    scene.add(new THREE.AmbientLight(0xfffbf2, 1.55))
    const keyLight = new THREE.DirectionalLight(0xfff8ed, 2.25)
    keyLight.position.set(8, 10, 9)
    scene.add(keyLight)
    const fillLight = new THREE.DirectionalLight(0xdbe7f6, 1.1)
    fillLight.position.set(-7, 3, -6)
    scene.add(fillLight)

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 34),
      new THREE.ShadowMaterial({ opacity: 0.14, color: 0x5c5242 })
    )
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -2.1
    ground.raycast = () => {}
    scene.add(ground)

    const parts = createEmptyMovingPartsState()
    partsRef.current = parts
    modelConfig.builder(scene, parts)

    let animId = 0
    let lastTime = performance.now()
    let elapsed = 0
    let rotSpeed = 0
    let crankAngle = 0
    let lastReport = 0

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate)
      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now
      const { inputs: inp, isBroken: broken, failureMode: fm, isPaused: paused, speedMultiplier: mult, highlightedPartId: hlId, scrubAngle: scrub, onAngleChange: reportAngle } = propsRef.current

      const inputFactor =
        (inp["throttle"] ? inp["throttle"] / 85 : 1) *
        (inp["rpm"] ? inp["rpm"] / 2100 : 1) *
        (inp["fanSpeed"] ? inp["fanSpeed"] / 80 : 1)

      if (scrub !== null && scrub !== undefined) {
        crankAngle = (scrub * Math.PI) / 180
        rotSpeed = crankAngle
      } else if (!paused) {
        const step = dt * mult * Math.max(0.2, inputFactor) * (broken ? 0.1 : 1)
        elapsed += dt * mult
        rotSpeed += step * 3.1
        crankAngle += step * 3.1
        if (now - lastReport > 45 && reportAngle) {
          lastReport = now
          reportAngle(((Math.round((crankAngle * 180) / Math.PI) % 720) + 720) % 720)
        }
      }

      // Full 360° spherical orbit + optional turntable auto-rotate
      if (autoRotateRef.current && !dragRef.current.active) {
        camAngleRef.current.az = (camAngleRef.current.az + dt * 28) % 360
      }
      const { az, el, dist } = camAngleRef.current
      const phi = THREE.MathUtils.degToRad(90 - el)
      const theta = THREE.MathUtils.degToRad(az)
      camera.position.set(dist * Math.sin(phi) * Math.sin(theta), dist * Math.cos(phi), dist * Math.sin(phi) * Math.cos(theta))
      camera.lookAt(0, 0, 0)

      // Mechanical Rotors, Kinematics, Wind Waves, Highlights & Multi-Effect Failure VFX
      stepMechanismAnimation({ scene, parts, dt, now, elapsed, rotSpeed, crankAngle, inputFactor, isBroken: broken, failureMode: fm, highlightedPartId: hlId })
      renderer.render(scene, camera)
    }

    animId = requestAnimationFrame(animate)

    const onResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return
      cameraRef.current.aspect = container.clientWidth / Math.max(1, container.clientHeight)
      cameraRef.current.updateProjectionMatrix()
      rendererRef.current.setSize(container.clientWidth, container.clientHeight)
      syncScaleBar()
    }
    syncScaleBar()
    window.addEventListener("resize", onResize)

    return () => {
      window.removeEventListener("resize", onResize)
      cancelAnimationFrame(animId)
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement)
      renderer.dispose()
    }
  }, [machine.id, modelConfig, syncScaleBar])

  // ViewMode transitions (Solid = complete closed casing, Cutaway = open shells, Exploded, X-Ray)
  React.useEffect(() => {
    const parts = partsRef.current
    const hasCustomCutaway = parts.cutawayShells.length > 0
    parts.cutawayShells.forEach((shell) => (shell.visible = viewMode !== "cutaway"))
    parts.explodables.forEach(({ mesh, basePos, explodeDir }) => {
      mesh.position.copy(basePos)
      if (viewMode === "exploded") mesh.position.add(explodeDir)
    })
    parts.materials.forEach((m) => {
      m.clippingPlanes = viewMode === "cutaway" && !hasCustomCutaway ? [parts.clippingPlane] : []
      m.transparent = viewMode === "xray"
      m.opacity = viewMode === "xray" ? 0.34 : 1.0
      m.needsUpdate = true
    })
  }, [viewMode, machine.id])

  // Direct 3D Raycast Hit Helper
  const raycastPartId = (clientX: number, clientY: number): string | null => {
    const container = containerRef.current
    const camera = cameraRef.current
    const scene = sceneRef.current
    if (!container || !camera || !scene) return null
    const rect = container.getBoundingClientRect()
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
    raycasterRef.current.setFromCamera(ndc, camera)
    const hits = raycasterRef.current.intersectObjects(scene.children, true)
    for (const h of hits) {
      if (h.object.userData?.partId) return h.object.userData.partId as string
    }
    return null
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.x
      const dy = e.clientY - dragRef.current.y
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragRef.current.moved = true
      dragRef.current.x = e.clientX
      dragRef.current.y = e.clientY
      camAngleRef.current.az = (camAngleRef.current.az + dx * 0.45 + 360) % 360
      camAngleRef.current.el = Math.max(-82, Math.min(82, camAngleRef.current.el - dy * 0.45))
      if (activePreset !== null) setActivePreset(null)
      return
    }
    const hitId = raycastPartId(e.clientX, e.clientY)
    if (hitId) {
      const rect = containerRef.current!.getBoundingClientRect()
      const partObj = machine.parts.find((p) => p.id === hitId)
      setHoverInfo({
        partId: hitId,
        partName: partObj?.name ?? hitId,
        role: partObj?.role ?? "Interactive mechanical sub-assembly",
        material: partObj?.material ?? "Engineered Alloy",
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        containerWidth: rect.width,
      })
    } else if (hoverInfo) {
      setHoverInfo(null)
    }
  }

  const handleMouseUp = (e: React.MouseEvent) => {
    const wasClick = dragRef.current.active && !dragRef.current.moved
    dragRef.current.active = false
    if (wasClick && onSelectPart) {
      const hitId = raycastPartId(e.clientX, e.clientY)
      if (hitId) onSelectPart(hitId === highlightedPartId ? null : hitId)
    }
  }

  const adjustZoom = (factor: number) => {
    const maxDistance = baseDist * 8
    camAngleRef.current.dist = Math.max(2.4, Math.min(maxDistance, camAngleRef.current.dist * factor))
    syncScaleBar()
  }

  const handleSelectPreset = (preset: CameraPresetId) => {
    const next = getPresetAngles(preset, modelConfig.camera)
    camAngleRef.current.az = next.az
    camAngleRef.current.el = next.el
    autoRotateRef.current = false
    setAutoRotate(false)
    setActivePreset(preset)
  }

  const handleToggleAutoRotate = () => {
    const next = !autoRotateRef.current
    autoRotateRef.current = next
    setAutoRotate(next)
    if (next) setActivePreset(null)
  }

  return (
    <div
      ref={containerRef}
      className={`relative size-full select-none iso-stage-bg overflow-hidden ${hoverInfo ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}`}
      onMouseDown={(e) => (dragRef.current = { active: true, moved: false, x: e.clientX, y: e.clientY })}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => { dragRef.current.active = false; setHoverInfo(null) }}
      onWheel={(e) => adjustZoom(Math.exp(e.deltaY * 0.0012))}
    >
      <PartCalloutOverlay info={hoverInfo} />
      <StageCameraBar autoRotate={autoRotate} activePreset={activePreset} onSelectPreset={handleSelectPreset} onToggleAutoRotate={handleToggleAutoRotate} />
      <StageScaleBar scaleInfo={scaleInfo} onZoomIn={() => adjustZoom(1 / 1.25)} onZoomOut={() => adjustZoom(1.25)} onResetZoom={() => { camAngleRef.current.dist = baseDist; syncScaleBar() }} />
    </div>
  )
}
