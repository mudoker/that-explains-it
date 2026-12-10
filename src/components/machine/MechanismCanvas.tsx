import * as React from "react"
import * as THREE from "three"
import type { AssemblyMode, FailureMode, MachineDefinition, ViewMode } from "@/types/machine"
import { MODEL_REGISTRY } from "@/models"
import { createEmptyMovingPartsState, type MovingPartsState } from "@/lib/three/types"
import { computeLiveScaleBar, parseMeters } from "@/lib/three/scale-utils"
import { stepMechanismAnimation } from "@/lib/three/animator"
import { StageScaleBar } from "./StageScaleBar"
import { getPresetAngles, type CameraPresetId } from "./StageCameraBar"
import { PartCalloutOverlay, type HoverCalloutInfo } from "./PartCalloutOverlay"

function getFitFrame(bounds: THREE.Box3, focusBounds: THREE.Box3, azimuth: number, elevation: number, width: number, height: number, fovDegrees: number) {
  const aspect = width / Math.max(1, height)
  const verticalFov = THREE.MathUtils.degToRad(fovDegrees)
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * aspect)
  const phi = THREE.MathUtils.degToRad(90 - elevation)
  const theta = THREE.MathUtils.degToRad(azimuth)
  const direction = new THREE.Vector3(Math.sin(phi) * Math.sin(theta), Math.cos(phi), Math.sin(phi) * Math.cos(theta)).normalize()
  const forward = direction.clone().negate()
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize()
  const up = new THREE.Vector3().crossVectors(right, forward).normalize()
  const corners = [
    [bounds.min.x, bounds.min.y, bounds.min.z], [bounds.min.x, bounds.min.y, bounds.max.z],
    [bounds.min.x, bounds.max.y, bounds.min.z], [bounds.min.x, bounds.max.y, bounds.max.z],
    [bounds.max.x, bounds.min.y, bounds.min.z], [bounds.max.x, bounds.min.y, bounds.max.z],
    [bounds.max.x, bounds.max.y, bounds.min.z], [bounds.max.x, bounds.max.y, bounds.max.z],
  ]
  const focusCorners = [
    [focusBounds.min.x, focusBounds.min.y, focusBounds.min.z], [focusBounds.min.x, focusBounds.min.y, focusBounds.max.z],
    [focusBounds.min.x, focusBounds.max.y, focusBounds.min.z], [focusBounds.min.x, focusBounds.max.y, focusBounds.max.z],
    [focusBounds.max.x, focusBounds.min.y, focusBounds.min.z], [focusBounds.max.x, focusBounds.min.y, focusBounds.max.z],
    [focusBounds.max.x, focusBounds.max.y, focusBounds.min.z], [focusBounds.max.x, focusBounds.max.y, focusBounds.max.z],
  ]
  const focusCenter = focusBounds.getCenter(new THREE.Vector3())
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const [x, y, z] of focusCorners) {
    const relative = new THREE.Vector3(x, y, z).sub(focusCenter)
    const projectedX = relative.dot(right)
    const projectedY = relative.dot(up)
    minX = Math.min(minX, projectedX)
    maxX = Math.max(maxX, projectedX)
    minY = Math.min(minY, projectedY)
    maxY = Math.max(maxY, projectedY)
  }
  const target = focusCenter
    .addScaledVector(right, (minX + maxX) / 2)
    .addScaledVector(up, (minY + maxY) / 2)
  let required = 0
  for (const [x, y, z] of corners) {
    const relative = new THREE.Vector3(x, y, z).sub(target)
    const depth = relative.dot(direction)
    required = Math.max(
      required,
      depth + Math.abs(relative.dot(right)) / Math.tan(horizontalFov / 2),
      depth + Math.abs(relative.dot(up)) / Math.tan(verticalFov / 2)
    )
  }
  return { distance: Math.max(0.1, required * 1.3), target }
}

type XRayMaterialState = {
  material: THREE.Material & { opacity?: number; depthWrite?: boolean; depthTest?: boolean; transparent?: boolean; side?: THREE.Side }
  opacity?: number
  depthWrite?: boolean
  depthTest?: boolean
  transparent?: boolean
  side?: THREE.Side
}

type XRayMeshState = { mesh: THREE.Mesh; renderOrder: number }

