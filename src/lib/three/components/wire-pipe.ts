import * as THREE from "three"
import { attachInkOutline } from "../materials"

export interface ConduitOptions {
  points: THREE.Vector3[]
  radius: number
  material: THREE.Material
  nutMat?: THREE.Material
  addEndNuts?: boolean
  tubularSegments?: number
}

/**
 * Reusable smooth curved pipe / copper line / electrical wire harness
 * along CatmullRomCurve3 with optional flared brass coupling nuts at endpoints.
 */
export function buildCurvedConduit(opts: ConduitOptions): THREE.Group {
  const group = new THREE.Group()
  const curve = new THREE.CatmullRomCurve3(opts.points)
  const tubeGeo = new THREE.TubeGeometry(curve, opts.tubularSegments ?? 28, opts.radius, 10, false)
  const tubeMesh = new THREE.Mesh(tubeGeo, opts.material)
  attachInkOutline(tubeMesh, 26)
  group.add(tubeMesh)

  if (opts.addEndNuts && opts.nutMat && opts.points.length >= 2) {
    const endpoints = [
      { pos: opts.points[0], next: opts.points[1] },
      { pos: opts.points[opts.points.length - 1], next: opts.points[opts.points.length - 2] },
    ]
    endpoints.forEach(({ pos, next }) => {
      const nut = new THREE.Mesh(
        new THREE.CylinderGeometry(opts.radius * 1.75, opts.radius * 1.75, opts.radius * 2.4, 6),
        opts.nutMat!
      )
      const dir = new THREE.Vector3().subVectors(next, pos).normalize()
      nut.position.copy(pos)
      nut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
      attachInkOutline(nut, 18)
      group.add(nut)
    })
  }

  return group
}
