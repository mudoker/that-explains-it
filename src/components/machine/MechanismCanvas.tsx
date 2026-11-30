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
}

export function MechanismCanvas({
  machine,
  viewMode,
  inputs,
  isBroken,
  isPaused,
  speedMultiplier,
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
    pistons: { mesh: THREE.Object3D; angleOffset: number; basePos: THREE.Vector3 }[]
    explodables: { mesh: THREE.Object3D; basePos: THREE.Vector3; explodeDir: THREE.Vector3 }[]
    materials: THREE.Material[]
    clippingPlane: THREE.Plane
  }>({
    rotors: [],
    contraRotors: [],
    pistons: [],
    explodables: [],
    materials: [],
    clippingPlane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
  })

  // Keep latest inputs in a ref for the animation loop
  const inputsRef = React.useRef(inputs)
  const isBrokenRef = React.useRef(isBroken)
  const isPausedRef = React.useRef(isPaused)
  const speedMultiplierRef = React.useRef(speedMultiplier)

  React.useEffect(() => {
    inputsRef.current = inputs
    isBrokenRef.current = isBroken
    isPausedRef.current = isPaused
    speedMultiplierRef.current = speedMultiplier
  }, [inputs, isBroken, isPaused, speedMultiplier])

  // Mouse interaction state
  const isDraggingRef = React.useRef(false)
  const prevMouseRef = React.useRef({ x: 0, y: 0 })
  const cameraAngleRef = React.useRef({ az: 45, el: 25, dist: 5.5 })

  // Initialize Scene
  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const width = container.clientWidth
    const height = container.clientHeight

    // Scene
    const scene = new THREE.Scene()
    sceneRef.current = scene

    // Camera
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
    cameraRef.current = camera

    // Renderer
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

    // Lighting (Studio product lighting)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xfff8ee, 2.5)
    keyLight.position.set(6, 8, 7)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.width = 2048
    keyLight.shadow.mapSize.height = 2048
    keyLight.shadow.bias = -0.0001
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0xddeeff, 1.2)
    fillLight.position.set(-6, -2, -6)
    scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight(0x99bbff, 1.8)
    rimLight.position.set(0, 7, -6)
    scene.add(rimLight)

    // Ground shadow receiver plane
    const groundGeo = new THREE.PlaneGeometry(30, 30)
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.18 })
    const ground = new THREE.Mesh(groundGeo, groundMat)
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -1.8
    ground.receiveShadow = true
    scene.add(ground)

    // Grid helper subtle
    const grid = new THREE.GridHelper(20, 40, 0x555555, 0x222222)
    grid.position.y = -1.79
    scene.add(grid)

    // Build specific machine geometry
    buildMachineGeometry(machine.id, scene, movingPartsRef.current)

    // Animation Loop
    let lastTime = performance.now()
    let rotSpeed = 0

    const animate = (now: number) => {
      animFrameRef.current = requestAnimationFrame(animate)

      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now

      if (!isPausedRef.current) {
        const curInputs = inputsRef.current
        const inputFactor =
          (curInputs["throttle"] ? curInputs["throttle"] / 100 : 1) *
          (curInputs["drive"] ? curInputs["drive"] / 100 : 1) *
          (curInputs["rpm"] ? curInputs["rpm"] / 5400 : 1) *
          (curInputs["angle"] ? (curInputs["angle"] + 5) / 20 : 1)
        rotSpeed += dt * speedMultiplierRef.current * Math.max(0.2, inputFactor) * (isBrokenRef.current ? 0.2 : 1)
      }

      // Update camera position from spherical coords
      const { az, el, dist } = cameraAngleRef.current
      const phi = THREE.MathUtils.degToRad(90 - el)
      const theta = THREE.MathUtils.degToRad(az)

      camera.position.x = dist * Math.sin(phi) * Math.sin(theta)
      camera.position.y = dist * Math.cos(phi)
      camera.position.z = dist * Math.sin(phi) * Math.cos(theta)
      camera.lookAt(0, 0, 0)

      // Animate moving parts
      const { rotors, contraRotors, pistons } = movingPartsRef.current

      // Primary rotation
      rotors.forEach((rotor) => {
        rotor.rotation.z = rotSpeed * 3.5
      })

      // Secondary / Counter rotation
      contraRotors.forEach((rotor) => {
        rotor.rotation.z = -rotSpeed * 1.8
      })

      // Reciprocating pistons
      pistons.forEach(({ mesh, angleOffset, basePos }) => {
        const stroke = 0.35
        const offset = Math.sin(rotSpeed * 3.5 + angleOffset) * stroke
        mesh.position.y = basePos.y + offset
      })

      renderer.render(scene, camera)
    }

    animFrameRef.current = requestAnimationFrame(animate)

    // Resize Handler
    const handleResize = () => {
      if (!container || !renderer || !camera) return
      const w = container.clientWidth
      const h = container.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    const resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(container)

    return () => {
      resizeObserver.disconnect()
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [machine.id])

  // React to viewMode and exploded state changes
  React.useEffect(() => {
    const { explodables, clippingPlane } = movingPartsRef.current
    const scene = sceneRef.current
    const renderer = rendererRef.current
    if (!scene || !renderer) return

    // ViewMode handling:
    // 1. Cutaway
    if (viewMode === "cutaway") {
      clippingPlane.setComponents(0, 1, 0, 0.1)
      renderer.clippingPlanes = [clippingPlane]
    } else {
      renderer.clippingPlanes = []
    }

    // 2. Exploded
    const explodeDistance = viewMode === "exploded" ? 1.4 : 0
    explodables.forEach(({ mesh, basePos, explodeDir }) => {
      mesh.position.set(
        basePos.x + explodeDir.x * explodeDistance,
        basePos.y + explodeDir.y * explodeDistance,
        basePos.z + explodeDir.z * explodeDistance
      )
    })

    // 3. X-Ray
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (obj.userData.isShell) {
          if (viewMode === "xray") {
            obj.material.transparent = true
            obj.material.opacity = 0.25
            obj.material.wireframe = false
            obj.material.roughness = 0.1
          } else {
            obj.material.transparent = false
            obj.material.opacity = 1.0
            obj.material.wireframe = false
            obj.material.roughness = obj.userData.origRoughness ?? 0.3
          }
        }
      }
    })
  }, [viewMode])

  // Mouse drag handlers for Orbiting
  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true
    prevMouseRef.current = { x: e.clientX, y: e.clientY }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return
    const dx = e.clientX - prevMouseRef.current.x
    const dy = e.clientY - prevMouseRef.current.y
    prevMouseRef.current = { x: e.clientX, y: e.clientY }

    cameraAngleRef.current.az -= dx * 0.5
    cameraAngleRef.current.el = Math.max(-10, Math.min(85, cameraAngleRef.current.el + dy * 0.5))
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    isDraggingRef.current = false
    try {
      ;(e.target as HTMLElement).releasePointerCapture(e.pointerId)
    } catch {
      // Ignored if already released
    }
  }

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    cameraAngleRef.current.dist = Math.max(2.2, Math.min(12, cameraAngleRef.current.dist + e.deltaY * 0.005))
  }

  return (
    <div
      ref={containerRef}
      className="relative size-full cursor-grab overflow-hidden active:cursor-grabbing"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
      aria-label={`${machine.name} 3D interactive mechanism viewport`}
    />
  )
}

