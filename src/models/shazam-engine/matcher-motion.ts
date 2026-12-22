import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import type { ShazamSolveResult } from "@/data/shazam-solver"

export interface MatcherMotionHandle {
  update: (
    res: ShazamSolveResult,
    elapsed: number,
    isBroken: boolean,
    isExploded: boolean,
    spireTopLocalY: number
  ) => void
}

/**
 * Kinetic Hash-Shard & Vote-Collector Engine overlays for Shazam Station 3:
 *   - 3-way Shard Distributor manifold (h mod 3) + 3 sweeping blade hash-probe cursors
 *   - Blinking activity LEDs across all 3 RAM blades + 4 NVMe drive bays
 *   - 10 rising vote beads shooting UP from RAM blades into the 13-bin Δt histogram
 *   - Pulsing Match-Lock Halo Ring orbiting the winning center τ* spire
 */
export function attachMatcherMotion(
  rackRoot: THREE.Group,
  histGroup: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
): MatcherMotionHandle {
  // === 1. 3-WAY SHARD DISTRIBUTOR MANIFOLD (left rack intake -> 3 RAM blades) ===
  const shardPipeColors = [pal.claudeOrange, pal.skyBlue, pal.sage]
  const bladeYs = [0.012, 0.137, 0.262]
  bladeYs.forEach((by, i) => {
    rackRoot.add(
      buildCurvedConduit({
        points: [
          new THREE.Vector3(-0.56, 0.0, 0.0),
          new THREE.Vector3(-0.54, by, 0.22),
          new THREE.Vector3(-0.48, by, 0.39),
        ],
        radius: 0.013,
        material: shardPipeColors[i],
        nutMat: pal.copper,
        addEndNuts: false,
        tubularSegments: 12,
      })
    )
  })

  // 3 animated glowing hash-probe cursors sweeping horizontally across the 3 blade fronts
  const probeCursors: THREE.Mesh[] = []
  bladeYs.forEach((by, i) => {
    const curMat = new THREE.MeshBasicMaterial({
      color: i === 0 ? 0xec8b53 : i === 1 ? 0x38bdf8 : 0x66c282,
      transparent: true,
      opacity: 0.95,
    })
    parts.materials.push(curMat)
    const cursor = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.044, 0.022), curMat)
    cursor.position.set(0, by, 0.415)
    cursor.userData.frameEffect = true
    cursor.raycast = () => {}
    rackRoot.add(cursor)
    probeCursors.push(cursor)
  })

  // === 2. BLINKING ACTIVITY LEDS (3 blades × 3 LEDs + 4 NVMe drive LEDs) ===
  const bladeLedMats: THREE.MeshBasicMaterial[] = []
  bladeYs.forEach((by) => {
    for (let l = 0; l < 3; l++) {
      const mat = new THREE.MeshBasicMaterial({ color: l === 1 ? 0xec8b53 : 0x66c282 })
      parts.materials.push(mat)
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.026, 0.016), mat)
      led.position.set(0.32 + l * 0.045, by, 0.408)
      led.userData.frameEffect = true
      led.raycast = () => {}
      rackRoot.add(led)
      bladeLedMats.push(mat)
    }
  })

  const nvmeLedMats: THREE.MeshBasicMaterial[] = []
  for (let s = 0; s < 4; s++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0x66c282 })
    parts.materials.push(mat)
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.022, 0.018), mat)
    led.position.set(-0.375 + s * 0.25 - 0.06, -0.20, 0.399)
    led.userData.frameEffect = true
    led.raycast = () => {}
    rackRoot.add(led)
    nvmeLedMats.push(mat)
  }

  // === 3. RISING VOTE-COLLECTOR CHUTE + 10 FLYING VOTE BEADS ===
  const chuteGeo = new THREE.BoxGeometry(0.016, 0.22, 0.016)
  for (const cx of [-0.055, 0.055]) {
    const rail = new THREE.Mesh(chuteGeo, pal.silver)
    rail.position.set(cx, 0.34, 0.425)
    rackRoot.add(rail)
  }

  const voteBeads: { mesh: THREE.Mesh; isMatch: boolean; targetX: number; phase: number; speed: number }[] = []
  const outerXs = [-0.28, 0.21, 0.35]
  for (let i = 0; i < 10; i++) {
    const isMatch = i < 7
    const targetX = isMatch ? 0 : outerXs[i % outerXs.length]
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(isMatch ? 0.032 : 0.024, 0),
      isMatch ? pal.claudeOrange : pal.skyBlue
    )
    mesh.userData.frameEffect = true
    mesh.raycast = () => {}
    attachInkOutline(mesh, 24)
    rackRoot.add(mesh)
    voteBeads.push({
      mesh,
      isMatch,
      targetX,
      phase: i / 10,
      speed: isMatch ? 1.15 : 0.72,
    })
  }

  // === 4. PULSING MATCH-LOCK HALO RING AROUND WINNING τ* SPIRE ===
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xec8b53,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
  })
  parts.materials.push(haloMat)
  const matchHalo = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.012, 8, 28), haloMat)
  matchHalo.rotation.x = Math.PI / 2
  matchHalo.position.set(0, 0.56, 0.09)
  matchHalo.userData.frameEffect = true
  matchHalo.raycast = () => {}
  histGroup.add(matchHalo)

  return {
    update: (res, elapsed, isBroken, isExploded, spireTopLocalY) => {
      const rate = isBroken ? 0.15 : 0.75 + (res.fanOut / 10) * 0.75

      probeCursors.forEach((cur, i) => {
        cur.visible = !isExploded
        if (!cur.visible) return
        const sweep = Math.sin(elapsed * (2.6 * rate) + i * 2.1) * 0.22
        cur.position.x = 0.02 + sweep
      })

      bladeLedMats.forEach((mat, idx) => {
        if (isBroken) {
          mat.color.setHex(Math.sin(elapsed * 14 + idx) > 0 ? 0xef4444 : 0x3f1d1d)
          return
        }
        const on = Math.sin(elapsed * (6.5 + (idx % 3) * 2.4) + idx * 1.9) > -0.15
        mat.color.setHex(on ? (idx % 3 === 1 ? 0xec8b53 : 0x66c282) : 0x1e293b)
      })

      nvmeLedMats.forEach((mat, idx) => {
        if (isBroken) {
          mat.color.setHex(0xef4444)
          return
        }
        const wave = Math.floor(elapsed * (res.isMatched ? 5.5 : 2.0)) % 4
        mat.color.setHex(wave === idx ? 0xec8b53 : res.isMatched ? 0x66c282 : 0x475569)
      })

      voteBeads.forEach((b) => {
        b.mesh.visible = !isBroken && !isExploded && (b.isMatch ? res.confidencePct > 20 : true)
        if (!b.mesh.visible) return
        const u = (elapsed * b.speed * rate + b.phase) % 1
        const startX = (b.phase - 0.5) * 0.42
        b.mesh.position.x = THREE.MathUtils.lerp(startX, b.targetX, u)
        b.mesh.position.y = 0.04 + u * 0.52
        b.mesh.position.z = THREE.MathUtils.lerp(0.425, 0.09, Math.pow(u, 1.4))
        b.mesh.rotation.y = elapsed * 3.5 + b.phase * 6
      })

      matchHalo.visible = !isBroken && !isExploded && res.isMatched
      if (matchHalo.visible) {
        const s = 0.88 + Math.sin(elapsed * 5.2) * 0.14
        matchHalo.scale.set(s, s, 1)
        matchHalo.position.y = Math.min(0.64, spireTopLocalY + 0.02 + Math.sin(elapsed * 3.6) * 0.02)
        haloMat.opacity = 0.45 + 0.4 * (0.5 + 0.5 * Math.sin(elapsed * 5.2))
      }
    },
  }
}