function collectXRayState(root: THREE.Object3D) {
  const materials = new Map<THREE.Material, XRayMaterialState>()
  const meshes: XRayMeshState[] = []
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    meshes.push({ mesh: object, renderOrder: object.renderOrder })
    const list = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of list) {
      if (materials.has(material)) continue
      const renderable = material as XRayMaterialState["material"]
      materials.set(material, {
        material: renderable,
        opacity: renderable.opacity,
        transparent: renderable.transparent,
        depthWrite: renderable.depthWrite,
        depthTest: renderable.depthTest,
        side: renderable.side,
      })
    }
  })
  return { materials: [...materials.values()], meshes }
}

function setXRay(state: ReturnType<typeof collectXRayState> | null, enabled: boolean) {
  if (!state) return
  for (const { material, opacity, transparent, depthWrite, depthTest, side } of state.materials) {
    if (enabled) {
      // Lower every surface's authored alpha, including glass, so stacked
      // shells cannot build back into an opaque cover.
      if (opacity !== undefined) material.opacity = opacity * 0.14
      material.transparent = true
      material.depthWrite = false
      material.depthTest = false
      material.side = THREE.DoubleSide
      material.needsUpdate = true
    } else {
      if (opacity !== undefined) material.opacity = opacity
      if (transparent !== undefined) material.transparent = transparent
      if (depthWrite !== undefined) material.depthWrite = depthWrite
      if (depthTest !== undefined) material.depthTest = depthTest
      if (side !== undefined) material.side = side
      material.needsUpdate = true
    }
  }
  state.meshes.forEach(({ mesh, renderOrder }, index) => {
    // A fixed model-space traversal order avoids camera-depth sorting, which
    // changed alpha compositing as the user orbited around the model.
    mesh.renderOrder = enabled ? index + 1 : renderOrder
  })
}

export interface MechanismCanvasProps {
  machine: MachineDefinition
  viewMode: ViewMode
  assemblyMode: AssemblyMode
  inputs: Record<string, number>
  isBroken: boolean
  failureMode?: FailureMode | null
  activeCylinderIndex?: number
  isPaused: boolean
  speedMultiplier: number
  highlightedPartId?: string | null
  scrubAngle?: number | null
  cameraPreset?: CameraPresetId | null
  autoRotate?: boolean
  onCameraPresetChange?: (preset: CameraPresetId | null) => void
  onStopAutoRotate?: () => void
  onAngleChange?: (angleDegrees: number) => void
  onSelectPart?: (partId: string | null) => void
}

