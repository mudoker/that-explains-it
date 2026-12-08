import * as React from "react"
import * as THREE from "three"
import type { CryptoVisualProps } from "../useCryptoClock"
import { safeFract } from "../svg-primitives"
import { Iso3DStage, type Iso3DLabelSpec } from "./Iso3DStage"
import {
  buildIsoCellTower3D,
  buildIsoHubTile3D,
  buildIsoPerson3D,
  buildIsoServerCluster3D,
} from "./meshes"
import {
  buildIsoArrow3D,
  buildIsoBlockCube3D,
  buildIsoHardwareKey3D,
  buildIsoPacket3D,
  buildIsoVault3D,
} from "./meshes-extra"
import {
  buildIsoMerkleTree3D,
  buildIsoPadlock3D,
  buildIsoShield3D,
  buildIsoStamp3D,
} from "./meshes-icons"

/** Page 1 §1: 4 Cryptographic Pillars — 4 Distinct 3D Mechanisms (Vault, Shield Hub, HW Key, Ledger Block) */
export function FoundationsPillars3D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice", text: "Alice (Msg M)", pos: [-5.4, -0.35, 0.4], icon: "person" },
      { id: "g1", text: "1. AES-GCM Vault", pos: [-3.0, 1.55, -0.9], icon: "shield", variant: "accent" },
      { id: "g2", text: "2. GHASH Tag", pos: [-0.8, 0.95, 0.8], icon: "bolt", variant: "accent" },
      { id: "g3", text: "3. ECDSA Key", pos: [1.4, 1.35, -0.9], icon: "key", variant: "accent" },
      { id: "g4", text: "4. Audit Block", pos: [3.4, 1.1, 0.8], icon: "block", variant: "safe" },
      { id: "bob", text: "Bob (Verified ✓)", pos: [5.5, -0.35, 0.4], icon: "person", variant: "safe" },
      { id: "mallory", text: "Mallory Tamper ✗", pos: [-0.8, -0.35, 3.2], icon: "alert", variant: "danger" },
    ],
    []
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-5.4, 0, -0.2)
    scene.add(alice.group)

    // 4 distinct, self-explanatory 3D objects spaced cleanly along a zig-zag (zero label overlap!)
    const g1Vault = buildIsoPadlock3D({ bodyColor: 0xf4b852, unlocked: false })
    g1Vault.position.set(-3.0, 0, -0.9)
    scene.add(g1Vault)

    const g2Hub = buildIsoShield3D({ color: 0xec8b53 })
    g2Hub.position.set(-0.8, 0, 0.7)
    scene.add(g2Hub)

    const g3Key = buildIsoHardwareKey3D(true)
    g3Key.position.set(1.4, 0, -0.9)
    scene.add(g3Key)

    const g4Block = buildIsoBlockCube3D(0x66c282)
    g4Block.position.set(3.4, 0, 0.7)
    scene.add(g4Block)

    const bob = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6, hairColor: 0x2e2925 })
    bob.group.position.set(5.5, 0, -0.2)
    scene.add(bob.group)

    // Mallory attacker at bottom trying to tamper with Gate 2 (GHASH)
    const mallory = buildIsoPerson3D({ tunicColor: 0xe86a5d, discColor: 0xf7a69e, hairColor: 0x1e1b18 })
    mallory.group.position.set(-0.8, 0, 2.7)
    scene.add(mallory.group)

    // Connecting floor arrows
    scene.add(buildIsoArrow3D([-4.6, 0.06, -0.4], [-3.7, 0.06, -0.75], 0x2b7a46))
    scene.add(buildIsoArrow3D([-2.2, 0.06, -0.45], [-1.45, 0.06, 0.2], 0x2b7a46))
    scene.add(buildIsoArrow3D([-0.15, 0.06, 0.25], [0.85, 0.06, -0.55], 0x2b7a46))
    scene.add(buildIsoArrow3D([1.95, 0.06, -0.45], [2.85, 0.06, 0.3], 0x2b7a46))
    scene.add(buildIsoArrow3D([4.0, 0.06, 0.4], [4.8, 0.06, 0.05], 0x2b7a46))
    scene.add(buildIsoArrow3D([-0.8, 0.06, 2.05], [-0.8, 0.06, 1.48], 0xc43b2e))

    const msg = buildIsoPacket3D("envelope")
    const atk = buildIsoPacket3D("conflict")
    scene.add(msg, atk)

    const pts = [
      new THREE.Vector3(-4.8, 0.55, -0.3),
      new THREE.Vector3(-3.0, 0.95, -0.9),
      new THREE.Vector3(-0.8, 0.75, 0.7),
      new THREE.Vector3(1.4, 0.95, -0.9),
      new THREE.Vector3(3.4, 0.85, 0.7),
      new THREE.Vector3(4.9, 0.55, -0.1),
    ]

    return {
      update(t: number) {
        alice.body.position.y = Math.sin(t * 2.5) * 0.04
        bob.body.position.y = Math.sin(t * 2.5 + 1.3) * 0.04
        mallory.body.position.y = Math.sin(t * 3.0 + 2.0) * 0.04
        const prog = safeFract(t * 0.22) * (pts.length - 1)
        const seg = Math.min(pts.length - 2, Math.floor(prog))
        const frac = prog - seg
        msg.position.lerpVectors(pts[seg], pts[seg + 1], frac)
        msg.position.y += Math.sin(frac * Math.PI) * 0.22
        const ap = safeFract(t * 0.55)
        atk.position.set(-0.8, 0.5 + Math.sin(ap * Math.PI) * 0.2, THREE.MathUtils.lerp(2.2, 1.35, ap))
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={345}
      frustumSize={6.9}
      target={[0.0, 0.65, 0.4]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="FOUR CRYPTOGRAPHIC PILLARS · CONFIDENTIALITY · INTEGRITY · AUTHENTICITY · NON-REPUDIATION"
      narrative={{
        step: "4 DEFENSE GATES",
        text: "Sealed letter travels through AES-GCM Vault (encrypts), GHASH Hub (blocks Mallory's red tamper packet), ECDSA Key (signs), and Audit Block before reaching Bob.",
        tone: "safe",
      }}
      buildScene={buildScene}
      ariaLabel="3D isometric diorama of four distinct cryptographic defense mechanisms sealing a message"
    />
  )
}

/** Page 1 §4: True 3D Digital Signature Signing & Public Verification */
export function FoundationsSignature3D({ time, attackMode }: CryptoVisualProps) {
  const phase = Math.floor(safeFract(time * 0.3) * 3)
  const narratives = [
    {
      step: "1/3 · PRIVATE KEY SIGNS",
      text: "Alice's secret Private Key injects into the ECDSA Signer to stamp a cryptographic signature onto H(M)—Private Key never leaves Alice!",
      tone: "accent" as const,
    },
    {
      step: "2/3 · SIGNED TRANSIT",
      text: "The signed envelope [M | Sig] travels openly across the network; anyone can inspect it, but nobody can alter M without breaking Sig.",
    },
    {
      step: "3/3 · PUBLIC KEY VERIFIES",
      text: "Bob feeds Alice's open Public Key into the Verify Shield, confirming the signature mathematically matches Alice & H(M)!",
      tone: "safe" as const,
    },
  ]

  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice", text: "Alice Signs H(M)", pos: [-4.4, -0.35, 0.2], icon: "person" },
      { id: "priv", text: "Private Key (Secret)", pos: [-2.2, 1.35, -1.5], icon: "key", variant: "accent" },
      { id: "hub", text: "ECDSA Signer", pos: [-1.4, 0.9, 0.2], icon: "bolt", variant: "accent" },
      { id: "pub", text: "Public Key (Open)", pos: [2.0, 1.35, -1.5], icon: "key", variant: "safe" },
      {
        id: "bob",
        text: attackMode ? "✗ INVALID SIG!" : "Bob Verifies ✓",
        pos: [4.4, -0.35, 0.2],
        icon: attackMode ? "alert" : "shield",
        variant: attackMode ? "danger" : "safe",
      },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-4.4, 0, -0.2)
    scene.add(alice.group)

    const privKey = buildIsoHardwareKey3D(true)
    privKey.position.set(-2.2, 0, -1.5)
    scene.add(privKey)

    const signer = buildIsoStamp3D(0xec8b53)
    signer.position.set(-1.4, 0, 0.0)
    scene.add(signer)

    const pubKey = buildIsoHardwareKey3D(true)
    pubKey.position.set(2.0, 0, -1.5)
    scene.add(pubKey)

    const verify = buildIsoShield3D({ color: 0x66c282 })
    verify.position.set(1.6, 0, 0.0)
    scene.add(verify)

    const bob = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6, hairColor: 0x2e2925 })
    bob.group.position.set(4.4, 0, -0.2)
    scene.add(bob.group)

    scene.add(buildIsoArrow3D([-2.05, 0.06, -1.1], [-1.6, 0.06, -0.45], 0xd96d36))
    scene.add(buildIsoArrow3D([1.9, 0.06, -1.1], [1.7, 0.06, -0.45], 0x2b7a46))
    scene.add(buildIsoArrow3D([-3.6, 0.06, -0.15], [-2.2, 0.06, -0.05], 0xd96d36))
    scene.add(buildIsoArrow3D([-0.6, 0.06, 0], [0.8, 0.06, 0], 0x1e1b18))
    scene.add(buildIsoArrow3D([2.4, 0.06, -0.05], [3.6, 0.06, -0.15], 0x2b7a46))

    const sig = buildIsoPacket3D("envelope")
    const privPulse = buildIsoPacket3D("coin") // Secret Private Key pulse into Signer
    const pubPulse = buildIsoPacket3D("bolt") // Open Public Key pulse into Verify Shield
    scene.add(sig, privPulse, pubPulse)

    return {
      update(t: number) {
        alice.body.position.y = Math.sin(t * 2.5) * 0.04
        bob.body.position.y = Math.sin(t * 2.5 + 1.4) * 0.04
        const p = safeFract(t * 0.3)
        sig.position.set(THREE.MathUtils.lerp(-3.8, 3.8, p), 0.5 + Math.sin(p * Math.PI * 2) * 0.22, 0)

        // Phase 1: Private Key injects signing pulse into ECDSA Signer & stamp bobs
        if (p < 0.45) {
          const u = p / 0.45
          privPulse.visible = true
          pubPulse.visible = false
          privPulse.position.set(
            THREE.MathUtils.lerp(-2.15, -1.5, u),
            0.6 + Math.sin(u * Math.PI) * 0.25,
            THREE.MathUtils.lerp(-1.35, -0.15, u)
          )
          privPulse.rotation.y = t * 5
          signer.position.y = Math.sin(u * Math.PI) * 0.14
          verify.position.y = 0
        } else {
          // Phase 2/3: Public Key injects verification pulse into Verify Shield
          const u = Math.min(1, (p - 0.45) / 0.45)
          privPulse.visible = false
          pubPulse.visible = true
          pubPulse.position.set(
            THREE.MathUtils.lerp(1.98, 1.65, u),
            0.6 + Math.sin(u * Math.PI) * 0.25,
            THREE.MathUtils.lerp(-1.35, -0.15, u)
          )
          pubPulse.rotation.y = t * 5
          signer.position.y = 0
          verify.position.y = Math.sin(u * Math.PI) * 0.14
        }
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={325}
      frustumSize={6.2}
      target={[0.0, 0.65, -0.3]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="DIGITAL SIGNATURES · SIGN WITH PRIVATE KEY · ANYONE VERIFIES WITH PUBLIC KEY"
      narrative={
        attackMode
          ? {
              step: "FORGERY REJECTED",
              text: "Altering even 1 character of M changes H(M), causing Bob's public-key signature verification to fail instantly!",
              tone: "danger",
            }
          : narratives[phase]
      }
      buildScene={buildScene}
      ariaLabel="3D isometric digital signature creation and public verification diorama"
    />
  )
}

/** Page 3 §6: True 3D TLS 1.3 1-RTT Handshake */
export function AsymmetricTls133D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "client", text: "Browser (ClientHello)", pos: [-4.4, -0.35, 0.2], icon: "person" },
      { id: "edge", text: "1-RTT X25519 + HKDF", pos: [0.0, -0.35, 0.2], icon: "signal", variant: "accent" },
      { id: "srv", text: "HTTPS Server (Cert ✓)", pos: [4.4, -0.35, 0.2], icon: "globe", variant: "safe" },
    ],
    []
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const client = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    client.group.position.set(-4.4, 0, -0.2)
    scene.add(client.group)

    const tower = buildIsoCellTower3D(0xec8b53)
    tower.group.position.set(0, 0, -0.4)
    scene.add(tower.group)

    const srv = buildIsoServerCluster3D(false)
    srv.group.position.set(4.4, 0, -0.2)
    scene.add(srv.group)

    scene.add(buildIsoArrow3D([-3.6, 0.06, -0.4], [3.4, 0.06, -0.4], 0xd96d36))
    scene.add(buildIsoArrow3D([3.4, 0.06, 0.2], [-3.6, 0.06, 0.2], 0x2b7a46))

    const req = buildIsoPacket3D("envelope")
    const res = buildIsoPacket3D("coin")
    scene.add(req, res)

    return {
      update(t: number) {
        client.body.position.y = Math.sin(t * 2.5) * 0.04
        tower.waves.forEach((w, idx) => {
          const p = safeFract(t * 0.75 + idx * 0.33)
          w.scale.setScalar(0.6 + p * 1.9)
          ;(w.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85
        })
        srv.leds.forEach((led, idx) => {
          const on = Math.sin(t * 5.2 + idx * 1.1) > -0.2
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(on ? 0x42e3a4 : 0x1a4736)
        })
        const p = safeFract(t * 0.4)
        req.position.set(THREE.MathUtils.lerp(-3.7, 3.4, p), 0.5 + Math.sin(p * Math.PI) * 0.25, -0.4)
        res.position.set(THREE.MathUtils.lerp(3.4, -3.7, p), 0.5 + Math.sin(p * Math.PI) * 0.25, 0.2)
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={315}
      frustumSize={6.2}
      target={[0.0, 0.65, -0.2]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="TLS 1.3 1-RTT HANDSHAKE · X25519 EPHEMERAL KEY + FORWARD SECRECY"
      narrative={{
        step: "1-RTT HANDSHAKE",
        text: "Browser sends ClientHello + X25519 key share; server replies with ServerHello + Cert + Finished, establishing forward-secret AES-GCM in 1 round trip.",
        tone: "safe",
      }}
      buildScene={buildScene}
      ariaLabel="3D isometric TLS 1.3 1-RTT handshake between browser and HTTPS server"
    />
  )
}

/** Page 4 §4: True 3D SPV Mobile Light Client Merkle Proof */
export function BlockchainSpv3D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "full", text: "Full Node (600 GB)", pos: [-4.0, -0.35, 0.4], icon: "globe" },
      { id: "proof", text: "Merkle Branch (64B)", pos: [0.0, 0.9, 0.2], icon: "network", variant: "accent" },
      {
        id: "phone",
        text: attackMode ? "✗ FORGED ROOT CAUGHT!" : "Mobile SPV (80B Header ✓)",
        pos: [4.1, -0.35, 0.4],
        icon: attackMode ? "alert" : "phone",
        variant: attackMode ? "danger" : "safe",
      },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const full = buildIsoServerCluster3D(false)
    full.group.position.set(-4.0, 0, -0.2)
    scene.add(full.group)

    const proofHub = buildIsoMerkleTree3D()
    proofHub.position.set(0, 0, 0.0)
    scene.add(proofHub)

    const phone = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6, hairColor: 0x2e2925 })
    phone.group.position.set(4.1, 0, -0.2)
    scene.add(phone.group)

    scene.add(buildIsoArrow3D([-3.0, 0.06, -0.15], [-0.85, 0.06, 0], 0xd96d36))
    scene.add(buildIsoArrow3D([0.85, 0.06, 0], [3.3, 0.06, -0.15], 0x2b7a46))

    const branch = buildIsoPacket3D("envelope")
    scene.add(branch)

    return {
      update(t: number, isAttack: boolean) {
        phone.body.position.y = Math.sin(t * 2.5) * 0.04
        full.leds.forEach((led, idx) => {
          const on = Math.sin(t * 5 + idx * 1.1) > -0.2
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(isAttack ? 0xf87171 : on ? 0x42e3a4 : 0x1a4736)
        })
        const p = safeFract(t * 0.4)
        branch.position.set(THREE.MathUtils.lerp(-3.2, 3.4, p), 0.5 + Math.sin(p * Math.PI * 2) * 0.2, -0.1)
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={315}
      frustumSize={6.0}
      target={[0.0, 0.65, -0.1]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="SPV LIGHT CLIENT · O(log₂ N) MERKLE PROOF SAVES 99.98% BANDWIDTH"
      narrative={
        attackMode
          ? {
              step: "FAKE PROOF CAUGHT",
              text: "Malicious Full Node sends a forged sibling hash—the recomputed Merkle Root disagrees with the phone's 80-byte trusted Block Header!",
              tone: "danger",
            }
          : {
              step: "64-BYTE PROOF",
              text: "Instead of downloading a 600 GB chain, Bob's phone checks 2 sibling hashes against its 80-byte Block Header to prove TX inclusion.",
              tone: "safe",
            }
      }
      buildScene={buildScene}
      ariaLabel="3D isometric SPV light client verifying transaction inclusion with a 64-byte Merkle proof"
    />
  )
}

/** Page 4 §6: True 3D Optimistic vs ZK Rollup Dual-Lane Settlement */
export function BlockchainL23D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "opt", text: "Optimistic (7d Fraud Proof)", pos: [-2.8, 0.9, -1.4], icon: "bolt", variant: "accent" },
      { id: "zk", text: "ZK Rollup (Instant SNARK ✓)", pos: [-2.8, 0.9, 1.4], icon: "shield", variant: "safe" },
      { id: "l1", text: "Layer-1 Settlement Vault", pos: [3.2, -0.35, 0.4], icon: "block", variant: "safe" },
    ],
    []
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const opt = buildIsoHubTile3D({ color: 0xfdf0e6, accentColor: 0xec8b53, emblem: "bolt" })
    opt.position.set(-2.8, 0, -1.4)
    scene.add(opt)

    const zk = buildIsoHubTile3D({ color: 0xebf7e8, accentColor: 0x2b7a46, emblem: "coin" })
    zk.position.set(-2.8, 0, 1.4)
    scene.add(zk)

    const vault = buildIsoVault3D(true)
    vault.group.position.set(3.2, 0, 0)
    scene.add(vault.group)

    const b1 = buildIsoBlockCube3D(0x4cc6b8)
    b1.position.set(0.6, 0, -0.8)
    const b2 = buildIsoBlockCube3D(0x66c282)
    b2.position.set(0.6, 0, 0.8)
    scene.add(b1, b2)

    scene.add(buildIsoArrow3D([-1.9, 0.06, -1.2], [0.1, 0.06, -0.85], 0xd96d36))
    scene.add(buildIsoArrow3D([-1.9, 0.06, 1.2], [0.1, 0.06, 0.85], 0x2b7a46))
    scene.add(buildIsoArrow3D([1.1, 0.06, -0.6], [2.4, 0.06, -0.2], 0xd96d36))
    scene.add(buildIsoArrow3D([1.1, 0.06, 0.6], [2.4, 0.06, 0.2], 0x2b7a46))

    const pOpt = buildIsoPacket3D("envelope")
    const pZk = buildIsoPacket3D("bolt")
    scene.add(pOpt, pZk)

    return {
      update(t: number) {
        vault.dial.rotation.z = t * 1.4
        const p1 = safeFract(t * 0.25)
        const p2 = safeFract(t * 0.55)
        pOpt.position.set(THREE.MathUtils.lerp(-2.2, 2.4, p1), 0.5 + Math.sin(p1 * Math.PI) * 0.2, THREE.MathUtils.lerp(-1.3, -0.2, p1))
        pZk.position.set(THREE.MathUtils.lerp(-2.2, 2.4, p2), 0.5 + Math.sin(p2 * Math.PI) * 0.25, THREE.MathUtils.lerp(1.3, 0.2, p2))
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={320}
      frustumSize={6.2}
      target={[0.2, 0.65, 0.0]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="LAYER-2 ROLLUPS COMPARED · OPTIMISTIC FRAUD PROOFS vs INSTANT ZK VALIDITY PROOFS"
      narrative={{
        step: "L2 FINALITY",
        text: "Optimistic Rollups assume validity with a 7-day fraud-proof window; ZK Rollups attach a cryptographic SNARK proof for instant Layer-1 settlement.",
        tone: "safe",
      }}
      buildScene={buildScene}
      ariaLabel="3D isometric comparison of Optimistic Rollups and ZK Rollups settling onto Layer 1"
    />
  )
}
