import * as React from "react"
import * as THREE from "three"
import type { MachineDefinition, ViewMode } from "@/types/machine"

export interface MechanismCanvasProps {
  machine: MachineDefinition
  viewMode: ViewMode
  inputs: Record<string, number>
  isBroken: boolean
  isPaused: boolean
  speedMultiplier: number
  activeCylinderIndex?: number
  highlightedPartId?: string | null
  scrubAngle?: number | null
  onAngleChange?: (angleDegrees: number) => void
}

// Helper to attach crisp Ligne Claire dark ink outlines to any mesh
function attachInkOutline(mesh: THREE.Mesh, thresholdAngle = 22, inkColor = 0x1a202c, lineWidth = 1.8) {
  const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle)
  const lineMat = new THREE.LineBasicMaterial({
    color: inkColor,
    linewidth: lineWidth,
    transparent: true,
    opacity: 0.95,
  })
  const lines = new THREE.LineSegments(edgesGeo, lineMat)
  mesh.add(lines)
  return lines
}

export function MechanismCanvas({
  machine,
  viewMode,
  inputs,
  isBroken,
  isPaused,
  speedMultiplier,
  activeCylinderIndex = 0,
  highlightedPartId = null,
  scrubAngle = null,
  onAngleChange,
}: MechanismCanvasProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const rendererRef = React.useRef<THREE.WebGLRenderer | null>(null)
  const sceneRef = React.useRef<THREE.Scene | null>(null)
  const cameraRef = React.useRef<THREE.PerspectiveCamera | null>(null)
  const animFrameRef = React.useRef<number | null>(null)

  // Moving elements refs
  const movingPartsRef = React.useRef<{
    rotors: THREE.Object3D[]
    contraRotors: THREE.Object3D[]
    camRings: THREE.Object3D[]
    pistons: { mesh: THREE.Object3D; angleOffset: number; basePos: THREE.Vector3; cylIdx: number }[]
    rockerArms: {
      rockerIntake: THREE.Object3D
      rockerExhaust: THREE.Object3D
      springIntake: THREE.Mesh
      springExhaust: THREE.Mesh
      cylIdx: number
    }[]
    sparkFlashes: { mesh: THREE.Mesh; cylIdx: number }[]
    combustionKernels: { mesh: THREE.Mesh; cylIdx: number }[]
    cylinderHeads: THREE.Mesh[]
    highlightGroups: Record<string, THREE.Object3D[]>
    explodables: { mesh: THREE.Object3D; basePos: THREE.Vector3; explodeDir: THREE.Vector3 }[]
    materials: THREE.Material[]
    clippingPlane: THREE.Plane
  }>({
    rotors: [],
    contraRotors: [],
    camRings: [],
    pistons: [],
    rockerArms: [],
    sparkFlashes: [],
    combustionKernels: [],
    cylinderHeads: [],
    highlightGroups: {},
    explodables: [],
    materials: [],
    clippingPlane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
  })

  // Dynamic simulation variables in refs
  const inputsRef = React.useRef(inputs)
  const isBrokenRef = React.useRef(isBroken)
  const isPausedRef = React.useRef(isPaused)
  const speedMultiplierRef = React.useRef(speedMultiplier)
  const activeCylRef = React.useRef(activeCylinderIndex)
  const highlightedPartRef = React.useRef(highlightedPartId)
  const scrubAngleRef = React.useRef(scrubAngle)
  const onAngleChangeRef = React.useRef(onAngleChange)

  React.useEffect(() => {
    inputsRef.current = inputs
    isBrokenRef.current = isBroken
    isPausedRef.current = isPaused
    speedMultiplierRef.current = speedMultiplier
    activeCylRef.current = activeCylinderIndex
    highlightedPartRef.current = highlightedPartId
    scrubAngleRef.current = scrubAngle
    onAngleChangeRef.current = onAngleChange
  }, [inputs, isBroken, isPaused, speedMultiplier, activeCylinderIndex, highlightedPartId, scrubAngle, onAngleChange])

  // Isometric Camera Angles (Default to clean isometric diagonal)
  const cameraAngleRef = React.useRef({ az: 42, el: 28, dist: 5.6 })
  const isDraggingRef = React.useRef(false)
  const prevMouseRef = React.useRef({ x: 0, y: 0 })

  // Initialize Three.js Scene
  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const width = container.clientWidth
    const height = container.clientHeight

    // Scene
    const scene = new THREE.Scene()
    sceneRef.current = scene

    // Camera: Isometric Perspective
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100)
    cameraRef.current = camera

    // Renderer (alpha: true so the warm drafting-paper background shows through)
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.localClippingEnabled = true
    rendererRef.current = renderer

    container.appendChild(renderer.domElement)

    // Warm Drafting Studio Lighting (Ligne Claire cel-shade illumination)
    const ambientLight = new THREE.AmbientLight(0xfffbf2, 1.5)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xfff8ed, 2.4)
    keyLight.position.set(8, 10, 9)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.width = 2048
    keyLight.shadow.mapSize.height = 2048
    keyLight.shadow.bias = -0.0001
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0xdbe7f6, 1.2)
    fillLight.position.set(-7, 3, -6)
    scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight(0xffefe0, 0.9)
    rimLight.position.set(0, -6, 5)
    scene.add(rimLight)

    // Flat Soft-Taupe Floor Contact Shadow (Warm Paper Cast)
    const groundGeo = new THREE.PlaneGeometry(32, 32)
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.16, color: 0x5c5242 })
    const ground = new THREE.Mesh(groundGeo, groundMat)
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -2.1
    ground.receiveShadow = true
    scene.add(ground)

    // Build Ligne Claire cel-shaded geometry with minute mechanical assemblies
    buildLigneClaireGeometry(machine.id, scene, movingPartsRef.current)

    // Simulation Clock & Animation Loop
    let lastTime = performance.now()
    let rotSpeed = 0
    let crankAngle = 0
    let lastReportTime = 0

    const animate = (now: number) => {
      animFrameRef.current = requestAnimationFrame(animate)

      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now

      // Check if user is scrubbing the crank angle manually
      if (scrubAngleRef.current !== null && scrubAngleRef.current !== undefined) {
        crankAngle = (scrubAngleRef.current * Math.PI) / 180
        rotSpeed = crankAngle
      } else if (!isPausedRef.current) {
        const curInputs = inputsRef.current
        const inputFactor =
          (curInputs["throttle"] ? curInputs["throttle"] / 100 : 1) *
          (curInputs["rpm"] ? curInputs["rpm"] / 2100 : 1) *
          (curInputs["manifold"] ? curInputs["manifold"] / 38 : 1) *
          (curInputs["drive"] ? curInputs["drive"] / 100 : 1)

        const speed = dt * speedMultiplierRef.current * Math.max(0.15, inputFactor) * (isBrokenRef.current ? 0.12 : 1)
        rotSpeed += speed * 3.2
        crankAngle += speed * 3.2

        // Throttled notification of live engine crank angle (0-720 deg)
        if (now - lastReportTime > 40 && onAngleChangeRef.current) {
          lastReportTime = now
          const deg = Math.round(((crankAngle * 180) / Math.PI) % 720)
          onAngleChangeRef.current((deg + 720) % 720)
        }
      }

      // Update camera position from spherical coordinates
      const { az, el, dist } = cameraAngleRef.current
      const phi = THREE.MathUtils.degToRad(90 - el)
      const theta = THREE.MathUtils.degToRad(az)

      camera.position.x = dist * Math.sin(phi) * Math.sin(theta)
      camera.position.y = dist * Math.cos(phi)
      camera.position.z = dist * Math.sin(phi) * Math.cos(theta)
      camera.lookAt(0, 0, 0)

      // 1. Rotate primary crankshaft and counterweights
      movingPartsRef.current.rotors.forEach((rotor) => {
        rotor.rotation.z = -rotSpeed
      })

      // 2. Rotate 4-lobe cam ring in reverse at 1/8 crankshaft speed
      movingPartsRef.current.camRings.forEach((camRing) => {
        camRing.rotation.z = rotSpeed * 0.125
      })

      // 3. Rotate contra-rotating shafts if present
      movingPartsRef.current.contraRotors.forEach((cr) => {
        cr.rotation.z = rotSpeed * 1.25
      })

      // 4. Reciprocating pistons & Kinematics
      movingPartsRef.current.pistons.forEach((pistonData) => {
        const stroke = 0.32
        // 4-stroke cycle spans 720 deg (4pi rad).
        const cylCycleAngle = (crankAngle + pistonData.angleOffset) % (Math.PI * 4)
        const normalizedAngle = (cylCycleAngle + Math.PI * 4) % (Math.PI * 4)

        // Piston displacement from TDC
        const pistonDisp = Math.cos(normalizedAngle)
        pistonData.mesh.position.y = pistonData.basePos.y + pistonDisp * stroke

        // Cylinder Head Combustion Glow
        const heads = movingPartsRef.current.cylinderHeads
        if (heads && heads[pistonData.cylIdx]) {
          // Combustion occurs from TDC (0 rad) to ~1.4 rad on power stroke
          const isPowerStroke = normalizedAngle >= 0 && normalizedAngle <= 1.4 && !isBrokenRef.current
          const headMat = heads[pistonData.cylIdx].material as THREE.MeshLambertMaterial
          if (headMat) {
            const heatIntensity = isPowerStroke ? Math.sin((normalizedAngle / 1.4) * Math.PI) * 1.8 : 0
            headMat.emissive.setHex(heatIntensity > 0 ? 0xdf6347 : 0x000000)
            headMat.emissiveIntensity = heatIntensity
          }
        }
      })

      // 5. Rocker Arms & Valve Spring Compression Micro-Animation
      movingPartsRef.current.rockerArms.forEach((rockers) => {
        const cylOffset = (rockers.cylIdx * Math.PI * 4) / 9
        const cycleRad = (crankAngle + cylOffset) % (Math.PI * 4)
        const cycleDeg = ((cycleRad * 180) / Math.PI + 720) % 720

        // Intake Valve Event: opens at ~705 deg, closes at ~230 deg
        const intakeActive = cycleDeg >= 700 || cycleDeg <= 230
        const intakeLift = intakeActive ? Math.sin(((cycleDeg > 700 ? cycleDeg - 700 : cycleDeg + 20) / 250) * Math.PI) * 0.22 : 0

        // Exhaust Valve Event: opens at ~480 deg, closes at ~30 deg
        const exhaustActive = cycleDeg >= 480 && cycleDeg <= 730
        const exhaustLift = exhaustActive ? Math.sin(((cycleDeg - 480) / 250) * Math.PI) * 0.22 : 0

        // Pivot rocker arms
        rockers.rockerIntake.rotation.x = intakeLift
        rockers.rockerExhaust.rotation.x = exhaustLift

        // Compress valve springs
        rockers.springIntake.scale.y = 1 - intakeLift * 1.4
        rockers.springExhaust.scale.y = 1 - exhaustLift * 1.4
      })

      // 6. Spark Plugs Ignition Flash Arc
      movingPartsRef.current.sparkFlashes.forEach((spark) => {
        const cylOffset = (spark.cylIdx * Math.PI * 4) / 9
        const cycleDeg = (((crankAngle + cylOffset) * 180) / Math.PI + 720) % 720

        // Spark fires at 25 deg Before Top Dead Center (at 695 deg in 720 deg cycle)
        const isSparking = cycleDeg >= 692 && cycleDeg <= 705 && !isBrokenRef.current
        spark.mesh.visible = isSparking
        if (isSparking) {
          const sparkScale = 1.0 + Math.random() * 0.4
          spark.mesh.scale.set(sparkScale, sparkScale, sparkScale)
        }
      })

      // 7. Internal Combustion Flame Kernel
      movingPartsRef.current.combustionKernels.forEach((flame) => {
        const cylOffset = (flame.cylIdx * Math.PI * 4) / 9
        const cycleDeg = (((crankAngle + cylOffset) * 180) / Math.PI + 720) % 720

        // Flame expands during power stroke (0 deg to 130 deg ATDC)
        const isBurning = cycleDeg >= 0 && cycleDeg <= 130 && !isBrokenRef.current
        flame.mesh.visible = isBurning
        if (isBurning) {
          const progress = cycleDeg / 130
          const flameScale = Math.sin(progress * Math.PI) * 1.3
          flame.mesh.scale.set(flameScale, flameScale, flameScale)
        }
      })

      // 8. Dynamic Highlighted Part Pulse
      const curHighlight = highlightedPartRef.current
      const hGroups = movingPartsRef.current.highlightGroups
      if (curHighlight && hGroups[curHighlight]) {
        const pulse = 0.5 + 0.5 * Math.sin(now * 0.008)
        hGroups[curHighlight].forEach((obj) => {
          if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshLambertMaterial) {
            obj.material.emissive.setHex(0x0f827d)
            obj.material.emissiveIntensity = pulse * 0.9
          }
        })
      }

      // Catastrophic failure vibration shake
      if (isBrokenRef.current) {
        scene.position.x = (Math.random() - 0.5) * 0.04
        scene.position.y = (Math.random() - 0.5) * 0.04
      } else {
        scene.position.set(0, 0, 0)
      }

      renderer.render(scene, camera)
    }

    animFrameRef.current = requestAnimationFrame(animate)

    // Resize Handler
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return
      const w = container.clientWidth
      const h = container.clientHeight
      const cam = cameraRef.current
      cam.aspect = w / h
      cam.updateProjectionMatrix()
      rendererRef.current.setSize(w, h)
    }

    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("resize", handleResize)
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement)
        rendererRef.current.dispose()
      }
    }
  }, [machine.id])

  // Handle View Mode switches (Solid, Cutaway, Exploded, X-Ray)
  React.useEffect(() => {
    const parts = movingPartsRef.current
    if (!parts) return

    if (viewMode === "exploded") {
      parts.explodables.forEach(({ mesh, basePos, explodeDir }) => {
        mesh.position.copy(basePos).add(explodeDir)
      })
    } else {
      parts.explodables.forEach(({ mesh, basePos }) => {
        mesh.position.copy(basePos)
      })
    }

    if (viewMode === "cutaway") {
      parts.clippingPlane.set(new THREE.Vector3(0, 1, 0), 0.1)
      parts.materials.forEach((m) => {
        m.clippingPlanes = [parts.clippingPlane]
        m.clipShadows = true
        m.needsUpdate = true
      })
    } else {
      parts.materials.forEach((m) => {
        m.clippingPlanes = []
        m.needsUpdate = true
      })
    }

    if (viewMode === "xray") {
      parts.materials.forEach((m) => {
        m.transparent = true
        m.opacity = 0.38
        m.needsUpdate = true
      })
    } else {
      parts.materials.forEach((m) => {
        m.transparent = false
        m.opacity = 1.0
        m.needsUpdate = true
      })
    }
  }, [viewMode])

  // Mouse Orbit Drag Controls
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true
    prevMouseRef.current = { x: e.clientX, y: e.clientY }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return
    const dx = e.clientX - prevMouseRef.current.x
    const dy = e.clientY - prevMouseRef.current.y
    prevMouseRef.current = { x: e.clientX, y: e.clientY }

    cameraAngleRef.current.az = (cameraAngleRef.current.az + dx * 0.45) % 360
    cameraAngleRef.current.el = Math.max(8, Math.min(85, cameraAngleRef.current.el - dy * 0.45))
  }

  const handleMouseUp = () => {
    isDraggingRef.current = false
  }

  const handleWheel = (e: React.WheelEvent) => {
    cameraAngleRef.current.dist = Math.max(2.6, Math.min(12, cameraAngleRef.current.dist + e.deltaY * 0.005))
  }

  return (
    <div
      ref={containerRef}
      className="relative size-full cursor-grab select-none active:cursor-grabbing iso-stage-bg overflow-hidden"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      {/* Subtle Corner PCB Traces & Manual Technical Markings */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <svg className="size-full" xmlns="http://www.w3.org/2000/svg">
          {/* Top-Left Corner Traces & Crosshairs */}
          <path
            d="M 24 24 L 64 24 L 84 44 L 140 44"
            fill="none"
            stroke="#1A202C"
            strokeWidth="1.5"
            strokeOpacity="0.35"
          />
          <circle cx="24" cy="24" r="2.5" fill="#FAF7F0" stroke="#1A202C" strokeWidth="1.5" />
          <circle cx="140" cy="44" r="2.5" fill="#FAF7F0" stroke="#1A202C" strokeWidth="1.5" />

          {/* Calibrated Vernier Scale Line */}
          <line x1="24" y1="52" x2="140" y2="52" stroke="#1A202C" strokeWidth="1" strokeOpacity="0.25" />
          {[24, 44, 64, 84, 104, 124, 140].map((x) => (
            <line key={x} x1={x} y1="48" x2={x} y2="52" stroke="#1A202C" strokeWidth="1" strokeOpacity="0.3" />
          ))}

          {/* Bottom-Right Crosshair */}
          <path
            d="M 40 220 L 70 250 L 120 250"
            fill="none"
            stroke="#1A202C"
            strokeWidth="1.5"
            strokeOpacity="0.35"
          />
        </svg>

        {/* Dynamic Highlighted Callout Badge */}
        {highlightedPartId && (
          <div className="absolute top-6 left-6 pointer-events-auto animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] px-3 py-1.5 font-mono text-xs font-bold text-[#1A202C] shadow-[2px_2px_0_#1A202C] flex items-center gap-2">
              <span className="size-2 rounded-full bg-[#0F827D] animate-ping" />
              <span>INSPECTION TARGET: {highlightedPartId.toUpperCase().replace("-", " ")}</span>
            </div>
          </div>
        )}

        {/* Floating Diagram Ink Callouts */}
        {machine.id === "radial-engine" && (
          <>
            <div className="absolute top-1/4 left-8 pointer-events-auto">
              <div className="leader-callout-dark shadow-sm">
                <span className="size-2 rounded-full bg-[#DF6347] inline-block animate-pulse" />
                <span>Cylinder #1 Master Rod Hub</span>
              </div>
              <div className="w-16 h-px bg-[#1A202C] opacity-60 ml-6" />
            </div>

            <div className="absolute top-1/2 right-8 pointer-events-auto">
              <div className="pill-ligne-claire shadow-xs">
                <span className="text-[#BC6929]">●</span>
                <span>Dual Rocker Boxes & Springs</span>
              </div>
            </div>

            <div className="absolute bottom-1/4 left-10 pointer-events-auto">
              <div className="pill-ligne-claire shadow-xs">
                <span className="text-[#2358C7]">●</span>
                <span>Planetary 4-Lobe Cam Ring (1/8 Speed)</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// -----------------------------------------------------------------------------
// LIGNE CLAIRE CEL-SHADED GEOMETRY BUILDER WITH MINUTE MECHANICAL DETAIL
// Pure flat tones, pastel fills, uniform dark-ink borders, physical linkages
// -----------------------------------------------------------------------------
function buildLigneClaireGeometry(
  machineId: string,
  scene: THREE.Scene,
  partsState: {
    rotors: THREE.Object3D[]
    contraRotors: THREE.Object3D[]
    camRings: THREE.Object3D[]
    pistons: { mesh: THREE.Object3D; angleOffset: number; basePos: THREE.Vector3; cylIdx: number }[]
    rockerArms: {
      rockerIntake: THREE.Object3D
      rockerExhaust: THREE.Object3D
      springIntake: THREE.Mesh
      springExhaust: THREE.Mesh
      cylIdx: number
    }[]
    sparkFlashes: { mesh: THREE.Mesh; cylIdx: number }[]
    combustionKernels: { mesh: THREE.Mesh; cylIdx: number }[]
    cylinderHeads: THREE.Mesh[]
    highlightGroups: Record<string, THREE.Object3D[]>
    explodables: { mesh: THREE.Object3D; basePos: THREE.Vector3; explodeDir: THREE.Vector3 }[]
    materials: THREE.Material[]
    clippingPlane: THREE.Plane
  }
) {
  // Clear previous arrays
  partsState.rotors = []
  partsState.contraRotors = []
  partsState.camRings = []
  partsState.pistons = []
  partsState.rockerArms = []
  partsState.sparkFlashes = []
  partsState.combustionKernels = []
  partsState.cylinderHeads = []
  partsState.highlightGroups = {}
  partsState.explodables = []
  partsState.materials = []

  const rootGroup = new THREE.Group()
  scene.add(rootGroup)

  // Signature Ligne Claire Materials (Flat, Cel-Shaded, Uniform Ink Border)
  const skyBlueMat = new THREE.MeshLambertMaterial({ color: 0xa6c8f0 })      // --iso-sky
  const copperMat = new THREE.MeshLambertMaterial({ color: 0xbc6929 })       // --iso-copper
  const amberFinMat = new THREE.MeshLambertMaterial({ color: 0xf5c378 })     // --iso-amber
  const terracottaMat = new THREE.MeshLambertMaterial({ color: 0xdf6347 })   // --iso-terracotta
  const lavenderMat = new THREE.MeshLambertMaterial({ color: 0xd6c4ee })     // --iso-lavender
  const sageMat = new THREE.MeshLambertMaterial({ color: 0xb8dfb0 })         // --iso-sage
  const creamAlloyMat = new THREE.MeshLambertMaterial({ color: 0xe8e2d4 })   // warm drafting cream
  const darkInkMat = new THREE.MeshLambertMaterial({ color: 0x1a202c })      // --ink-primary
  const tealMat = new THREE.MeshLambertMaterial({ color: 0x0f827d })         // --iso-teal
  const silverSteelMat = new THREE.MeshLambertMaterial({ color: 0xc8c3b8 })  // silver steel alloy
  const sparkGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 })      // electrical spark flash
  const flameCoreMat = new THREE.MeshBasicMaterial({ color: 0xffaa22 })      // combustion flame core

  partsState.materials.push(
    skyBlueMat,
    copperMat,
    amberFinMat,
    terracottaMat,
    lavenderMat,
    sageMat,
    creamAlloyMat,
    darkInkMat,
    tealMat,
    silverSteelMat
  )

  const registerHighlight = (key: string, obj: THREE.Object3D) => {
    if (!partsState.highlightGroups[key]) partsState.highlightGroups[key] = []
    partsState.highlightGroups[key].push(obj)
  }

  if (machineId === "radial-engine") {
    // =========================================================================
    // 9-CYLINDER RADIAL AIRCRAFT ENGINE (ISOMETRIC LIGNE CLAIRE WORKBENCH)
    // =========================================================================
    const engineGroup = new THREE.Group()
    rootGroup.add(engineGroup)

    // 1. Central Split Crankcase (Alloy + Ink Border)
    const crankcaseGeo = new THREE.CylinderGeometry(0.88, 0.88, 0.74, 32)
    const crankcase = new THREE.Mesh(crankcaseGeo, creamAlloyMat)
    crankcase.rotation.x = Math.PI / 2
    attachInkOutline(crankcase, 20)
    engineGroup.add(crankcase)
    registerHighlight("crankcase", crankcase)

    // Perimeter Flange Fastener Studs (18 Hex Bolts around crankcase circumference)
    for (let b = 0; b < 18; b++) {
      const bAngle = (b / 18) * Math.PI * 2
      const boltGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.76, 6)
      const boltMesh = new THREE.Mesh(boltGeo, darkInkMat)
      boltMesh.rotation.x = Math.PI / 2
      boltMesh.position.set(Math.cos(bAngle) * 0.84, Math.sin(bAngle) * 0.84, 0)
      crankcase.add(boltMesh)
    }

    // 2. Rotating Crankshaft Assembly (Single Throw + Counterweights)
    const crankGroup = new THREE.Group()
    engineGroup.add(crankGroup)
    partsState.rotors.push(crankGroup)

    // Main Crankshaft Journal
    const crankShaftGeo = new THREE.CylinderGeometry(0.18, 0.18, 1.25, 24)
    const crankShaft = new THREE.Mesh(crankShaftGeo, copperMat)
    crankShaft.rotation.x = Math.PI / 2
    attachInkOutline(crankShaft, 20)
    crankGroup.add(crankShaft)
    registerHighlight("crankshaft", crankShaft)

    // Offset Crankpin Journal (where Master Rod big end rides)
    const crankPinGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.28, 20)
    const crankPin = new THREE.Mesh(crankPinGeo, silverSteelMat)
    crankPin.rotation.x = Math.PI / 2
    crankPin.position.set(0, 0.44, 0.08)
    attachInkOutline(crankPin, 16)
    crankGroup.add(crankPin)

    // Heavy Wedge Counterweights (Balanced opposite crankpin)
    for (const zOffset of [-0.18, 0.22]) {
      const cwGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.12, 24, 1, false, Math.PI * 0.72, Math.PI * 0.56)
      const cwMesh = new THREE.Mesh(cwGeo, terracottaMat)
      cwMesh.rotation.x = Math.PI / 2
      cwMesh.position.set(0, -0.16, zOffset)
      attachInkOutline(cwMesh, 18)
      crankGroup.add(cwMesh)
      registerHighlight("counterweight", cwMesh)
    }

    // 3. Planetary 4-Lobe Cam Ring (Rotates in reverse at 1/8 speed)
    const camRingGroup = new THREE.Group()
    camRingGroup.position.z = 0.42
    engineGroup.add(camRingGroup)
    partsState.camRings.push(camRingGroup)

    const camDiscGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.08, 32)
    const camDisc = new THREE.Mesh(camDiscGeo, sageMat)
    camDisc.rotation.x = Math.PI / 2
    attachInkOutline(camDisc, 18)
    camRingGroup.add(camDisc)
    registerHighlight("cam-ring", camDisc)

    // 4 Cam Lobes spaced at 90 deg around the ring
    for (let l = 0; l < 4; l++) {
      const lAngle = (l / 4) * Math.PI * 2
      const lobeGeo = new THREE.BoxGeometry(0.14, 0.18, 0.09)
      const lobeMesh = new THREE.Mesh(lobeGeo, copperMat)
      lobeMesh.position.set(Math.cos(lAngle) * 0.58, Math.sin(lAngle) * 0.58, 0)
      lobeMesh.rotation.z = lAngle
      attachInkOutline(lobeMesh, 14)
      camRingGroup.add(lobeMesh)
      registerHighlight("cam-ring", lobeMesh)
    }

    // 4. Master Rod & 8 Articulated Slave Connecting Rods
    const masterRodHubGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.16, 24)
    const masterRodHub = new THREE.Mesh(masterRodHubGeo, terracottaMat)
    masterRodHub.rotation.x = Math.PI / 2
    masterRodHub.position.set(0, 0.44, 0.08)
    attachInkOutline(masterRodHub, 18)
    crankGroup.add(masterRodHub)
    registerHighlight("master-rod", masterRodHub)

    // Master Rod Stem leading to Cylinder #1
    const masterStemGeo = new THREE.BoxGeometry(0.12, 0.82, 0.1)
    const masterStem = new THREE.Mesh(masterStemGeo, terracottaMat)
    masterStem.position.set(0, 0.48, 0)
    attachInkOutline(masterStem, 14)
    masterRodHub.add(masterStem)
    registerHighlight("master-rod", masterStem)

    // 8 Knuckle Pins and Articulated Rods radiating from the master hub
    for (let k = 1; k < 9; k++) {
      const kAngle = (k / 9) * Math.PI * 2
      // Knuckle Pin Retaining Stud
      const kpGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.22, 12)
      const kpMesh = new THREE.Mesh(kpGeo, silverSteelMat)
      kpMesh.position.set(Math.cos(kAngle) * 0.28, Math.sin(kAngle) * 0.28, 0)
      attachInkOutline(kpMesh, 16)
      masterRodHub.add(kpMesh)
      registerHighlight("knuckle-pins", kpMesh)

      // Slave Connecting Rod
      const slaveRodGeo = new THREE.BoxGeometry(0.08, 0.84, 0.07)
      const slaveRod = new THREE.Mesh(slaveRodGeo, skyBlueMat)
      slaveRod.position.set(Math.cos(kAngle) * 0.56, Math.sin(kAngle) * 0.56, 0)
      slaveRod.rotation.z = kAngle - Math.PI / 2
      attachInkOutline(slaveRod, 14)
      masterRodHub.add(slaveRod)
      registerHighlight("articulated-rods", slaveRod)
    }

    // 5. 9 Star Cylinders with Rocker Boxes, Valves, Spark Plugs, Induction Pipes
    for (let c = 0; c < 9; c++) {
      const angle = (c / 9) * Math.PI * 2
      const cylGroup = new THREE.Group()
      cylGroup.rotation.z = angle

      // Cylinder Barrel (Sky Blue cel-shade)
      const barrelGeo = new THREE.CylinderGeometry(0.34, 0.34, 1.05, 24)
      const barrel = new THREE.Mesh(barrelGeo, skyBlueMat)
      barrel.position.y = 1.25
      attachInkOutline(barrel, 20)
      cylGroup.add(barrel)
      registerHighlight("cylinders", barrel)

      // Stepped Air-Cooling Fins (7 Amber Fins with crisp ink outlines)
      for (let f = 0; f < 7; f++) {
        const finGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.032, 24)
        const fin = new THREE.Mesh(finGeo, amberFinMat)
        fin.position.y = 0.88 + f * 0.12
        attachInkOutline(fin, 20)
        cylGroup.add(fin)
      }

      // Cylinder Head (Lavender cel-shade with live combustion heat glow)
      const headGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.32, 24)
      const headMat = new THREE.MeshLambertMaterial({ color: 0xd6c4ee })
      partsState.materials.push(headMat)
      const headMesh = new THREE.Mesh(headGeo, headMat)
      headMesh.position.y = 1.84
      attachInkOutline(headMesh, 20)
      cylGroup.add(headMesh)
      partsState.cylinderHeads.push(headMesh)
      registerHighlight("cylinders", headMesh)

      // Dual Overhead Rocker Boxes atop Cylinder Head
      const rockerBoxGeo = new THREE.BoxGeometry(0.32, 0.16, 0.28)
      const rockerBox = new THREE.Mesh(rockerBoxGeo, creamAlloyMat)
      rockerBox.position.set(0, 2.05, 0.02)
      attachInkOutline(rockerBox, 16)
      cylGroup.add(rockerBox)
      registerHighlight("rocker-arms", rockerBox)

      // Rocker Arm Intake (Pivoting dogleg lever)
      const rockerArmIntake = new THREE.Group()
      rockerArmIntake.position.set(-0.09, 2.08, 0.02)
      cylGroup.add(rockerArmIntake)

      const armMeshI = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.18), darkInkMat)
      rockerArmIntake.add(armMeshI)

      // Rocker Arm Exhaust (Pivoting dogleg lever)
      const rockerArmExhaust = new THREE.Group()
      rockerArmExhaust.position.set(0.09, 2.08, 0.02)
      cylGroup.add(rockerArmExhaust)

      const armMeshE = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.18), darkInkMat)
      rockerArmExhaust.add(armMeshE)
      registerHighlight("rocker-arms", armMeshI)
      registerHighlight("rocker-arms", armMeshE)

      // Coiled Valve Springs beneath rockers
      const springGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.14, 12)
      const springIntake = new THREE.Mesh(springGeo, copperMat)
      springIntake.position.set(-0.09, 1.96, -0.05)
      attachInkOutline(springIntake, 18)
      cylGroup.add(springIntake)

      const springExhaust = new THREE.Mesh(springGeo, copperMat)
      springExhaust.position.set(0.09, 1.96, -0.05)
      attachInkOutline(springExhaust, 18)
      cylGroup.add(springExhaust)
      registerHighlight("valves", springIntake)
      registerHighlight("valves", springExhaust)

      partsState.rockerArms.push({
        rockerIntake: rockerArmIntake,
        rockerExhaust: rockerArmExhaust,
        springIntake,
        springExhaust,
        cylIdx: c,
      })

      // Dual Aviation Spark Plugs (Threaded into cylinder head sides)
      for (const side of [-1, 1]) {
        const plugGroup = new THREE.Group()
        plugGroup.position.set(side * 0.28, 1.86, 0.18)
        plugGroup.rotation.z = side * -0.45
        cylGroup.add(plugGroup)

        // Ceramic Insulator
        const plugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 10), creamAlloyMat)
        plugBody.rotation.x = Math.PI / 4
        attachInkOutline(plugBody, 16)
        plugGroup.add(plugBody)

        // Brass Hex Nut
        const plugNut = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 6), amberFinMat)
        plugNut.rotation.x = Math.PI / 4
        plugGroup.add(plugNut)
        registerHighlight("spark-plugs", plugBody)
      }

      // Live Electrical Spark Arc (Flash on TDC Power Stroke)
      const sparkMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08), sparkGlowMat)
      sparkMesh.position.set(0, 1.86, 0.2)
      sparkMesh.visible = false
      cylGroup.add(sparkMesh)
      partsState.sparkFlashes.push({ mesh: sparkMesh, cylIdx: c })

      // Internal Combustion Flame Kernel
      const flameMesh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), flameCoreMat)
      flameMesh.position.set(0, 1.65, 0)
      flameMesh.visible = false
      cylGroup.add(flameMesh)
      partsState.combustionKernels.push({ mesh: flameMesh, cylIdx: c })

      // Pushrod Tubes (Deep Navy Ink Lines leading from crankcase to rocker box)
      const pushrodGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.35, 8)
      const pushrodL = new THREE.Mesh(pushrodGeo, darkInkMat)
      pushrodL.position.set(-0.14, 1.25, 0.38)
      pushrodL.rotation.z = 0.07
      cylGroup.add(pushrodL)

      const pushrodR = new THREE.Mesh(pushrodGeo, darkInkMat)
      pushrodR.position.set(0.14, 1.25, 0.38)
      pushrodR.rotation.z = -0.07
      cylGroup.add(pushrodR)

      // Curved Induction Pipe (Manifold runner from supercharger rear ring)
      const runnerCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.7, -0.38),
        new THREE.Vector3(0.18, 1.2, -0.42),
        new THREE.Vector3(0, 1.82, -0.22)
      )
      const runnerGeo = new THREE.TubeGeometry(runnerCurve, 16, 0.045, 10, false)
      const runnerMesh = new THREE.Mesh(runnerGeo, copperMat)
      attachInkOutline(runnerMesh, 20)
      cylGroup.add(runnerMesh)
      registerHighlight("intake-manifold", runnerMesh)

      // Reciprocating Piston inside barrel (Teal alloy)
      const pistonGeo = new THREE.CylinderGeometry(0.29, 0.29, 0.32, 20)
      const piston = new THREE.Mesh(pistonGeo, tealMat)
      piston.position.y = 1.15
      attachInkOutline(piston, 20)
      cylGroup.add(piston)
      registerHighlight("pistons", piston)

      engineGroup.add(cylGroup)
      partsState.pistons.push({
        mesh: piston,
        angleOffset: (c * Math.PI * 4) / 9,
        basePos: piston.position.clone(),
        cylIdx: c,
      })

      // Explodable assembly support
      partsState.explodables.push({
        mesh: cylGroup,
        basePos: cylGroup.position.clone(),
        explodeDir: new THREE.Vector3(Math.cos(angle - Math.PI / 2) * 0.75, Math.sin(angle - Math.PI / 2) * 0.75, 0),
      })
    }
  } else if (machineId === "turbofan") {
    // Turbofan Jet Engine Ligne Claire Model
    const turboGroup = new THREE.Group()
    rootGroup.add(turboGroup)

    const nacelleGeo = new THREE.CylinderGeometry(1.6, 1.3, 3.2, 32, 1, true)
    const nacelle = new THREE.Mesh(nacelleGeo, creamAlloyMat)
    nacelle.rotation.x = Math.PI / 2
    attachInkOutline(nacelle, 20)
    turboGroup.add(nacelle)

    // Fan Rotor
    const fanHubGeo = new THREE.ConeGeometry(0.5, 0.8, 24)
    const fanHub = new THREE.Mesh(fanHubGeo, terracottaMat)
    fanHub.rotation.x = -Math.PI / 2
    fanHub.position.z = 1.4
    attachInkOutline(fanHub, 20)
    turboGroup.add(fanHub)
    partsState.rotors.push(fanHub)

    for (let b = 0; b < 16; b++) {
      const bAngle = (b / 16) * Math.PI * 2
      const bladeGeo = new THREE.BoxGeometry(0.12, 1.0, 0.04)
      const blade = new THREE.Mesh(bladeGeo, skyBlueMat)
      blade.position.set(Math.cos(bAngle) * 0.65, Math.sin(bAngle) * 0.65, 0)
      blade.rotation.z = bAngle
      fanHub.add(blade)
    }
  } else {
    // Generic Ligne Claire Workbench Demonstration Mechanism
    const demoGroup = new THREE.Group()
    rootGroup.add(demoGroup)

    const baseGeo = new THREE.CylinderGeometry(1.2, 1.2, 0.4, 32)
    const baseMesh = new THREE.Mesh(baseGeo, creamAlloyMat)
    attachInkOutline(baseMesh, 20)
    demoGroup.add(baseMesh)

    const rotorGeo = new THREE.CylinderGeometry(0.8, 0.8, 0.8, 24)
    const rotorMesh = new THREE.Mesh(rotorGeo, skyBlueMat)
    rotorMesh.position.y = 0.6
    attachInkOutline(rotorMesh, 20)
    demoGroup.add(rotorMesh)
    partsState.rotors.push(rotorMesh)
  }
}
