import * as THREE from "three"
import type { MovingPartsState } from "./types"

const _tmpColor = new THREE.Color()

function setGroupEmissive(
  objs: THREE.Object3D[] | undefined,
  colorHex: number,
  intensity: number,
  skipHighlighted: boolean
) {
  if (!objs || skipHighlighted) return
  for (const obj of objs) {
    obj.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return
      const mats = Array.isArray(child.material) ? child.material : [child.material]
      for (const mat of mats) {
        if (
          mat instanceof THREE.MeshLambertMaterial ||
          mat instanceof THREE.MeshStandardMaterial ||
          mat instanceof THREE.MeshPhysicalMaterial
        ) {
          mat.emissive.setHex(colorHex)
          mat.emissiveIntensity = intensity
        }
      }
    })
  }
}

/**
 * Applies live, per-frame 3D visual transformations driven by every machine's
 * interactive parameter sliders (effects, wave speed/scale/reach/color,
 * thermal glow, flame tilt, suspension ride height, obstacles, etc.).
 */
export function applyMachineInputVisuals(params: {
  machineId: string
  parts: MovingPartsState
  inputs: Record<string, number>
  elapsed: number
  dt: number
  isBroken: boolean
  isExploded: boolean
  highlightedPartId: string | null
}) {
  const { machineId, parts, inputs, elapsed, dt, isBroken, isExploded, highlightedPartId } = params

  // 1. Run any model-specific geometry updaters (walls, phone gap/offset, fuel level, etc.)
  for (const updater of parts.inputUpdaters) {
    updater(inputs, { elapsed, dt, isBroken, isExploded })
  }

  // 2. Machine-specific effect & material visual bindings
  switch (machineId) {
    case "wifi-router": {
      const bw = inputs["channelBw"] ?? 160
      const distM = inputs["distance"] ?? 4
      const walls = inputs["walls"] ?? 1
      const streams = inputs["mimoStreams"] ?? 4
      const bwScale = 0.55 + (bw / 160) * 0.85
      const wallAtten = Math.max(0.22, 1 - walls * 0.18)
      const reach = 1.15 + ((distM - 1) / 17) * 1.15

      parts.soundWaves.forEach((sw, idx) => {
        sw.maxDist = reach
        sw.maxScale = (1.1 + bwScale * 0.85) * (0.7 + (streams / 4) * 0.45)
        sw.speed = 0.8 + (bw / 160) * 0.95
        const activeStream = idx < Math.max(2, Math.round((streams / 4) * parts.soundWaves.length))
        if (!activeStream) sw.mesh.visible = false
        const mat = sw.mesh.material as THREE.MeshBasicMaterial
        if (mat && typeof mat.opacity === "number") {
          mat.opacity *= wallAtten
        }
      })
      break
    }

    case "magsafe-charger": {
      const pIn = inputs["inputPower"] ?? 18
      const gap = inputs["coilGap"] ?? 2.5
      const offset = inputs["coilOffset"] ?? 0
      const amb = inputs["ambientTemp"] ?? 24
      const pNorm = (pIn - 5) / 15
      const coupling = Math.max(0.25, 1 - (gap - 1.5) * 0.11 - (offset / 8) * 0.35)
      const heatNorm = Math.max(0, Math.min(1, (amb - 15) / 25 + (1 - coupling) * 0.55))

      parts.soundWaves.forEach((sw) => {
        sw.speed = 0.7 + pNorm * 1.35
        sw.maxScale = 0.75 + pNorm * 0.75 * coupling
        const mat = sw.mesh.material as THREE.MeshBasicMaterial
        if (mat && typeof mat.opacity === "number") {
          mat.opacity *= 0.45 + coupling * 0.55
        }
      })

      if (!isBroken) {
        const thermalHex = heatNorm > 0.65 ? 0xef4444 : 0xec8b53
        setGroupEmissive(
          parts.highlightGroups["tx-coil"],
          thermalHex,
          0.08 + heatNorm * 0.45 + pNorm * 0.12,
          highlightedPartId === "tx-coil"
        )
      }
      break
    }

    case "air-purifier": {
      const fanPct = inputs["fanSpeed"] ?? 75
      const roomM2 = inputs["roomArea"] ?? 30
      const dustLoad = inputs["filterLoad"] ?? 15
      const initPm = inputs["initialPm25"] ?? 85
      const fanNorm = (fanPct - 20) / 80
      const loadFactor = Math.max(0.28, 1 - (dustLoad / 80) * 0.68)
      const pmNorm = Math.max(0, Math.min(1, (initPm - 20) / 230))
      const roomSpread = 0.72 + ((roomM2 - 12) / 48) * 0.75

      parts.windWaves.forEach((w, idx) => {
        const isIntake = idx < 8 // First 8 waves are amber dusty intake; remaining 7 are clean sky-blue exhaust
        const mat = w.mesh.material as THREE.MeshBasicMaterial
        if (isIntake) {
          w.speed = (0.7 + fanNorm * 1.9) * loadFactor
          w.amplitude = 0.03 + pmNorm * 0.085
          const s = (0.45 + pmNorm * 1.35) * roomSpread
          w.mesh.scale.set(s, s, s)
          if (mat && typeof mat.opacity === "number") mat.opacity = 0.25 + pmNorm * 0.7
        } else {
          w.speed = (0.8 + fanNorm * 2.6) * loadFactor
          w.amplitude = (0.035 + fanNorm * 0.08) * loadFactor
          const hScale = (0.35 + fanNorm * 1.85) * loadFactor
          w.mesh.scale.set(0.65 + roomSpread * 0.45, hScale, 0.65 + roomSpread * 0.45)
          if (mat && typeof mat.opacity === "number") mat.opacity = 0.3 + fanNorm * 0.65 * loadFactor
        }
      })

      // Dramatic dust-cake darkening on the 18-pleat HEPA filter
      const hepaObjs = parts.highlightGroups["hepa-filter"]
      if (hepaObjs && highlightedPartId !== "hepa-filter") {
        const dustT = dustLoad / 80
        _tmpColor.setHex(0xfaf5eb).lerp(new THREE.Color(0x3f372d), dustT * 0.92)
        for (const obj of hepaObjs) {
          obj.traverse((child) => {
            if (!(child instanceof THREE.Mesh)) return
            const mat = child.material as THREE.MeshLambertMaterial
            if (mat && mat.color && child.geometry instanceof THREE.BoxGeometry) {
              mat.color.copy(_tmpColor)
            }
          })
        }
      }

      // Laser PM2.5 sensor glow reacts sharply to initial PM2.5 concentration
      const pmColor = initPm > 140 ? 0xef4444 : initPm > 70 ? 0xf59e0b : 0x22c55e
      setGroupEmissive(
        parts.highlightGroups["pm25-sensor"],
        pmColor,
        0.22 + pmNorm * 0.65,
        highlightedPartId === "pm25-sensor"
      )
      break
    }

    case "ultrasonic-diffuser": {
      const mist = inputs["mistLevel"] ?? 75
      const freq = inputs["freqMhz"] ?? 1.7
      const blower = inputs["blowerPct"] ?? 70
      const mistNorm = (mist - 20) / 80
      const blowerNorm = (blower - 30) / 70
      const freqNorm = (freq - 1.2) / 1.2 // 0 at 1.2 MHz (coarse), 1 at 2.4 MHz (ultra-fine)

      // Dramatic droplet diameter shift: 1.2 MHz = large 2.2x beads, 2.4 MHz = fine 0.45x micro-mist
      const dropletScale = Math.max(0.42, 2.15 - freqNorm * 1.65) * (0.65 + mistNorm * 0.6)
      parts.droplets.forEach((d) => {
        d.mesh.scale.setScalar(dropletScale)
      })

      // Dramatic mist plume height (blower) & billowing width/density (mistLevel)
      parts.windWaves.forEach((w) => {
        w.speed = 0.55 + blowerNorm * 2.45
        w.amplitude = 0.025 + mistNorm * 0.11
        const wScale = 0.35 + mistNorm * 1.75
        const hScale = 0.35 + blowerNorm * 2.05
        w.mesh.scale.set(wScale, hScale, wScale)
        const mat = w.mesh.material as THREE.MeshBasicMaterial
        if (mat && typeof mat.opacity === "number") {
          mat.opacity = 0.22 + mistNorm * 0.75
        }
      })
      break
    }

    case "pocket-lighter": {
      const flow = inputs["gasFlow"] ?? 65
      const amb = inputs["ambientTemp"] ?? 22
      const wind = inputs["crosswind"] ?? 2
      const flowNorm = (flow - 20) / 80
      const ambNorm = amb / 40
      const heightFactor = (0.28 + flowNorm * 2.25) * (0.76 + ambNorm * 0.48)
      const widthFactor = 0.58 + flowNorm * 1.05
      const windTiltRad = Math.min(1.08, wind * 0.09)

      parts.flameRings.forEach((ring, idx) => {
        if (!ring.visible) return
        ring.scale.y *= heightFactor
        ring.scale.x *= widthFactor
        ring.scale.z *= widthFactor
        const flutter = Math.sin(elapsed * (10 + wind * 3.2) + idx * 1.3) * (0.04 + wind * 0.03)
        // THREE.Sprite uses material.rotation (not object.rotation.z) AND needs downwind X displacement!
        if (ring instanceof THREE.Sprite) {
          ring.material.rotation = -(windTiltRad + flutter)
          const baseX = (ring.userData.baseX as number | undefined) ?? -0.24
          const baseY = (ring.userData.baseY as number | undefined) ?? 0.98
          const hAboveNozzle = Math.max(0.05, (baseY - 0.74) * Math.min(1.8, heightFactor))
          ring.position.x = baseX + Math.sin(windTiltRad + flutter * 0.5) * hAboveNozzle * 1.45
          ring.position.y = 0.74 + Math.cos(windTiltRad * 0.7) * hAboveNozzle
        } else {
          ring.rotation.z = -(windTiltRad + flutter)
        }
      })

      // Crosswind gusts visually blow across the windguard chimney when crosswind > 0
      parts.windWaves.forEach((w) => {
        w.mesh.visible = !isBroken && !isExploded && wind > 0
        if (!w.mesh.visible) return
        w.speed = 0.9 + wind * 0.48
        w.amplitude = 0.015 + wind * 0.010
        const mat = w.mesh.material as THREE.MeshBasicMaterial
        if (mat && typeof mat.opacity === "number") {
          mat.opacity = Math.min(0.9, 0.2 + (wind / 12) * 0.7)
        }
      })
      break
    }

    case "desktop-monitor": {
      const bright = inputs["brightness"] ?? 75
      const hz = inputs["refreshHz"] ?? 144
      const bpc = inputs["colorDepth"] ?? 10
      const od = inputs["overdrive"] ?? 2
      const brightNorm = bright / 100
      const scanPulse = 0.88 + 0.12 * Math.sin(elapsed * (3 + (hz / 60) * 3.5 + od * 1.2))
      const colorBoost = 0.75 + ((bpc - 8) / 4) * 0.55

      if (!isBroken) {
        setGroupEmissive(
          parts.highlightGroups["led-backlight"],
          0xfff6e0,
          brightNorm * 0.75 * scanPulse,
          highlightedPartId === "led-backlight"
        )
        setGroupEmissive(
          parts.highlightGroups["rgb-liquid-crystal"],
          0x38bdf8,
          brightNorm * 0.32 * colorBoost * scanPulse,
          highlightedPartId === "rgb-liquid-crystal"
        )
      }
      break
    }

    case "tesla-ev": {
      const pedal = inputs["accelerator"] ?? 65
      const speedKmh = inputs["speedKmh"] ?? 140
      const gear = inputs["gear"] ?? 4
      const damper = inputs["damperStiff"] ?? 65
      const exhaustGlow = Math.max(0, (pedal - 35) / 65) * (1.2 - gear * 0.06)

      parts.windWaves.forEach((w) => {
        w.speed = 0.5 + (speedKmh / 310) * 2.4
        w.amplitude = 0.025 + (speedKmh / 310) * 0.065
      })

      if (!isBroken) {
        setGroupEmissive(
          parts.highlightGroups["exhaust-system"],
          0xef4444,
          Math.max(0, exhaustGlow * 0.45),
          highlightedPartId === "exhaust-system"
        )
        // 48V active damper glow intensity reflects stiffness
        setGroupEmissive(
          parts.highlightGroups["aux-battery-48v"],
          0x14b8a6,
          0.08 + (damper / 100) * 0.32,
          highlightedPartId === "aux-battery-48v"
        )
      }
      break
    }

    case "turbofan": {
      const throttle = (inputs["throttle"] ?? 85) / 100
      const bpr = inputs["bypass"] ?? 10
      const altKm = inputs["altitudeKm"] ?? 0
      const oatC = inputs["oatC"] ?? 15
      const rhoScale = Math.max(0.35, Math.exp(-altKm / 10))
      const hotNorm = Math.max(0, Math.min(1, throttle * 0.75 + (oatC + 55) / 180))

      parts.flameRings.forEach((ring) => {
        if (!ring.visible) return
        ring.scale.multiplyScalar(0.65 + throttle * 0.55)
      })
      parts.windWaves.forEach((w) => {
        w.speed = (0.7 + throttle * 1.6) * (0.8 + (bpr - 8) * 0.06)
        w.amplitude = (0.03 + throttle * 0.06) * rhoScale
      })
      if (!isBroken) {
        setGroupEmissive(
          parts.highlightGroups["combustor"],
          0xf97316,
          hotNorm * 0.45,
          highlightedPartId === "combustor"
        )
      }
      break
    }

    case "radial-engine": {
      const manifold = inputs["manifold"] ?? 38
      const airspeed = inputs["airspeedKt"] ?? 110
      const boostScale = 0.65 + ((manifold - 15) / 30) * 0.9
      parts.combustionKernels.forEach((k) => {
        if (k.mesh.visible) {
          k.mesh.scale.setScalar(boostScale)
        }
      })
      // Low airspeed warms cylinder heads; high airspeed cools them
      const heatFactor = Math.max(0, Math.min(1, (140 - airspeed) / 100)) * ((manifold - 15) / 30)
      if (!isBroken && heatFactor > 0.15) {
        parts.cylinderHeads.forEach((head) => {
          const mat = head.material as THREE.MeshLambertMaterial
          if (mat.emissiveIntensity < 0.25) {
            mat.emissive.setHex(0xd9480f)
            mat.emissiveIntensity = heatFactor * 0.35
          }
        })
      }
      break
    }

    case "split-air-conditioner": {
      const outT = inputs["outdoorTemp"] ?? 35
      const setT = inputs["targetTemp"] ?? 22
      const fan = (inputs["fanSpeed"] ?? 80) / 100
      const rh = inputs["roomRh"] ?? 60
      const dropScale = 0.55 + ((rh - 30) / 60) * 1.15

      parts.droplets.forEach((d) => {
        d.mesh.scale.setScalar(dropScale)
      })
      parts.windWaves.forEach((w) => {
        w.speed = 0.65 + fan * 1.5
        w.amplitude = 0.03 + fan * 0.055
      })
      if (!isBroken) {
        const hotNorm = Math.max(0, (outT - 22) / 24)
        const coldNorm = Math.max(0, (28 - setT) / 12)
        setGroupEmissive(
          parts.highlightGroups["outdoor-condenser"],
          0xf97316,
          hotNorm * 0.32,
          highlightedPartId === "outdoor-condenser"
        )
        setGroupEmissive(
          parts.highlightGroups["indoor-evaporator"],
          0x38bdf8,
          coldNorm * 0.34,
          highlightedPartId === "indoor-evaporator"
        )
      }
      break
    }

    case "bladeless-fan": {
      const rpm = inputs["rpm"] ?? 6200
      const slit = inputs["slitWidth"] ?? 1.3
      const ambT = inputs["ambientTemp"] ?? 24
      const vNorm = (rpm / 6200) * (1.3 / slit)

      parts.windWaves.forEach((w) => {
        w.speed = 0.6 + vNorm * 1.35
        w.amplitude = 0.03 + Math.min(0.08, vNorm * 0.045)
      })
      const coolTint = ambT > 28 ? 0xf59e0b : 0x38bdf8
      setGroupEmissive(
        parts.highlightGroups["coanda-slit"],
        coolTint,
        0.1 + Math.min(0.35, vNorm * 0.18),
        highlightedPartId === "coanda-slit"
      )
      break
    }

    case "bluetooth-speaker": {
      const vol = (inputs["volume"] ?? 75) / 100
      const freq = inputs["freq"] ?? 120
      const dist = inputs["listenDist"] ?? 1.0
      const bassDb = inputs["bassBoost"] ?? 2
      const bassNorm = (bassDb + 6) / 12
      const freqSpeed = 0.7 + Math.min(2.2, freq / 300)

      parts.soundWaves.forEach((sw) => {
        sw.speed = 0.75 + vol * 1.15 * freqSpeed * 0.6
        sw.maxDist = 0.9 + (dist / 6.0) * 1.45
        sw.maxScale = (0.75 + vol * 0.95) * (0.8 + bassNorm * 0.45)
      })

      // Physically pump the passive bass radiators & drivers with Volume + Bass EQ!
      if (!isBroken && !isExploded) {
        const pump = Math.sin(elapsed * (6 + Math.min(18, freq / 40))) * vol * (0.02 + bassNorm * 0.045)
        const rads = parts.highlightGroups["passive-radiators"]
        if (rads) {
          rads.forEach((r) => {
            r.scale.set(1 + pump * 3.5, 1 + pump * 1.5, 1 + pump * 1.5)
          })
        }
        const drivers = parts.highlightGroups["acoustic-drivers"]
        if (drivers) {
          drivers.forEach((d) => {
            d.scale.set(1, 1, 1 + pump * 2.5)
          })
        }
      }
      break
    }

    case "shazam-audio-fingerprinting": {
      const snr = inputs["snrDb"] ?? 5
      const clip = inputs["clipSec"] ?? 5
      const fanOut = inputs["fanOut"] ?? 6
      const pitch = Math.abs(inputs["pitchShift"] ?? 0)
      const snrNorm = Math.max(0.25, Math.min(1, (snr + 15) / 35))

      parts.soundWaves.forEach((sw) => {
        sw.speed = 0.85 + (clip / 10) * 0.65
        sw.maxScale = 1.45 + (1 - snrNorm) * 0.55
        const mat = sw.mesh.material as THREE.MeshBasicMaterial
        if (mat && typeof mat.opacity === "number") {
          mat.opacity *= 0.45 + snrNorm * 0.55
        }
      })

      if (!isBroken) {
        setGroupEmissive(
          parts.highlightGroups["target-zone-hasher"],
          pitch > 2 ? 0xef4444 : 0xec8b53,
          0.12 + (fanOut / 10) * 0.28,
          highlightedPartId === "target-zone-hasher"
        )
        setGroupEmissive(
          parts.highlightGroups["ram-index-blades"],
          0x0f827d,
          0.08 + (clip / 10) * 0.22,
          highlightedPartId === "ram-index-blades"
        )
      }
      break
    }

    case "llm-transformer-engine": {
      const ctxK = inputs["contextLen"] ?? 16
      const paramsB = inputs["modelParams"] ?? 70
      const kvPressure = Math.min(1, (paramsB * 0.55 + ctxK * 0.35) / 80)
      if (!isBroken) {
        setGroupEmissive(
          parts.highlightGroups["kv-cache-tray"],
          kvPressure > 0.85 ? 0xef4444 : 0xec8b53,
          0.08 + kvPressure * 0.36,
          highlightedPartId === "kv-cache-tray"
        )
        setGroupEmissive(
          parts.highlightGroups["mlp-swiglu"],
          0x7c3aed,
          0.06 + (paramsB / 120) * 0.25,
          highlightedPartId === "mlp-swiglu"
        )
      }
      break
    }

    case "internet-request-response": {
      const loss = inputs["packetLossPct"] ?? 0.4
      const hitPct = inputs["edgeCacheHitPct"] ?? 75
      const missNorm = 1 - hitPct / 100
      if (!isBroken) {
        setGroupEmissive(
          parts.highlightGroups["cwnd-aperture"],
          loss >= 1.8 ? 0xef4444 : 0xec8b53,
          0.08 + Math.min(0.4, (loss / 6) * 0.36),
          highlightedPartId === "cwnd-aperture"
        )
        setGroupEmissive(
          parts.highlightGroups["edge-cdn-blade"],
          0x38bdf8,
          0.06 + (hitPct / 100) * 0.28,
          highlightedPartId === "edge-cdn-blade"
        )
        setGroupEmissive(
          parts.highlightGroups["origin-db-bay"],
          0xf59e0b,
          0.05 + missNorm * 0.32,
          highlightedPartId === "origin-db-bay"
        )
      }
      break
    }
  }
}