// Geometry Builder for the 6 Machines
function buildMachineGeometry(
  machineId: string,
  scene: THREE.Scene,
  partsState: {
    rotors: THREE.Object3D[]
    contraRotors: THREE.Object3D[]
    pistons: { mesh: THREE.Object3D; angleOffset: number; basePos: THREE.Vector3 }[]
    explodables: { mesh: THREE.Object3D; basePos: THREE.Vector3; explodeDir: THREE.Vector3 }[]
    materials: THREE.Material[]
    clippingPlane: THREE.Plane
  }
) {
  // Clear previous state
  partsState.rotors = []
  partsState.contraRotors = []
  partsState.pistons = []
  partsState.explodables = []

  // Reusable Materials
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x989ea4,
    roughness: 0.25,
    metalness: 0.85,
  })
  titaniumMat.userData.origRoughness = 0.25

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xc4c7cc,
    roughness: 0.2,
    metalness: 0.9,
  })
  steelMat.userData.origRoughness = 0.2

  const darkAlloyMat = new THREE.MeshStandardMaterial({
    color: 0x24282e,
    roughness: 0.45,
    metalness: 0.65,
  })
  darkAlloyMat.userData.origRoughness = 0.45

  const brassGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd4a042,
    roughness: 0.3,
    metalness: 0.85,
  })

  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xc86432,
    roughness: 0.35,
    metalness: 0.8,
  })

  const rubyJewelMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0115f,
    roughness: 0.1,
    transmission: 0.85,
    thickness: 0.5,
    metalness: 0.05,
  })

  const rootGroup = new THREE.Group()
  scene.add(rootGroup)

  if (machineId === "turbofan") {
    // 1. TURBOFAN ENGINE
    // Outer Nacelle Shell
    const nacelleGeo = new THREE.CylinderGeometry(1.7, 1.55, 3.2, 48, 1, true)
    const nacelleMesh = new THREE.Mesh(nacelleGeo, darkAlloyMat)
    nacelleMesh.rotation.x = Math.PI / 2
    nacelleMesh.castShadow = true
    nacelleMesh.userData.isShell = true
    rootGroup.add(nacelleMesh)
    partsState.explodables.push({
      mesh: nacelleMesh,
      basePos: nacelleMesh.position.clone(),
      explodeDir: new THREE.Vector3(0, 1.2, 0),
    })

    // Central Core Shaft
    const shaftGeo = new THREE.CylinderGeometry(0.18, 0.18, 3.4, 24)
    const shaftMesh = new THREE.Mesh(shaftGeo, steelMat)
    shaftMesh.rotation.x = Math.PI / 2
    rootGroup.add(shaftMesh)

    // Fan Hub & Spinner
    const spinnerGeo = new THREE.ConeGeometry(0.45, 0.9, 32)
    const spinnerMesh = new THREE.Mesh(spinnerGeo, titaniumMat)
    spinnerMesh.rotation.x = Math.PI / 2
    spinnerMesh.position.z = 1.6

    // Fan Blades (16 Blades)
    const fanGroup = new THREE.Group()
    fanGroup.position.z = 1.35
    fanGroup.add(spinnerMesh)

    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2
      const bladeGeo = new THREE.BoxGeometry(0.14, 1.15, 0.04)
      const blade = new THREE.Mesh(bladeGeo, titaniumMat)
      blade.position.set(Math.cos(angle) * 0.75, Math.sin(angle) * 0.75, 0)
      blade.rotation.z = angle + 0.35
      blade.rotation.x = 0.4
      blade.castShadow = true
      fanGroup.add(blade)
    }
    rootGroup.add(fanGroup)
    partsState.rotors.push(fanGroup)
    partsState.explodables.push({
      mesh: fanGroup,
      basePos: fanGroup.position.clone(),
      explodeDir: new THREE.Vector3(0, 0, 1.5),
    })

    // High Pressure Compressor Stages
    const hpcGroup = new THREE.Group()
    for (let s = 0; s < 5; s++) {
      const zPos = 0.5 - s * 0.28
      const radius = 0.65 - s * 0.05
      const discGeo = new THREE.CylinderGeometry(radius, radius, 0.08, 24)
      const disc = new THREE.Mesh(discGeo, steelMat)
      disc.rotation.x = Math.PI / 2
      disc.position.z = zPos
      hpcGroup.add(disc)
    }
    rootGroup.add(hpcGroup)
    partsState.contraRotors.push(hpcGroup)

    // Combustor Section Ring
    const combustorGeo = new THREE.TorusGeometry(0.55, 0.12, 16, 32)
    const combustorMesh = new THREE.Mesh(
      combustorGeo,
      new THREE.MeshStandardMaterial({
        color: 0xff6622,
        emissive: 0xaa2200,
        emissiveIntensity: 0.6,
        roughness: 0.4,
      })
    )
    combustorMesh.position.z = -0.9
    rootGroup.add(combustorMesh)

    // High Pressure Turbine
    const hptGroup = new THREE.Group()
    hptGroup.position.z = -1.2
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2
      const bladeGeo = new THREE.BoxGeometry(0.08, 0.45, 0.02)
      const blade = new THREE.Mesh(bladeGeo, titaniumMat)
      blade.position.set(Math.cos(angle) * 0.35, Math.sin(angle) * 0.35, 0)
      blade.rotation.z = angle
      hptGroup.add(blade)
    }
    rootGroup.add(hptGroup)
    partsState.contraRotors.push(hptGroup)
  } else if (machineId === "tourbillon") {
    // 2. FLYING TOURBILLON
    const tourbGroup = new THREE.Group()
    rootGroup.add(tourbGroup)

    // Main Carriage Cage (revolving at 1 RPM)
    const cageGeo = new THREE.CylinderGeometry(1.6, 1.6, 0.12, 32)
    const cageMesh = new THREE.Mesh(cageGeo, titaniumMat)
    tourbGroup.add(cageMesh)

    const topBridgeGeo = new THREE.BoxGeometry(3.0, 0.15, 0.3)
    const topBridge = new THREE.Mesh(topBridgeGeo, steelMat)
    topBridge.position.y = 0.9
    tourbGroup.add(topBridge)

    // Balance Wheel with counterweights
    const balanceRimGeo = new THREE.TorusGeometry(1.2, 0.08, 16, 48)
    const balanceMesh = new THREE.Mesh(balanceRimGeo, brassGoldMat)
    balanceMesh.position.y = 0.45
    tourbGroup.add(balanceMesh)
    partsState.rotors.push(balanceMesh)

    // Silicon Hairspring spiral
    const springGroup = new THREE.Group()
    springGroup.position.y = 0.6
    for (let r = 0.2; r < 0.9; r += 0.12) {
      const ringGeo = new THREE.TorusGeometry(r, 0.02, 8, 32)
      const ring = new THREE.Mesh(ringGeo, steelMat)
      springGroup.add(ring)
    }
    tourbGroup.add(springGroup)

    // Synthetic Ruby Jewels
    for (let j = 0; j < 4; j++) {
      const rubyGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.15, 12)
      const ruby = new THREE.Mesh(rubyGeo, rubyJewelMat)
      ruby.position.set(Math.sin((j / 4) * Math.PI * 2) * 0.8, 0.45, Math.cos((j / 4) * Math.PI * 2) * 0.8)
      tourbGroup.add(ruby)
    }

    // Escape Wheel with pointed ratchet teeth
    const escapeWheelGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.06, 15)
    const escapeWheel = new THREE.Mesh(escapeWheelGeo, steelMat)
    escapeWheel.position.set(0.65, 0.2, 0.65)
    tourbGroup.add(escapeWheel)
    partsState.contraRotors.push(escapeWheel)

    partsState.explodables.push({
      mesh: topBridge,
      basePos: topBridge.position.clone(),
      explodeDir: new THREE.Vector3(0, 1.5, 0),
    })
  } else if (machineId === "lvad-pump") {
    // 3. HEARTMATE 3 LVAD
    // Inflow conduit tube
    const tubeGeo = new THREE.CylinderGeometry(0.9, 0.9, 2.2, 32)
    const tubeMesh = new THREE.Mesh(tubeGeo, titaniumMat)
    tubeMesh.userData.isShell = true
    rootGroup.add(tubeMesh)
    partsState.explodables.push({
      mesh: tubeMesh,
      basePos: tubeMesh.position.clone(),
      explodeDir: new THREE.Vector3(0, 1.2, 0),
    })

    // Levitation Motor Stator Coils
    const statorGroup = new THREE.Group()
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2
      const coilGeo = new THREE.BoxGeometry(0.35, 0.8, 0.3)
      const coil = new THREE.Mesh(coilGeo, copperMat)
      coil.position.set(Math.cos(ang) * 1.15, 0, Math.sin(ang) * 1.15)
      statorGroup.add(coil)
    }
    rootGroup.add(statorGroup)

    // MagLev Rotor Impeller
    const rotorGroup = new THREE.Group()
    const hubGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.6, 24)
    const hubMesh = new THREE.Mesh(hubGeo, steelMat)
    rotorGroup.add(hubMesh)

    // Curved Flow Vanes (4 Blades)
    for (let b = 0; b < 4; b++) {
      const ang = (b / 4) * Math.PI * 2
      const bladeGeo = new THREE.BoxGeometry(0.35, 0.45, 0.06)
      const blade = new THREE.Mesh(bladeGeo, titaniumMat)
      blade.position.set(Math.cos(ang) * 0.35, 0, Math.sin(ang) * 0.35)
      blade.rotation.y = ang + 0.5
      rotorGroup.add(blade)
    }
    rootGroup.add(rotorGroup)
    partsState.rotors.push(rotorGroup)
  } else if (machineId === "planetary-gearbox") {
    // 4. PLANETARY GEARBOX
    // Ring Gear Outer
    const ringGeo = new THREE.CylinderGeometry(1.85, 1.85, 0.6, 48, 1, true)
    const ringMesh = new THREE.Mesh(ringGeo, darkAlloyMat)
    ringMesh.rotation.x = Math.PI / 2
    ringMesh.userData.isShell = true
    rootGroup.add(ringMesh)
    partsState.explodables.push({
      mesh: ringMesh,
      basePos: ringMesh.position.clone(),
      explodeDir: new THREE.Vector3(0, 0, -1.2),
    })

    // Sun Gear (Center)
    const sunGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.5, 18)
    const sunMesh = new THREE.Mesh(sunGeo, steelMat)
    sunMesh.rotation.x = Math.PI / 2
    rootGroup.add(sunMesh)
    partsState.rotors.push(sunMesh)

    // Carrier & 3 Planet Gears
    const carrierGroup = new THREE.Group()
    const carrierPlateGeo = new THREE.CylinderGeometry(1.4, 1.4, 0.1, 32)
    const carrierPlate = new THREE.Mesh(carrierPlateGeo, brassGoldMat)
    carrierPlate.rotation.x = Math.PI / 2
    carrierPlate.position.z = 0.35
    carrierGroup.add(carrierPlate)

    for (let p = 0; p < 3; p++) {
      const angle = (p / 3) * Math.PI * 2
      const dist = 1.15
      const planetGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.48, 24)
      const planetMesh = new THREE.Mesh(planetGeo, steelMat)
      planetMesh.rotation.x = Math.PI / 2
      planetMesh.position.set(Math.cos(angle) * dist, Math.sin(angle) * dist, 0)
      carrierGroup.add(planetMesh)
    }
    rootGroup.add(carrierGroup)
    partsState.contraRotors.push(carrierGroup)

    partsState.explodables.push({
      mesh: carrierPlate,
      basePos: carrierPlate.position.clone(),
      explodeDir: new THREE.Vector3(0, 0, 1.4),
    })
  } else if (machineId === "radial-engine") {
    // 5. RADIAL 9-CYLINDER ENGINE
    const engineGroup = new THREE.Group()
    rootGroup.add(engineGroup)

    // Central Crankcase
    const crankcaseGeo = new THREE.CylinderGeometry(0.9, 0.9, 0.8, 32)
    const crankcase = new THREE.Mesh(crankcaseGeo, darkAlloyMat)
    crankcase.rotation.x = Math.PI / 2
    engineGroup.add(crankcase)

    // Crankshaft Center
    const crankGeo = new THREE.CylinderGeometry(0.18, 0.18, 1.2, 16)
    const crankMesh = new THREE.Mesh(crankGeo, steelMat)
    crankMesh.rotation.x = Math.PI / 2
    engineGroup.add(crankMesh)
    partsState.rotors.push(crankMesh)

    // 9 Radial Cylinders & Reciprocating Pistons
    for (let c = 0; c < 9; c++) {
      const angle = (c / 9) * Math.PI * 2
      const cylGroup = new THREE.Group()
      cylGroup.rotation.z = angle

      // Cylinder Barrel
      const barrelGeo = new THREE.CylinderGeometry(0.35, 0.35, 1.1, 16)
      const barrel = new THREE.Mesh(barrelGeo, darkAlloyMat)
      barrel.position.y = 1.25
      cylGroup.add(barrel)

      // Cooling Fins
      for (let f = 0; f < 5; f++) {
        const finGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.03, 16)
        const fin = new THREE.Mesh(finGeo, steelMat)
        fin.position.y = 1.0 + f * 0.12
        cylGroup.add(fin)
      }

      // Piston
      const pistonGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.35, 16)
      const piston = new THREE.Mesh(pistonGeo, titaniumMat)
      piston.position.y = 1.15
      cylGroup.add(piston)

      engineGroup.add(cylGroup)
      partsState.pistons.push({
        mesh: piston,
        angleOffset: (c * Math.PI * 4) / 9,
        basePos: piston.position.clone(),
      })
    }
  } else {
    // 6. AXIAL SWASHPLATE HYDRAULIC PUMP
    const pumpGroup = new THREE.Group()
    rootGroup.add(pumpGroup)

    // Swashplate Cradle (inclined)
    const swashGeo = new THREE.CylinderGeometry(1.3, 1.3, 0.18, 32)
    const swashMesh = new THREE.Mesh(swashGeo, brassGoldMat)
    swashMesh.rotation.x = 0.35
    swashMesh.position.z = 1.1
    pumpGroup.add(swashMesh)
    partsState.explodables.push({
      mesh: swashMesh,
      basePos: swashMesh.position.clone(),
      explodeDir: new THREE.Vector3(0, 0, 1.3),
    })

    // Rotating Cylinder Barrel
    const barrelGeo = new THREE.CylinderGeometry(1.2, 1.2, 1.6, 32)
    const barrelMesh = new THREE.Mesh(barrelGeo, darkAlloyMat)
    barrelMesh.rotation.x = Math.PI / 2
    pumpGroup.add(barrelMesh)
    partsState.rotors.push(barrelMesh)

    // 9 Axial Pistons sliding in barrel
    for (let p = 0; p < 9; p++) {
      const angle = (p / 9) * Math.PI * 2
      const dist = 0.8
      const pistonGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.9, 16)
      const pistonMesh = new THREE.Mesh(pistonGeo, steelMat)
      pistonMesh.rotation.x = Math.PI / 2
      pistonMesh.position.set(Math.cos(angle) * dist, Math.sin(angle) * dist, 0.25)
      barrelMesh.add(pistonMesh)
    }
  }
}
