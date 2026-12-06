import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Ultrasonic Diffuser Base Pedestal, 1.7 MHz Piezoelectric Ceramic Transducer,
 * Oscillator PCB, Mini Blower & Water / Essential Oil Reservoir Sub-Assembly
 */
export function buildDiffuserReservoirAndTransducer(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. Warm Wood-Grain Base Pedestal + Ambient LED Mood Light Ring
  const baseGroup = new THREE.Group()
  baseGroup.position.y = -0.95
  root.add(baseGroup)

  const woodBase = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.86, 0.36, 32), pal.copper)
  attachInkOutline(woodBase, 22)
  baseGroup.add(woodBase)

  const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.91, 0.028, 8, 32), pal.sandyOrange)
  ledRing.rotation.x = Math.PI / 2
  ledRing.position.y = 0.18
  baseGroup.add(ledRing)

  // Front Tactile Mist & Timer Buttons
  for (const xBtn of [-0.14, 0.14]) {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 12), pal.whiteShell)
    btn.rotation.x = Math.PI / 2
    btn.position.set(xBtn, -0.02, 0.90)
    attachInkOutline(btn, 16)
    baseGroup.add(btn)
  }

  // 1.7 MHz High-Frequency Ultrasonic Oscillator PCB + Mini Blower Fan
  const pcb = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 24), pal.teal)
  pcb.position.y = -0.06
  attachInkOutline(pcb, 18)
  baseGroup.add(pcb)

  const miniBlower = new THREE.Group()
  miniBlower.position.set(-0.34, 0.04, 0.12)
  baseGroup.add(miniBlower)
  parts.rotorsY.push(miniBlower)

  const blowerHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 14), pal.slate)
  attachInkOutline(blowerHub, 18)
  miniBlower.add(blowerHub)
  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.016), pal.skyBlue)
    fin.position.set(Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15)
    fin.rotation.y = -a + 0.4
    miniBlower.add(fin)
  }
  tagPart(parts, "oscillator-base", baseGroup)

  parts.explodables.push({
    mesh: baseGroup,
    basePos: baseGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.82, 0),
  })

  // 2. 1.7 MHz Piezoelectric Ceramic Vibrating Disc + Brass Electrode Ring
  const piezoGroup = new THREE.Group()
  piezoGroup.position.y = -0.68
  root.add(piezoGroup)

  const brassMount = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 22), pal.amber)
  attachInkOutline(brassMount, 18)
  piezoGroup.add(brassMount)

  const ceramicDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 20), pal.whiteShell)
  ceramicDisc.position.y = 0.03
  attachInkOutline(ceramicDisc, 18)
  piezoGroup.add(ceramicDisc)
  parts.algoNodes.push({ mesh: ceramicDisc, idx: 0 })
  tagPart(parts, "piezo-disc", piezoGroup)

  parts.explodables.push({
    mesh: piezoGroup,
    basePos: piezoGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.28, 0.72),
  })

  // 3. Polypropylene Water Reservoir + Floating Essential Oil Micro-Layer + Float Sensor
  const tankGroup = new THREE.Group()
  tankGroup.position.y = -0.24
  root.add(tankGroup)

  const waterMat = new THREE.MeshLambertMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
  })
  parts.materials.push(waterMat)

  const waterPool = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.74, 0.68, 28), waterMat)
  attachInkOutline(waterPool, 24)
  tankGroup.add(waterPool)

  // Golden Essential Oil Micro-Film & Micro-Droplets on Water Surface
  const oilLayer = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.03, 28), pal.amber)
  oilLayer.position.y = 0.35
  tankGroup.add(oilLayer)

  // Water-Level Reed Float Switch Pillar
  const floatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.56, 10), pal.slate)
  floatPost.position.set(0.44, 0.02, -0.18)
  attachInkOutline(floatPost, 16)
  tankGroup.add(floatPost)
  tagPart(parts, "water-reservoir", tankGroup)

  parts.explodables.push({
    mesh: tankGroup,
    basePos: tankGroup.position.clone(),
    explodeDir: new THREE.Vector3(-0.95, 0.15, 0),
  })
}
