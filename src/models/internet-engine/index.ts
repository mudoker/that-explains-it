import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildClientStation } from "./client-browser"
import { buildCoreRoutingStation } from "./core-routing"
import { buildEdgeOriginStation } from "./edge-origin"
import { attachInternetMotion } from "./traffic-motion"

/**
 * The Internet Request–Response Engine — 3-Station Industrial Hardware Assembly:
 *   - Left   (x = -1.96..-1.10): Client Browser Laptop + Local NAT / Stub DNS + Ingress Fiber
 *   - Center (x =  0.00): 19" Anycast BGP Router + cwnd Aperture + DNS Tower + PDU L2→L7 Stack
 *   - Right  (x = +1.84): Subsea Optical Trunk + Edge CDN V8 Cache + Origin VPC/NVMe + OLED Scope
 */
export function buildInternetEngineModel(scene: THREE.Scene, parts: MovingPartsState) {
  const root = new THREE.Group()
  scene.add(root)

  const client = buildClientStation(root, parts)
  const core = buildCoreRoutingStation(root, parts)
  const edge = buildEdgeOriginStation(root, parts)

  attachInternetMotion(root, parts, client, core, edge)
  attachFailureVfx(scene, parts, new THREE.Vector3(0.0, 0.1, 0))
}
