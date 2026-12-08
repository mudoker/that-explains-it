import * as React from "react"
import * as THREE from "three"
import type { CryptoVisualProps } from "../useCryptoClock"
import { safeFract } from "../svg-primitives"
import { Iso3DStage, type Iso3DLabelSpec } from "./Iso3DStage"
import {
  buildIsoBankBuilding3D,
  buildIsoCellTower3D,
  buildIsoHubTile3D,
  buildIsoPerson3D,
  buildIsoServerCluster3D,
} from "./meshes"
import {
  buildIsoArrow3D,
  buildIsoAsicRig3D,
  buildIsoBlockCube3D,
  buildIsoHardwareKey3D,
  buildIsoPacket3D,
  buildIsoVault3D,
} from "./meshes-extra"
import {
  buildIsoShield3D,
  buildIsoStamp3D,
} from "./meshes-icons"

/** Page 3 §2: True 3D X25519 ECDH Key Exchange & Public-Key Padlock */
export function AsymmetricMacro3D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice", text: "Alice (Priv a)", pos: [-4.5, -0.35, -0.2], icon: "person" },
      { id: "ka", text: "Shared Secret a·B ✓", pos: [-2.4, 1.35, -1.6], icon: "key", variant: "safe" },
      { id: "tower", text: "Public Channel (A ↔ B)", pos: [0.0, -0.35, -0.4], icon: "signal" },
      { id: "kb", text: "Shared Secret b·A ✓", pos: [2.4, 1.35, -1.6], icon: "key", variant: "safe" },
      { id: "bob", text: "Bob (Priv b)", pos: [4.5, -0.35, -0.2], icon: "person", variant: "safe" },
      {
        id: "eve",
        text: attackMode ? "MITM Spoof (Caught by Cert!)" : "Eve (Knows A, B — Stuck!)",
        pos: [0.0, -0.35, 2.7],
        icon: "alert",
        variant: attackMode ? "danger" : "default",
      },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-4.5, 0, -0.8)
    scene.add(alice.group)

    const keyA = buildIsoHardwareKey3D(true)
    keyA.position.set(-2.4, 0, -1.6)
    scene.add(keyA)

    const tower = buildIsoCellTower3D(0x52c7bb)
    tower.group.position.set(0.0, 0, -0.8)
    scene.add(tower.group)

    const keyB = buildIsoHardwareKey3D(true)
    keyB.position.set(2.4, 0, -1.6)
    scene.add(keyB)

    const bob = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6, hairColor: 0x2e2925 })
    bob.group.position.set(4.5, 0, -0.8)
    scene.add(bob.group)

    const eve = buildIsoPerson3D({ tunicColor: 0xe86a5d, discColor: 0xf7a69e, hairColor: 0x1e1b18 })
    eve.group.position.set(0.0, 0, 2.1)
    scene.add(eve.group)

    scene.add(buildIsoArrow3D([-3.9, 0.06, -1.05], [-2.85, 0.06, -1.45], 0x2b7a46))
    scene.add(buildIsoArrow3D([3.9, 0.06, -1.05], [2.85, 0.06, -1.45], 0x2b7a46))
    scene.add(buildIsoArrow3D([0.0, 0.06, -0.1], [0.0, 0.06, 1.45], 0xc43b2e))
    scene.add(buildIsoArrow3D([-3.7, 0.06, -0.6], [-0.7, 0.06, -0.6], 0xd96d36))
    scene.add(buildIsoArrow3D([3.7, 0.06, -1.0], [0.7, 0.06, -1.0], 0x245fb0))

    const pktA = buildIsoPacket3D("coin")
    const pktB = buildIsoPacket3D("coin")
    scene.add(pktA, pktB)

    return {
      update(t: number) {
        alice.body.position.y = Math.sin(t * 2.4) * 0.04
        bob.body.position.y = Math.sin(t * 2.4 + 1.2) * 0.04
        eve.body.position.y = Math.sin(t * 3.0 + 2.2) * 0.04
        tower.waves.forEach((w, idx) => {
          const p = safeFract(t * 0.7 + idx * 0.33)
          w.scale.setScalar(0.6 + p * 1.9)
          ;(w.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85
        })
        const p = safeFract(t * 0.36)
        pktA.position.set(THREE.MathUtils.lerp(-3.8, 3.8, p), 0.48 + Math.sin(p * Math.PI) * 0.3, -0.55)
        pktB.position.set(THREE.MathUtils.lerp(3.8, -3.8, p), 0.48 + Math.sin(p * Math.PI) * 0.3, -1.05)
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={345}
      frustumSize={6.4}
      target={[0.0, 0.6, 0.2]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="X25519 DIFFIE-HELLMAN · PUBLIC POINTS A = a·G & B = b·G → SHARED SECRET a·b·G"
      narrative={{
        step: "ECDH EXCHANGE",
        text: "Alice & Bob swap public curve points A and B over an open tower; both compute identical secret a·b·G while Eve cannot solve ECDLP.",
        tone: "safe",
      }}
      buildScene={buildScene}
      ariaLabel="3D isometric Diffie-Hellman asymmetric key exchange between Alice and Bob with Eve eavesdropping"
    />
  )
}

/** Page 3 §7: True 3D X.509 PKI Certificate Authority Trust Chain */
export function AsymmetricPki3D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "root", text: "Root CA (Offline HSM)", pos: [-4.2, -0.35, -0.2], icon: "bank", variant: "safe" },
      { id: "inter", text: "Intermediate CA", pos: [-1.1, 0.9, 0.2], icon: "shield", variant: "accent" },
      { id: "leaf", text: "TLS Server (*.app)", pos: [1.8, -0.35, 0.2], icon: "globe" },
      {
        id: "user",
        text: attackMode ? "✗ Rogue Cert Blocked!" : "Browser Padlock ✓",
        pos: [4.6, -0.35, -0.2],
        icon: attackMode ? "alert" : "person",
        variant: attackMode ? "danger" : "safe",
      },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const rootCa = buildIsoBankBuilding3D()
    rootCa.position.set(-4.2, 0, -0.8)
    scene.add(rootCa)

    const interCa = buildIsoStamp3D(0xec8b53)
    interCa.position.set(-1.1, 0, 0.0)
    scene.add(interCa)

    const server = buildIsoServerCluster3D(false)
    server.group.position.set(1.8, 0, -0.4)
    scene.add(server.group)

    const user = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    user.group.position.set(4.6, 0, -0.8)
    scene.add(user.group)

    scene.add(buildIsoArrow3D([-3.0, 0.06, -0.5], [-1.9, 0.06, -0.15], 0x2b7a46))
    scene.add(buildIsoArrow3D([-0.3, 0.06, -0.15], [0.95, 0.06, -0.35], 0x2b7a46))
    scene.add(buildIsoArrow3D([2.7, 0.06, -0.5], [3.9, 0.06, -0.7], 0x2b7a46))

    const cert = buildIsoPacket3D("envelope")
    scene.add(cert)

    return {
      update(t: number, isAttack: boolean) {
        user.body.position.y = Math.sin(t * 2.5) * 0.04
        server.leds.forEach((led, idx) => {
          const on = Math.sin(t * 5 + idx * 1.1) > -0.2
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(isAttack ? 0xf87171 : on ? 0x42e3a4 : 0x1a4736)
        })
        const p = safeFract(t * 0.35)
        cert.position.set(THREE.MathUtils.lerp(-3.2, 4.0, p), 0.5 + Math.sin(p * Math.PI * 2) * 0.2, -0.45)
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={325}
      frustumSize={6.3}
      target={[0.2, 0.65, -0.4]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="X.509 PUBLIC KEY INFRASTRUCTURE (PKI) · ROOT CA → INTERMEDIATE → LEAF TLS CERT"
      narrative={
        attackMode
          ? {
              step: "ROGUE CERT BLOCKED",
              text: "Browser walks the signature chain and rejects an untrusted certificate not signed by a Root CA in its trust store.",
              tone: "danger",
            }
          : {
              step: "TRUST CHAIN",
              text: "Offline Root CA signs Intermediate CA, which signs the server's Leaf TLS cert—binding domain identity to its public key.",
              tone: "safe",
            }
      }
      buildScene={buildScene}
      ariaLabel="3D isometric X.509 PKI certificate authority trust chain"
    />
  )
}

/** Page 4 §2: True 3D Blockchain Gossip, Mining & Chained Blocks */
export function BlockchainMacro3D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "user", text: "Wallet TX", pos: [-4.8, -0.35, -0.4], icon: "person" },
      { id: "gossip", text: "P2P Gossip Mesh", pos: [-2.4, -0.35, 0.2], icon: "signal" },
      { id: "miner", text: "Block Producer", pos: [0.0, 1.55, -0.6], icon: "bolt", variant: "accent" },
      {
        id: "chain",
        text: attackMode ? "✗ TAMPERED HASH BROKEN!" : "Hash-Linked Chain",
        pos: [2.8, -0.35, 0.4],
        icon: "block",
        variant: attackMode ? "danger" : "safe",
      },
      { id: "spv", text: "SPV Mobile Client", pos: [5.0, -0.35, -0.8], icon: "phone", variant: "safe" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const wallet = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    wallet.group.position.set(-4.8, 0, -1.0)
    scene.add(wallet.group)

    const tower = buildIsoCellTower3D(0x52c7bb)
    tower.group.position.set(-2.4, 0, -0.4)
    scene.add(tower.group)

    const rig = buildIsoAsicRig3D()
    rig.group.position.set(0.0, 0, -0.6)
    scene.add(rig.group)

    const b1 = buildIsoBlockCube3D(0x4cc6b8)
    b1.position.set(1.8, 0, -0.2)
    const b2 = buildIsoBlockCube3D(0xec8b53)
    b2.position.set(3.0, 0, -0.2)
    const b3 = buildIsoBlockCube3D(0x66c282)
    b3.position.set(4.2, 0, -0.2)
    scene.add(b1, b2, b3)

    const spv = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6, hairColor: 0x2e2925 })
    spv.group.position.set(5.2, 0, -1.6)
    scene.add(spv.group)

    scene.add(buildIsoArrow3D([-4.1, 0.06, -0.8], [-3.0, 0.06, -0.55]))
    scene.add(buildIsoArrow3D([-1.75, 0.06, -0.45], [-0.85, 0.06, -0.55]))
    scene.add(buildIsoArrow3D([0.85, 0.06, -0.45], [1.4, 0.06, -0.25], 0xd96d36))
    scene.add(buildIsoArrow3D([2.2, 0.06, -0.2], [2.6, 0.06, -0.2]))
    scene.add(buildIsoArrow3D([3.4, 0.06, -0.2], [3.8, 0.06, -0.2]))

    const tx = buildIsoPacket3D("envelope")
    scene.add(tx)

    return {
      update(t: number, isAttack: boolean) {
        wallet.body.position.y = Math.sin(t * 2.4) * 0.04
        spv.body.position.y = Math.sin(t * 2.4 + 1.4) * 0.04
        rig.fans.forEach((f) => {
          f.rotation.z = t * 8.5
        })
        tower.waves.forEach((w, idx) => {
          const p = safeFract(t * 0.7 + idx * 0.33)
          w.scale.setScalar(0.6 + p * 1.9)
          ;(w.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85
        })
        b2.position.y = isAttack ? 0.25 + Math.sin(t * 10) * 0.08 : 0
        const p = safeFract(t * 0.32)
        tx.position.set(THREE.MathUtils.lerp(-4.3, 4.4, p), 0.5 + Math.sin(p * Math.PI * 3) * 0.18, -0.45)
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={340}
      frustumSize={6.5}
      target={[0.2, 0.65, -0.4]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="BLOCKCHAIN ARCHITECTURE · P2P GOSSIP → BLOCK PRODUCER → IMMUTABLE HASH CHAIN"
      narrative={
        attackMode
          ? {
              step: "HASH BREAK!",
              text: "Mutating Block #1042 changes its SHA-256 header hash, snapping the prevHash link to every subsequent block!",
              tone: "danger",
            }
          : {
              step: "IMMUTABLE CHAIN",
              text: "Transactions gossip across peers, get packed by producers into hash-linked blocks, and are verified by SPV mobile clients.",
            }
      }
      buildScene={buildScene}
      ariaLabel="3D isometric blockchain architecture showing P2P gossip, block production, and hash-linked chain"
    />
  )
}

/** Page 4 §7: True 3D Layer-2 Rollup Sequencer, ZK Prover & L1 Data Availability */
export function BlockchainMev3D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "users", text: "10,000 L2 Users", pos: [-4.4, -0.35, 0.2], icon: "person" },
      { id: "seq", text: "L2 Sequencer Batch", pos: [-1.4, 0.9, 0.2], icon: "bolt", variant: "accent" },
      { id: "prover", text: "ZK Validity Prover", pos: [1.6, -0.35, -0.8], icon: "globe" },
      { id: "l1", text: "L1 Finality + DA Blobs", pos: [4.4, -0.35, 0.4], icon: "block", variant: "safe" },
    ],
    []
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const user = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    user.group.position.set(-4.4, 0, -0.4)
    scene.add(user.group)

    const seq = buildIsoHubTile3D({ color: 0xfdf0e6, accentColor: 0xec8b53, emblem: "bolt" })
    seq.position.set(-1.4, 0, 0.0)
    scene.add(seq)

    const prover = buildIsoServerCluster3D(false)
    prover.group.position.set(1.6, 0, -0.8)
    scene.add(prover.group)

    const l1a = buildIsoBlockCube3D(0x4cc6b8)
    l1a.position.set(3.8, 0, 0.0)
    const l1b = buildIsoBlockCube3D(0x66c282)
    l1b.position.set(5.0, 0, 0.0)
    scene.add(l1a, l1b)

    scene.add(buildIsoArrow3D([-3.6, 0.06, -0.25], [-2.2, 0.06, -0.05], 0xd96d36))
    scene.add(buildIsoArrow3D([-0.6, 0.06, -0.2], [0.75, 0.06, -0.6], 0xd96d36))
    scene.add(buildIsoArrow3D([2.5, 0.06, -0.5], [3.4, 0.06, -0.15], 0x2b7a46))

    const batch = buildIsoPacket3D("bolt")
    scene.add(batch)

    return {
      update(t: number) {
        user.body.position.y = Math.sin(t * 2.5) * 0.04
        prover.leds.forEach((led, idx) => {
          const on = Math.sin(t * 6 + idx * 1.1) > -0.2
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(on ? 0x42e3a4 : 0x1a4736)
        })
        const p = safeFract(t * 0.4)
        batch.position.set(THREE.MathUtils.lerp(-3.8, 3.8, p), 0.52 + Math.sin(p * Math.PI * 2) * 0.22, -0.2)
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={320}
      frustumSize={6.3}
      target={[0.2, 0.6, -0.2]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="LAYER-2 ROLLUPS & EIP-4844 BLOBS · 100× THROUGHPUT WITH LAYER-1 SECURITY"
      narrative={{
        step: "ROLLUP PIPELINE",
        text: "L2 Sequencer batches thousands of user TXs, generates a compact ZK validity proof, and posts compressed EIP-4844 blobs to Layer 1.",
        tone: "safe",
      }}
      buildScene={buildScene}
      ariaLabel="3D isometric Layer-2 rollup sequencer, ZK prover, and Layer-1 data availability settlement"
    />
  )
}

/** Page 6 §2: True 3D Harvest-Now-Decrypt-Later vs Hybrid X25519 + ML-KEM-768 Shield */
export function PostQuantumMacro3D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice", text: "Client (Hybrid PQC)", pos: [-4.6, -0.35, -0.4], icon: "person" },
      { id: "kem", text: "X25519 + ML-KEM-768", pos: [-1.4, 0.95, 0.0], icon: "shield", variant: "safe" },
      { id: "cloud", text: "PQC Cloud Server", pos: [2.2, -0.35, -0.4], icon: "globe", variant: "safe" },
      {
        id: "hndl",
        text: attackMode ? "AI HNDL + Shor QPU (BLOCKED!)" : "HNDL Archive + Shor QPU",
        pos: [0.4, -0.35, 2.7],
        icon: "alert",
        variant: "danger",
      },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-4.6, 0, -1.0)
    scene.add(alice.group)

    const kem = buildIsoShield3D({ color: 0x66c282 })
    kem.position.set(-1.4, 0, -0.4)
    scene.add(kem)

    const cloud = buildIsoServerCluster3D(false)
    cloud.group.position.set(2.2, 0, -0.8)
    scene.add(cloud.group)

    // Adversary HNDL Archive Vault + Shor QPU below
    const archive = buildIsoVault3D(false)
    archive.group.position.set(-0.6, 0, 2.0)
    scene.add(archive.group)

    const qpu = buildIsoAsicRig3D()
    qpu.group.position.set(1.6, 0, 2.0)
    scene.add(qpu.group)

    scene.add(buildIsoArrow3D([-3.8, 0.06, -0.85], [-2.2, 0.06, -0.55], 0x2b7a46))
    scene.add(buildIsoArrow3D([-0.6, 0.06, -0.5], [1.3, 0.06, -0.75], 0x2b7a46))
    scene.add(buildIsoArrow3D([-1.1, 0.06, 0.3], [-0.6, 0.06, 1.3], 0xc43b2e))
    scene.add(buildIsoArrow3D([0.1, 0.06, 2.0], [0.85, 0.06, 2.0], 0xc43b2e))

    const pkt = buildIsoPacket3D("envelope")
    scene.add(pkt)

    return {
      update(t: number) {
        alice.body.position.y = Math.sin(t * 2.5) * 0.04
        qpu.fans.forEach((f) => {
          f.rotation.z = t * 7.5
        })
        cloud.leds.forEach((led, idx) => {
          const on = Math.sin(t * 5 + idx * 1.1) > -0.2
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(on ? 0x42e3a4 : 0x1a4736)
        })
        const p = safeFract(t * 0.35)
        pkt.position.set(THREE.MathUtils.lerp(-4.0, 1.8, p), 0.5 + Math.sin(p * Math.PI * 2) * 0.2, -0.7)
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={345}
      frustumSize={6.5}
      target={[-0.4, 0.65, 0.3]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="HYBRID X25519 + ML-KEM-768 (FIPS 203) · DEFEATS HARVEST-NOW-DECRYPT-LATER"
      narrative={{
        step: "QUANTUM SHIELD",
        text: "Even if adversaries archive encrypted traffic today for a future Shor QPU, noisy ML-KEM-768 lattices defeat quantum period-finding.",
        tone: "safe",
      }}
      buildScene={buildScene}
      ariaLabel="3D isometric post-quantum hybrid ML-KEM shield defending against Harvest Now Decrypt Later and Shor QPU"
    />
  )
}

/** Page 6 §7: True 3D Crypto-Agility & Enterprise PQC Migration Architecture */
export function PostQuantumMigration3D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "edge", text: "Edge TLS 1.3 Gateway", pos: [-4.0, -0.35, 0.2], icon: "signal", variant: "accent" },
      { id: "agility", text: "Crypto-Agility Router", pos: [-0.6, 0.9, 0.0], icon: "network", variant: "accent" },
      { id: "ml-dsa", text: "ML-DSA-65 Code Signer", pos: [2.6, 1.35, -1.2], icon: "key", variant: "safe" },
      { id: "hsm", text: "PQC Root HSM Vault", pos: [3.6, -0.35, 1.2], icon: "shield", variant: "safe" },
    ],
    []
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const edge = buildIsoCellTower3D(0xec8b53)
    edge.group.position.set(-4.0, 0, -0.4)
    scene.add(edge.group)

    const router = buildIsoHubTile3D({ color: 0xfdf0e6, accentColor: 0xec8b53, emblem: "network" })
    router.position.set(-0.6, 0, 0.0)
    scene.add(router)

    const signer = buildIsoHardwareKey3D(true)
    signer.position.set(2.6, 0, -1.2)
    scene.add(signer)

    const hsm = buildIsoVault3D(true)
    hsm.group.position.set(3.6, 0, 0.8)
    scene.add(hsm.group)

    scene.add(buildIsoArrow3D([-3.3, 0.06, -0.3], [-1.4, 0.06, -0.05], 0xd96d36))
    scene.add(buildIsoArrow3D([0.2, 0.06, -0.3], [2.1, 0.06, -1.0], 0x2b7a46))
    scene.add(buildIsoArrow3D([0.2, 0.06, 0.2], [2.8, 0.06, 0.7], 0x2b7a46))

    const pkt = buildIsoPacket3D("bolt")
    scene.add(pkt)

    return {
      update(t: number) {
        hsm.dial.rotation.z = t * 1.4
        edge.waves.forEach((w, idx) => {
          const p = safeFract(t * 0.7 + idx * 0.33)
          w.scale.setScalar(0.6 + p * 1.9)
          ;(w.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85
        })
        const p = safeFract(t * 0.42)
        pkt.position.set(THREE.MathUtils.lerp(-3.5, 2.8, p), 0.5 + Math.sin(p * Math.PI * 2) * 0.2, THREE.MathUtils.lerp(-0.3, 0.5, p))
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={320}
      frustumSize={6.2}
      target={[0.0, 0.65, -0.1]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="CRYPTO-AGILITY ARCHITECTURE · ZERO-DOWNTIME SWAP TO ML-KEM & ML-DSA"
      narrative={{
        step: "PQC ROLLOUT",
        text: "Edge TLS 1.3 gateway negotiates hybrid ML-KEM keys while the agility router delegates code signing to ML-DSA-65 and PQC Root HSMs.",
        tone: "safe",
      }}
      buildScene={buildScene}
      ariaLabel="3D isometric enterprise crypto-agility migration architecture with ML-DSA signer and PQC Root HSM"
    />
  )
}