export function MechanismCanvas({
  machine,
  viewMode,
  assemblyMode,
  inputs,
  isBroken,
  failureMode = null,
  isPaused,
  speedMultiplier,
  highlightedPartId = null,
  scrubAngle = null,
  cameraPreset = "iso",
  autoRotate = false,
  onCameraPresetChange,
  onStopAutoRotate,
  onAngleChange,
  onSelectPart,
}: MechanismCanvasProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const rendererRef = React.useRef<THREE.WebGLRenderer | null>(null)
  const sceneRef = React.useRef<THREE.Scene | null>(null)
  const cameraRef = React.useRef<THREE.PerspectiveCamera | null>(null)
  const partsRef = React.useRef<MovingPartsState>(createEmptyMovingPartsState())
  const xrayStateRef = React.useRef<ReturnType<typeof collectXRayState> | null>(null)
  const raycasterRef = React.useRef(new THREE.Raycaster())

  const modelConfig = MODEL_REGISTRY[machine.id] ?? MODEL_REGISTRY["turbofan"]
  const baseDist = modelConfig.camera.dist
  const fitDistanceRef = React.useRef(baseDist)
  const maxDistanceRef = React.useRef(baseDist * 8)
  const modelBoundsRef = React.useRef<THREE.Box3 | null>(null)
  const focusBoundsRef = React.useRef<THREE.Box3 | null>(null)
  const cameraTargetRef = React.useRef(new THREE.Vector3())
  const metersPerSceneUnit = React.useMemo(() => {
    const dim = machine.id === "radial-engine" ? machine.dimensions.diameter || machine.dimensions.length : machine.dimensions.length
    return parseMeters(dim) / modelConfig.sceneSpanUnits
  }, [machine, modelConfig.sceneSpanUnits])

  const camAngleRef = React.useRef({ ...modelConfig.camera })
  const autoRotateRef = React.useRef(autoRotate)
  const [hoverInfo, setHoverInfo] = React.useState<HoverCalloutInfo | null>(null)

  const [dragCursor, setDragCursor] = React.useState<"orbit" | "pan" | null>(null)
  const dragRef = React.useRef<{
    active: boolean
    moved: boolean
    button: number
    mode: "orbit" | "pan"
    x: number
    y: number
  }>({
    active: false,
    moved: false,
    button: 0,
    mode: "orbit",
    x: 0,
    y: 0,
  })

  React.useEffect(() => {
    autoRotateRef.current = autoRotate
  }, [autoRotate])
  const [scaleInfo, setScaleInfo] = React.useState(() =>
    computeLiveScaleBar(baseDist, 36, 720, metersPerSceneUnit, baseDist)
  )

  const effectiveHoverInfo = autoRotate || dragCursor !== null ? null : hoverInfo
  const effectiveHighlightId = effectiveHoverInfo?.partId ?? highlightedPartId

  // Latest props in refs for 60fps loop
  const propsRef = React.useRef({ inputs, viewMode, assemblyMode, isBroken, failureMode, isPaused, speedMultiplier, highlightedPartId: effectiveHighlightId, scrubAngle, onAngleChange })
  React.useEffect(() => {
    propsRef.current = { inputs, viewMode, assemblyMode, isBroken, failureMode, isPaused, speedMultiplier, highlightedPartId: effectiveHighlightId, scrubAngle, onAngleChange }
  }, [inputs, viewMode, assemblyMode, isBroken, failureMode, isPaused, speedMultiplier, effectiveHighlightId, scrubAngle, onAngleChange])

  const syncScaleBar = React.useCallback(() => {
    const h = containerRef.current?.clientHeight || 720
    setScaleInfo(computeLiveScaleBar(camAngleRef.current.dist, 36, h, metersPerSceneUnit, fitDistanceRef.current))
  }, [metersPerSceneUnit])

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
    const firstModelChild = scene.children.length
    modelConfig.builder(scene, parts)
    const modelRoot = scene.children.slice(firstModelChild).find((child) => child instanceof THREE.Group)
    xrayStateRef.current = modelRoot ? collectXRayState(modelRoot) : null
    modelBoundsRef.current = modelRoot ? new THREE.Box3().setFromObject(modelRoot) : null
    focusBoundsRef.current = null
    if (modelRoot) {
      const focusBounds = new THREE.Box3().makeEmpty()
      for (const child of modelRoot.children) {
        if (child.userData.frameEffect) continue
        focusBounds.union(new THREE.Box3().setFromObject(child))
      }
      focusBoundsRef.current = focusBounds.isEmpty() ? modelBoundsRef.current?.clone() ?? null : focusBounds
    }
    if (modelBoundsRef.current && parts.soundWaves.length) {
      modelRoot?.updateWorldMatrix(true, true)
      for (const wave of parts.soundWaves) {
        const waveGroup = wave.mesh.parent
        if (!waveGroup) continue
        waveGroup.updateWorldMatrix(true, false)
        wave.mesh.geometry.computeBoundingSphere()
        const origin = waveGroup.getWorldPosition(new THREE.Vector3())
        const direction = new THREE.Vector3(0, 0, 1).applyQuaternion(waveGroup.getWorldQuaternion(new THREE.Quaternion())).normalize()
        const end = origin.clone().addScaledVector(direction, wave.maxDist)
        const radius = (wave.mesh.geometry.boundingSphere?.radius ?? 0.5) * wave.maxScale
        modelBoundsRef.current.union(new THREE.Box3().setFromPoints([origin, end]).expandByScalar(radius))
      }
    }

    const fitToDrawPane = () => {
      const bounds = modelBoundsRef.current
      const width = container.clientWidth
      const height = container.clientHeight
      if (!bounds || width <= 0 || height <= 0) return
      const focusBounds = focusBoundsRef.current ?? bounds
      const fitFrame = getFitFrame(bounds, focusBounds, camAngleRef.current.az, camAngleRef.current.el, width, height, camera.fov)
      cameraTargetRef.current.copy(fitFrame.target)
      const fitDistance = fitFrame.distance
      fitDistanceRef.current = fitDistance
      maxDistanceRef.current = fitDistance * 8
      camAngleRef.current.dist = fitDistance
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      syncScaleBar()
    }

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
      const { inputs: inp, assemblyMode: am, isBroken: broken, failureMode: fm, isPaused: paused, speedMultiplier: mult, highlightedPartId: hlId, scrubAngle: scrub, onAngleChange: reportAngle } = propsRef.current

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
      camera.position.set(cameraTargetRef.current.x + dist * Math.sin(phi) * Math.sin(theta), cameraTargetRef.current.y + dist * Math.cos(phi), cameraTargetRef.current.z + dist * Math.sin(phi) * Math.cos(theta))
      camera.lookAt(cameraTargetRef.current)

      // Mechanical Rotors, Kinematics, Wind Waves, Highlights & Multi-Effect Failure VFX
      stepMechanismAnimation({ scene, parts, dt, now, elapsed, rotSpeed, crankAngle, inputFactor, isBroken: broken, isExploded: am === "exploded", failureMode: fm, highlightedPartId: hlId })
      renderer.render(scene, camera)
    }

    animId = requestAnimationFrame(animate)

    const onResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return
      fitToDrawPane()
    }
    fitToDrawPane()
    window.addEventListener("resize", onResize)
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null
    resizeObserver?.observe(container)

    return () => {
      window.removeEventListener("resize", onResize)
      resizeObserver?.disconnect()
      cancelAnimationFrame(animId)
      setXRay(xrayStateRef.current, false)
      xrayStateRef.current = null
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement)
      renderer.dispose()
    }
  }, [machine.id, modelConfig, syncScaleBar])

  // ViewMode transitions (Solid = complete closed casing, Cutaway = open shells, Exploded, X-Ray)
  React.useEffect(() => {
    const parts = partsRef.current
    const hasCustomCutaway = parts.cutawayShells.length > 0
    setXRay(xrayStateRef.current, viewMode === "xray")
    parts.cutawayShells.forEach((shell) => (shell.visible = viewMode !== "cutaway"))
    parts.materials.forEach((m) => {
      m.clippingPlanes = viewMode === "cutaway" && !hasCustomCutaway ? [parts.clippingPlane] : []
      m.needsUpdate = true
    })
  }, [viewMode, machine.id])

  // Assembly state composes independently with Solid, Section, or X-Ray.
  React.useEffect(() => {
    partsRef.current.explodables.forEach(({ mesh, basePos, explodeDir }) => {
      mesh.position.copy(basePos)
      if (assemblyMode === "exploded") mesh.position.add(explodeDir)
    })
  }, [assemblyMode, machine.id])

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

  const handleMouseDown = (e: React.MouseEvent) => {
    // Hide annotation callout on interaction
    setHoverInfo(null)

    // Middle mouse drag orbits; auto-rotate is only controlled by its button.
    if (e.button === 1) {
      e.preventDefault()
      dragRef.current = {
        active: true,
        moved: false,
        button: 1,
        mode: "orbit",
        x: e.clientX,
        y: e.clientY,
      }
      setDragCursor("orbit")
      return
    }

    // Right Click: Drag / Pan across screen plane
    if (e.button === 2) {
      e.preventDefault()
      dragRef.current = {
        active: true,
        moved: false,
        button: 2,
        mode: "pan",
        x: e.clientX,
        y: e.clientY,
      }
      setDragCursor("pan")
      return
    }

    // Left Click: Orbit when dragged, Select when clicked (Shift+Left Click also pans)
    if (e.button === 0) {
      const mode = e.shiftKey ? "pan" : "orbit"
      dragRef.current = {
        active: true,
        moved: false,
        button: 0,
        mode,
        x: e.clientX,
        y: e.clientY,
      }
      setDragCursor(mode)
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (dragRef.current.active) {
      // Always hide annotation callout while dragging or orbiting
      if (hoverInfo) setHoverInfo(null)
      const dx = e.clientX - dragRef.current.x
      const dy = e.clientY - dragRef.current.y
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        dragRef.current.moved = true
        if (dragRef.current.mode === "orbit" && autoRotateRef.current) {
          autoRotateRef.current = false
          onStopAutoRotate?.()
        }
      }
      dragRef.current.x = e.clientX
      dragRef.current.y = e.clientY

      if (dragRef.current.mode === "pan") {
        // Dragging / panning camera target across screen plane
        const camera = cameraRef.current
        const container = containerRef.current
        if (camera && container) {
          const dist = camAngleRef.current.dist
          const fovRad = THREE.MathUtils.degToRad(camera.fov)
          const targetHeight = 2 * Math.tan(fovRad / 2) * dist
          const targetWidth = targetHeight * camera.aspect
          const factorX = targetWidth / Math.max(1, container.clientWidth)
          const factorY = targetHeight / Math.max(1, container.clientHeight)

          const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0)
          const up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1)

          cameraTargetRef.current.addScaledVector(right, -dx * factorX)
          cameraTargetRef.current.addScaledVector(up, dy * factorY)
        }
      } else {
        // Orbit / spin around camera target
        camAngleRef.current.az = (camAngleRef.current.az + dx * 0.45 + 360) % 360
        camAngleRef.current.el = Math.max(-82, Math.min(82, camAngleRef.current.el - dy * 0.45))
        if (onCameraPresetChange) onCameraPresetChange(null)
      }
      return
    }

    // Do not show callout annotations while turntable auto-rotation is active
    if (autoRotateRef.current) {
      if (hoverInfo) setHoverInfo(null)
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
    const btn = dragRef.current.button
    dragRef.current.active = false
    setDragCursor(null)
    if (wasClick && btn === 0 && onSelectPart) {
      const hitId = raycastPartId(e.clientX, e.clientY)
      if (hitId) onSelectPart(hitId === highlightedPartId ? null : hitId)
    }
  }

  const adjustZoom = (factor: number) => {
    if (hoverInfo) setHoverInfo(null)
    const maxDistance = maxDistanceRef.current
    camAngleRef.current.dist = Math.max(2.4, Math.min(maxDistance, camAngleRef.current.dist * factor))
    syncScaleBar()
  }

  React.useEffect(() => {
    if (!cameraPreset) return
    const next = getPresetAngles(cameraPreset, modelConfig.camera)
    camAngleRef.current.az = next.az
    camAngleRef.current.el = next.el
    const bounds = modelBoundsRef.current
    const container = containerRef.current
    if (bounds && container) {
      const fitFrame = getFitFrame(
        bounds,
        focusBoundsRef.current ?? bounds,
        next.az,
        next.el,
        container.clientWidth,
        container.clientHeight,
        cameraRef.current?.fov ?? 36
      )
      const fitDistance = fitFrame.distance
      fitDistanceRef.current = fitDistance
      maxDistanceRef.current = fitDistance * 8
      camAngleRef.current.dist = fitDistance
      cameraTargetRef.current.copy(fitFrame.target)
      syncScaleBar()
    }
  }, [cameraPreset, modelConfig.camera, syncScaleBar])

  const cursorClass =
    dragCursor === "pan"
      ? "cursor-move"
      : dragCursor === "orbit"
      ? "cursor-grabbing"
      : hoverInfo
      ? "cursor-pointer"
      : "cursor-grab active:cursor-grabbing"

  return (
    <div
      ref={containerRef}
      className={`relative size-full select-none iso-stage-bg overflow-hidden ${cursorClass}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onContextMenu={(e) => e.preventDefault()}
      onMouseLeave={() => {
        dragRef.current.active = false
        setDragCursor(null)
        setHoverInfo(null)
      }}
      onWheel={(e) => adjustZoom(Math.exp(e.deltaY * 0.0012))}
    >
      <PartCalloutOverlay info={effectiveHoverInfo} />
      <StageScaleBar
        scaleInfo={scaleInfo}
        onZoomIn={() => adjustZoom(1 / 1.25)}
        onZoomOut={() => adjustZoom(1.25)}
        onResetZoom={() => {
          camAngleRef.current.dist = fitDistanceRef.current
          const bounds = modelBoundsRef.current
          const container = containerRef.current
          if (bounds && container) {
            const fitFrame = getFitFrame(
              bounds,
              focusBoundsRef.current ?? bounds,
              camAngleRef.current.az,
              camAngleRef.current.el,
              container.clientWidth,
              container.clientHeight,
              cameraRef.current?.fov ?? 36
            )
            cameraTargetRef.current.copy(fitFrame.target)
          }
          syncScaleBar()
        }}
      />
    </div>
  )
}
