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

type SectionAxis = "x" | "z"

type SectionTool = {
  plane: THREE.Plane
  sheet: THREE.Mesh
  edge: THREE.LineSegments
  handle: THREE.Mesh
  axis: SectionAxis
  group: THREE.Group
}

type ClipMaterialState = {
  material: THREE.Material
  clippingPlanes: THREE.Plane[] | null
  clipIntersection: boolean
}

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

function collectClipMaterialStates(root: THREE.Object3D): ClipMaterialState[] {
  const materials = new Set<THREE.Material>()
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh || object instanceof THREE.Line)) return
    const list = Array.isArray(object.material) ? object.material : [object.material]
    list.forEach((material) => materials.add(material))
  })
  return [...materials].map((material) => ({
    material,
    clippingPlanes: material.clippingPlanes,
    clipIntersection: material.clipIntersection,
  }))
}

function createSectionTools(scene: THREE.Scene, bounds: THREE.Box3) {
  const size = bounds.getSize(new THREE.Vector3())
  const center = bounds.getCenter(new THREE.Vector3())
  const safe = (value: number) => Math.max(value, 0.2)
  // Start with both cuts just outside the model so entering Section preserves
  // the complete assembly. Dragging either plane inward progressively reveals
  // the interior instead of opening a large chunk immediately.
  const initialX = bounds.max.x + safe(size.x) * 0.04
  const initialZ = bounds.max.z + safe(size.z) * 0.04
  const planes = [
    // Three's shader clips the half-space opposite Plane.distanceToPoint's
    // positive side, so the normals point back toward the kept model volume.
    new THREE.Plane(new THREE.Vector3(-1, 0, 0), initialX),
    new THREE.Plane(new THREE.Vector3(0, 0, -1), initialZ),
  ]
  const makeTool = (axis: SectionAxis, plane: THREE.Plane, x: number, z: number, width: number, height: number, color: number): SectionTool => {
    const group = new THREE.Group()
    group.visible = false
    const sheetMaterial = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.055,
      side: THREE.DoubleSide,
      depthWrite: false,
      depthTest: false,
    })
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(width, height), sheetMaterial)
    if (axis === "x") sheet.rotation.y = Math.PI / 2
    sheet.position.set(x, center.y, z)
    sheet.userData.sectionAxis = axis
    sheet.renderOrder = 10000
    group.add(sheet)

    const edgeMaterial = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.8, depthTest: false })
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(sheet.geometry), edgeMaterial)
    edge.position.copy(sheet.position)
    edge.rotation.copy(sheet.rotation)
    edge.userData.sectionAxis = axis
    edge.renderOrder = 10001
    edge.raycast = () => {}
    group.add(edge)

    const handleMaterial = new THREE.MeshBasicMaterial({ color, depthTest: false })
    const handle = new THREE.Mesh(new THREE.SphereGeometry(Math.max(0.045, Math.max(size.x, size.y, size.z) * 0.025), 16, 12), handleMaterial)
    handle.position.set(x, center.y, z)
    handle.userData.sectionAxis = axis
    handle.renderOrder = 10002
    group.add(handle)

    scene.add(group)
    return { plane, sheet, edge, handle, axis, group }
  }
  const xTool = makeTool("x", planes[0], initialX, center.z, safe(size.z) * 1.15, safe(size.y) * 1.15, 0xec8b53)
  const zTool = makeTool("z", planes[1], center.x, initialZ, safe(size.x) * 1.15, safe(size.y) * 1.15, 0x2499c5)
  return {
    tools: [xTool, zTool],
    planes,
    center,
    bounds,
  }
}

