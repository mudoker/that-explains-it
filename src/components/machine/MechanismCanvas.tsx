import * as React from "react"
import * as THREE from "three"
import type { MachineDefinition, ViewMode } from "@/types/machine"

interface MechanismCanvasProps {
  machine: MachineDefinition
  viewMode: ViewMode
  inputs: Record<string, number>
  isBroken: boolean
  isPaused: boolean
  speedMultiplier: number
  activeCylinderIndex?: number
}

// Helper to attach crisp Ligne Claire dark ink outlines to any mesh
function attachInkOutline(mesh: THREE.Mesh, thresholdAngle = 24, inkColor = 0x1a202c) {
  const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle)
  const lineMat = new THREE.LineBasicMaterial({
    color: inkColor,
    linewidth: 1.8,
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
}: MechanismCanvasProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const rendererRef = React.useRef<THREE.WebGLRenderer | null>(null)
  const sceneRef = React.useRef<THREE.Scene | null>(null)
  const cameraRef = React.useRef<THREE.OrthographicCamera | THREE.PerspectiveCamera | null>(null)
  const animFrameRef = React.useRef<number | null>(null)

  // Moving elements refs
  const movingPartsRef = React.useRef<{
    rotors: THREE.Object3D[]
    contraRotors: THREE.Object3D[]
    pistons: { mesh: THREE.Object3D; angleOffset: number; basePos: THREE.Vector3 }[]
    cylinderHeads: THREE.Mesh[]
    explodables: { mesh: THREE.Object3D; basePos: THREE.Vector3; explodeDir: THREE.Vector3 }[]
    materials: THREE.Material[]
    clippingPlane: THREE.Plane
  }>({
    rotors: [],
    contraRotors: [],
    pistons: [],
    cylinderHeads: [],
    explodables: [],
    materials: [],
    clippingPlane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
  })

  // Keep latest inputs in a ref for animation loop
  const inputsRef = React.useRef(inputs)
  const isBrokenRef = React.useRef(isBroken)
  const isPausedRef = React.useRef(isPaused)
  const speedMultiplierRef = React.useRef(speedMultiplier)
  const activeCylRef = React.useRef(activeCylinderIndex)

  React.useEffect(() => {
    inputsRef.current = inputs
    isBrokenRef.current = isBroken
    isPausedRef.current = isPaused
    speedMultiplierRef.current = speedMultiplier
    activeCylRef.current = activeCylinderIndex
  }, [inputs, isBroken, isPaused, speedMultiplier, activeCylinderIndex])

  // Isometric Camera Angles (Default to clean isometric diagonal)
  const cameraAngleRef = React.useRef({ az: 45, el: 32, dist: 5.8 })
  const isDraggingRef = React.useRef(false)
  const prevMouseRef = React.useRef({ x: 0, y: 0 })

  // Initialize Scene
  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const width = container.clientWidth
    const height = container.clientHeight

    // Scene
    const scene = new THREE.Scene()
    sceneRef.current = scene

    // Camera: Isometric Perspective
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100)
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
    const ambientLight = new THREE.AmbientLight(0xfffbf2, 1.4)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xfff7ea, 2.2)
    keyLight.position.set(7, 9, 8)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.width = 2048
    keyLight.shadow.mapSize.height = 2048
    keyLight.shadow.bias = -0.0001
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0xdbe7f6, 1.1)
    fillLight.position.set(-6, 2, -6)
    scene.add(fillLight)

    // Flat Soft-Taupe Floor Contact Shadow (Warm Paper Cast)
    const groundGeo = new THREE.PlaneGeometry(30, 30)
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.18, color: 0x5c5242 })
    const ground = new THREE.Mesh(groundGeo, groundMat)
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -1.85
    ground.receiveShadow = true
    scene.add(ground)

    // Build Ligne Claire cel-shaded geometry
    buildLigneClaireGeometry(machine.id, scene, movingPartsRef.current)

    // Animation Loop
    let lastTime = performance.now()
    let rotSpeed = 0
    let crankAngle = 0

    const animate = (now: number) => {
      animFrameRef.current = requestAnimationFrame(animate)

      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now

      if (!isPausedRef.current) {
        const curInputs = inputsRef.current
        const inputFactor =
          (curInputs["throttle"] ? curInputs["throttle"] / 100 : 1) *
          (curInputs["rpm"] ? curInputs["rpm"] / 2100 : 1) *
          (curInputs["manifold"] ? curInputs["manifold"] / 38 : 1) *
          (curInputs["drive"] ? curInputs["drive"] / 100 : 1)
        
        const speed = dt * speedMultiplierRef.current * Math.max(0.2, inputFactor) * (isBrokenRef.current ? 0.15 : 1)
        rotSpeed += speed * 3.5
        crankAngle += speed * 3.5
      }

      // Update camera position from spherical coords
      const { az, el, dist } = cameraAngleRef.current
      const phi = THREE.MathUtils.degToRad(90 - el)
      const theta = THREE.MathUtils.degToRad(az)

      camera.position.x = dist * Math.sin(phi) * Math.sin(theta)
      camera.position.y = dist * Math.cos(phi)
      camera.position.z = dist * Math.sin(phi) * Math.cos(theta)
      camera.lookAt(0, 0, 0)

      // Rotate primary rotors (crankshafts, turbine spools)
      movingPartsRef.current.rotors.forEach((rotor) => {
        rotor.rotation.z = -rotSpeed
      })

      // Contra-rotating spools if present
      movingPartsRef.current.contraRotors.forEach((cr) => {
        cr.rotation.z = rotSpeed * 1.3
      })

      // Reciprocating pistons (radial / inline)
      movingPartsRef.current.pistons.forEach((pistonData, idx) => {
        const stroke = 0.28
        const osc = Math.sin(crankAngle * 2 + pistonData.angleOffset)
        pistonData.mesh.position.y = pistonData.basePos.y + osc * stroke

        // Active combustion flash on cylinder heads
        const heads = movingPartsRef.current.cylinderHeads
        if (heads && heads[idx]) {
          const isFiring = osc > 0.7 && !isBrokenRef.current
          const mat = heads[idx].material as THREE.MeshLambertMaterial
          if (mat) {
            mat.emissive.setHex(isFiring ? 0xdf6347 : 0x000000)
            mat.emissiveIntensity = isFiring ? 1.5 : 0
          }
        }
      })

      // Catastrophic failure vibration shake
      if (isBrokenRef.current) {
        scene.position.x = (Math.random() - 0.5) * 0.03
        scene.position.y = (Math.random() - 0.5) * 0.03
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
      const cam = cameraRef.current as THREE.PerspectiveCamera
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
        m.opacity = 0.42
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
    cameraAngleRef.current.el = Math.max(10, Math.min(85, cameraAngleRef.current.el - dy * 0.45))
  }

  const handleMouseUp = () => {
    isDraggingRef.current = false
  }

  const handleWheel = (e: React.WheelEvent) => {
    cameraAngleRef.current.dist = Math.max(2.8, Math.min(12, cameraAngleRef.current.dist + e.deltaY * 0.005))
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
      {/* Subtle Corner PCB Traces & Annotation Overlays */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <svg className="size-full" xmlns="http://www.w3.org/2000/svg">
          {/* Top-Left Corner Traces */}
          <path
            d="M 24 24 L 64 24 L 84 44 L 140 44"
            fill="none"
            stroke="#1A202C"
            strokeWidth="1.5"
            strokeOpacity="0.35"
          />
          <circle cx="24" cy="24" r="2.5" fill="#FAF7F0" stroke="#1A202C" strokeWidth="1.5" />
          <circle cx="140" cy="44" r="2.5" fill="#FAF7F0" stroke="#1A202C" strokeWidth="1.5" />

          {/* Bottom-Right Corner Traces */}
          <path
            d="M 40 220 L 70 250 L 120 250"
            fill="none"
            stroke="#1A202C"
            strokeWidth="1.5"
            strokeOpacity="0.35"
          />
        </svg>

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
                <span>Deep Air-Cooling Fin Array</span>
              </div>
            </div>

            <div className="absolute bottom-1/4 left-12 pointer-events-auto">
              <div className="pill-ligne-claire shadow-xs">
                <span className="text-[#2358C7]">●</span>
                <span>Knuckle Pin Articulated Links (8x)</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// -----------------------------------------------------------------------------
// LIGNE CLAIRE CEL-SHADED GEOMETRY BUILDER
// Pure flat tones, pastel fills, uniform dark-ink borders
// -----------------------------------------------------------------------------
function buildLigneClaireGeometry(
  machineId: string,
  scene: THREE.Scene,
  partsState: {
    rotors: THREE.Object3D[]
    contraRotors: THREE.Object3D[]
    pistons: { mesh: THREE.Object3D; angleOffset: number; basePos: THREE.Vector3 }[]
    cylinderHeads: THREE.Mesh[]
    explodables: { mesh: THREE.Object3D; basePos: THREE.Vector3; explodeDir: THREE.Vector3 }[]
    materials: THREE.Material[]
    clippingPlane: THREE.Plane
  }
) {
  // Clear previous arrays
  partsState.rotors = []
  partsState.contraRotors = []
  partsState.pistons = []
  partsState.cylinderHeads = []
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

  partsState.materials.push(
    skyBlueMat,
    copperMat,
    amberFinMat,
    terracottaMat,
    lavenderMat,
    sageMat,
    creamAlloyMat,
    darkInkMat,
    tealMat
  )

  if (machineId === "radial-engine") {
    // =========================================================================
    // 9-CYLINDER RADIAL AIRCRAFT ENGINE (ISOMETRIC LIGNE CLAIRE)
    // =========================================================================
    const engineGroup = new THREE.Group()
    rootGroup.add(engineGroup)

    // Central Aluminum Crankcase (Warm cream alloy + ink border)
    const crankcaseGeo = new THREE.CylinderGeometry(0.88, 0.88, 0.72, 32)
    const crankcase = new THREE.Mesh(crankcaseGeo, creamAlloyMat)
    crankcase.rotation.x = Math.PI / 2
    attachInkOutline(crankcase, 20)
    engineGroup.add(crankcase)

    // Crankshaft Hub & Counterweight Disc (Copper & Terracotta)
    const crankGeo = new THREE.CylinderGeometry(0.2, 0.2, 1.15, 24)
    const crankMesh = new THREE.Mesh(crankGeo, copperMat)
    crankMesh.rotation.x = Math.PI / 2
    attachInkOutline(crankMesh, 20)
    engineGroup.add(crankMesh)
    partsState.rotors.push(crankMesh)

    // Master Connecting Rod on Cylinder #1 (Terracotta highlight)
    const masterRodGeo = new THREE.BoxGeometry(0.12, 0.95, 0.1)
    const masterRod = new THREE.Mesh(masterRodGeo, terracottaMat)
    masterRod.position.set(0, 0.55, 0.15)
    attachInkOutline(masterRod, 15)
    crankMesh.add(masterRod)

    // 9 Radial Cylinders arranged in star formation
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

      // Cylinder Head (Lavender cel-shade with live combustion glow)
      const headGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 24)
      const headMat = new THREE.MeshLambertMaterial({ color: 0xd6c4ee })
      partsState.materials.push(headMat)
      const headMesh = new THREE.Mesh(headGeo, headMat)
      headMesh.position.y = 1.82
      attachInkOutline(headMesh, 20)
      cylGroup.add(headMesh)
      partsState.cylinderHeads.push(headMesh)

      // Stepped Air-Cooling Fins (Amber fins)
      for (let f = 0; f < 5; f++) {
        const finGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.035, 24)
        const fin = new THREE.Mesh(finGeo, amberFinMat)
        fin.position.y = 0.95 + f * 0.14
        attachInkOutline(fin, 20)
        cylGroup.add(fin)
      }

      // Pushrod Tubes (Deep Navy Ink Lines)
      const pushrodGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.2, 8)
      const pushrodL = new THREE.Mesh(pushrodGeo, darkInkMat)
      pushrodL.position.set(-0.16, 1.2, 0.38)
      pushrodL.rotation.z = 0.08
      cylGroup.add(pushrodL)

      const pushrodR = new THREE.Mesh(pushrodGeo, darkInkMat)
      pushrodR.position.set(0.16, 1.2, 0.38)
      pushrodR.rotation.z = -0.08
      cylGroup.add(pushrodR)

      // Reciprocating Piston inside barrel (Teal alloy)
      const pistonGeo = new THREE.CylinderGeometry(0.29, 0.29, 0.32, 20)
      const piston = new THREE.Mesh(pistonGeo, tealMat)
      piston.position.y = 1.15
      attachInkOutline(piston, 20)
      cylGroup.add(piston)

      engineGroup.add(cylGroup)
      partsState.pistons.push({
        mesh: piston,
        angleOffset: (c * Math.PI * 4) / 9,
        basePos: piston.position.clone(),
      })

      // Explodable assembly support
      partsState.explodables.push({
        mesh: cylGroup,
        basePos: cylGroup.position.clone(),
        explodeDir: new THREE.Vector3(Math.cos(angle - Math.PI / 2) * 0.6, Math.sin(angle - Math.PI / 2) * 0.6, 0),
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