function disposeSectionTools(section: ReturnType<typeof createSectionTools> | null) {
  section?.tools.forEach(({ group }) => {
    group.traverse((object) => {
      if (!(object instanceof THREE.Mesh || object instanceof THREE.LineSegments)) return
      object.geometry.dispose()
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      materials.forEach((material) => material.dispose())
    })
    group.removeFromParent()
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
  const clipMaterialStatesRef = React.useRef<ClipMaterialState[]>([])
  const sectionToolsRef = React.useRef<ReturnType<typeof createSectionTools> | null>(null)
  const raycasterRef = React.useRef(new THREE.Raycaster())

  const modelConfig = MODEL_REGISTRY[machine.id] ?? MODEL_REGISTRY["turbofan"]
  const baseDist = modelConfig.camera.dist
  const fitDistanceRef = React.useRef(baseDist)
  const maxDistanceRef = React.useRef(baseDist * 8)
  const modelBoundsRef = React.useRef<THREE.Box3 | null>(null)
  const focusBoundsRef = React.useRef<THREE.Box3 | null>(null)
  const modelRootRef = React.useRef<THREE.Object3D | null>(null)
  const cameraTargetRef = React.useRef(new THREE.Vector3())
  const metersPerSceneUnit = React.useMemo(() => {
    const dim = machine.id === "radial-engine" ? machine.dimensions.diameter || machine.dimensions.length : machine.dimensions.length
    return parseMeters(dim) / modelConfig.sceneSpanUnits
  }, [machine, modelConfig.sceneSpanUnits])

  const camAngleRef = React.useRef({ ...modelConfig.camera })
  const autoRotateRef = React.useRef(autoRotate)
  const [hoverInfo, setHoverInfo] = React.useState<HoverCalloutInfo | null>(null)

  const [dragCursor, setDragCursor] = React.useState<"orbit" | "pan" | "section" | null>(null)
  const dragRef = React.useRef<{
    active: boolean
    moved: boolean
    button: number
    mode: "orbit" | "pan" | "section-x" | "section-z"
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5))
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
    const maxAniso = renderer.capabilities.getMaxAnisotropy()
    scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      for (const m of mats) {
        if ("map" in m && m.map instanceof THREE.Texture) {
          m.map.anisotropy = Math.min(m.map.anisotropy || maxAniso, maxAniso)
          m.map.needsUpdate = true
        }
      }
    })
    const modelRoot = scene.children.slice(firstModelChild).find((child) => child instanceof THREE.Group)
    modelRootRef.current = modelRoot ?? null
    xrayStateRef.current = modelRoot ? collectXRayState(modelRoot) : null
    clipMaterialStatesRef.current = modelRoot ? collectClipMaterialStates(modelRoot) : []
    disposeSectionTools(sectionToolsRef.current)
    modelBoundsRef.current = modelRoot ? new THREE.Box3().setFromObject(modelRoot) : null
    sectionToolsRef.current = modelBoundsRef.current ? createSectionTools(scene, modelBoundsRef.current) : null

    // A scene can rebuild while React keeps the toolbar state. Reapply the
    // selected modes to the new meshes so controls and rendering stay aligned.
    const currentViewMode = propsRef.current.viewMode
    setXRay(xrayStateRef.current, currentViewMode === "xray")
    parts.cutawayShells.forEach((shell) => { shell.visible = true })
    sectionToolsRef.current?.tools.forEach(({ group }) => { group.visible = currentViewMode === "cutaway" })
    clipMaterialStatesRef.current.forEach(({ material, clippingPlanes, clipIntersection }) => {
      material.clippingPlanes = currentViewMode === "cutaway"
        ? sectionToolsRef.current?.planes ?? [parts.clippingPlane]
        : clippingPlanes
      material.clipIntersection = currentViewMode === "cutaway" ? false : clipIntersection
      material.needsUpdate = true
    })
    parts.explodables.forEach(({ mesh, basePos, explodeDir }) => {
      mesh.position.copy(basePos)
      if (propsRef.current.assemblyMode === "exploded") mesh.position.add(explodeDir)
    })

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
        (inp["fanSpeed"] ? inp["fanSpeed"] / 80 : 1) *
        (inp["accelerator"] ? 0.4 + (inp["accelerator"] / 100) * 1.1 : 1) *
        (inp["speedKmh"] ? 0.4 + (inp["speedKmh"] / 180) * 1.2 : 1) *
        (inp["mistLevel"] ? 0.4 + (inp["mistLevel"] / 100) * 1.1 : 1) *
        (inp["blowerPct"] ? 0.5 + (inp["blowerPct"] / 100) * 0.9 : 1) *
        (inp["volume"] ? 0.4 + (inp["volume"] / 100) * 1.2 : 1) *
        (inp["inputPower"] ? 0.4 + (inp["inputPower"] / 18) * 0.9 : 1) *
        (inp["channelBw"] ? 0.5 + (inp["channelBw"] / 160) * 0.9 : 1) *
        (inp["gasFlow"] ? 0.4 + (inp["gasFlow"] / 65) * 0.9 : 1) *
        (inp["refreshHz"] ? 0.6 + (inp["refreshHz"] / 144) * 0.8 : 1)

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
        camAngleRef.current.az = ((camAngleRef.current.az - dt * 28) % 360 + 360) % 360
      }
      const { az, el, dist } = camAngleRef.current
      const phi = THREE.MathUtils.degToRad(90 - el)
      const theta = THREE.MathUtils.degToRad(az)
      camera.position.set(cameraTargetRef.current.x + dist * Math.sin(phi) * Math.sin(theta), cameraTargetRef.current.y + dist * Math.cos(phi), cameraTargetRef.current.z + dist * Math.sin(phi) * Math.cos(theta))
      camera.lookAt(cameraTargetRef.current)

      // Mechanical Rotors, Kinematics, Wind Waves, Highlights, Live Input Visuals & Failure VFX
      stepMechanismAnimation({
        scene,
        parts,
        machineId: machine.id,
        inputs: inp,
        dt,
        now,
        elapsed,
        rotSpeed,
        crankAngle,
        inputFactor,
        isBroken: broken,
        isExploded: am === "exploded",
        failureMode: fm,
        highlightedPartId: hlId,
      })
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
      disposeSectionTools(sectionToolsRef.current)
      sectionToolsRef.current = null
      clipMaterialStatesRef.current = []
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement)
      renderer.dispose()
    }
  }, [machine.id, modelConfig, syncScaleBar])

  // ViewMode transitions (Solid = complete closed casing, Cutaway = open shells, Exploded, X-Ray)
  React.useEffect(() => {
    const parts = partsRef.current
    setXRay(xrayStateRef.current, viewMode === "xray")
    // Keep the authored outer shells in place. The adjustable planes make the
    // local section opening; hiding these covers here removed the whole shell.
    parts.cutawayShells.forEach((shell) => (shell.visible = true))
    sectionToolsRef.current?.tools.forEach(({ group }) => { group.visible = viewMode === "cutaway" })
    clipMaterialStatesRef.current.forEach(({ material, clippingPlanes, clipIntersection }) => {
      material.clippingPlanes = viewMode === "cutaway"
        ? sectionToolsRef.current?.planes ?? [parts.clippingPlane]
        : clippingPlanes
      // Default clipping removes the union of the two positive half-spaces,
      // opening both crossing planes. Keep each material's setting elsewhere.
      material.clipIntersection = viewMode === "cutaway" ? false : clipIntersection
      material.needsUpdate = true
    })
  }, [viewMode, machine.id])

  // Assembly state composes independently with Solid, Section, or X-Ray.
  React.useEffect(() => {
    partsRef.current.explodables.forEach(({ mesh, basePos, explodeDir }) => {
      mesh.position.copy(basePos)
      if (assemblyMode === "exploded") mesh.position.add(explodeDir)
    })
  }, [assemblyMode, machine.id])

  // Direct 3D Raycast Hit Helper — strictly respects front-to-back occlusion order
  // and active cutaway clipping planes so solid outer cases are never bypassed.
  const raycastPartId = (clientX: number, clientY: number): string | null => {
    const container = containerRef.current
    const camera = cameraRef.current
    const modelRoot = modelRootRef.current
    if (!container || !camera || !modelRoot) return null
    const rect = container.getBoundingClientRect()
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
    raycasterRef.current.setFromCamera(ndc, camera)

    const hits = raycasterRef.current.intersectObject(modelRoot, true)
    const activeViewMode = propsRef.current.viewMode
    const activePlanes = activeViewMode === "cutaway" ? sectionToolsRef.current?.planes ?? [] : []

    const isVisibleInTree = (obj: THREE.Object3D): boolean => {
      let cur: THREE.Object3D | null = obj
      while (cur) {
        if (!cur.visible || cur.userData?.frameEffect) return false
        cur = cur.parent
      }
      return true
    }

    const resolvePartId = (obj: THREE.Object3D): string | null => {
      let cur: THREE.Object3D | null = obj
      while (cur) {
        if (typeof cur.userData?.partId === "string" && cur.userData.partId.length > 0) {
          return cur.userData.partId as string
        }
        cur = cur.parent
      }
      return null
    }

    for (const h of hits) {
      // Only consider solid model meshes (ignore ink LineSegments, VFX sprites, hidden parts)
      if (!(h.object instanceof THREE.Mesh)) continue
      if (!isVisibleInTree(h.object)) continue

      // Ignore intersections that were sliced away by active Section clipping planes
      if (activePlanes.length > 0 && activePlanes.some((plane) => plane.distanceToPoint(h.point) < -1e-4)) {
        continue
      }

      // Check material opacity: invisible/zero-opacity helper meshes don't occlude
      const mat = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material
      if (mat && mat.transparent && mat.opacity <= 0.02) continue

      const partId = resolvePartId(h.object)

      // Strict occlusion order: in Solid & Section modes, the nearest visible solid surface
      // ALWAYS wins (never bypass an opaque outer case to highlight hidden interior parts).
      if (activeViewMode !== "xray") {
        return partId
      }

      if (partId) return partId
    }
    return null
  }

  const raycastSectionAxis = (clientX: number, clientY: number): SectionAxis | null => {
    const container = containerRef.current
    const camera = cameraRef.current
    const section = sectionToolsRef.current
    if (!container || !camera || !section) return null
    const rect = container.getBoundingClientRect()
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
    raycasterRef.current.setFromCamera(ndc, camera)
    const targets = section.tools.flatMap(({ handle, sheet }) => [handle, sheet])
    const hit = raycasterRef.current.intersectObjects(targets, false)[0]
    return (hit?.object.userData.sectionAxis as SectionAxis | undefined) ?? null
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    // Hide annotation callout on interaction
    setHoverInfo(null)

    if (e.button === 0 && viewMode === "cutaway") {
      const sectionAxis = raycastSectionAxis(e.clientX, e.clientY)
      if (sectionAxis) {
        e.preventDefault()
        if (autoRotateRef.current) {
          autoRotateRef.current = false
          onStopAutoRotate?.()
        }
        dragRef.current = {
          active: true,
          moved: false,
          button: 0,
          mode: `section-${sectionAxis}`,
          x: e.clientX,
          y: e.clientY,
        }
        setDragCursor("section")
        return
      }
    }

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

      if (dragRef.current.mode === "section-x" || dragRef.current.mode === "section-z") {
        const container = containerRef.current
        const camera = cameraRef.current
        const section = sectionToolsRef.current
        if (container && camera && section) {
          const axis: SectionAxis = dragRef.current.mode === "section-x" ? "x" : "z"
          const tool = section.tools.find((candidate) => candidate.axis === axis)
          if (tool) {
            camera.updateMatrixWorld()
            const worldPerPixel = container.clientHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camAngleRef.current.dist)
            const cameraRight = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0)
            const cameraUp = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1)
            const axisVector = axis === "x" ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1)
            const projectedX = axisVector.dot(cameraRight) * worldPerPixel
            const projectedY = -axisVector.dot(cameraUp) * worldPerPixel
            const projectedLengthSquared = projectedX * projectedX + projectedY * projectedY
            if (projectedLengthSquared > 0.001) {
              const delta = (dx * projectedX + dy * projectedY) / projectedLengthSquared
              const min = section.bounds.min[axis]
              const max = section.bounds.max[axis]
              const padding = Math.max((max - min) * 0.04, 0.02)
              const next = THREE.MathUtils.clamp(tool.plane.constant + delta, min - padding, max + padding)
              tool.plane.constant = next
              tool.sheet.position[axis] = next
              tool.edge.position[axis] = next
              tool.handle.position[axis] = next
            }
          }
        }
      } else if (dragRef.current.mode === "pan") {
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
        // Orbit / spin around camera target (natural trackball direction: dragging right rotates model right, dragging up tilts model up)
        camAngleRef.current.az = ((camAngleRef.current.az - dx * 0.45) % 360 + 360) % 360
        camAngleRef.current.el = Math.max(-82, Math.min(82, camAngleRef.current.el + dy * 0.45))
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
    const mode = dragRef.current.mode
    dragRef.current.active = false
    setDragCursor(null)
    if (wasClick && btn === 0 && mode === "orbit" && onSelectPart) {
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
      : dragCursor === "section"
      ? "cursor-grabbing"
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
