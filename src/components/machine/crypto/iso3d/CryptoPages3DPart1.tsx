import * as React from "react"
import * as THREE from "three"
import type { CryptoVisualProps } from "../useCryptoClock"
import { safeFract } from "../svg-primitives"
import { Iso3DStage, type Iso3DLabelSpec } from "./Iso3DStage"
import {
  buildIsoCellTower3D,
  buildIsoPerson3D,
  buildIsoServerCluster3D,
} from "./meshes"
import {
  buildIsoArrow3D,
  buildIsoHardwareKey3D,
  buildIsoPacket3D,
  buildIsoVault3D,
} from "./meshes-extra"
import {
  buildIsoMerkleTree3D,
  buildIsoPadlock3D,
  buildIsoShield3D,
} from "./meshes-icons"

/** Page 1 §2: True 3D Multi-Entity Cryptographic Pipeline (Alice -> Sign/Encrypt -> Network -> Bob + Eve/Mallory) */
export function FoundationsMacro3D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice", text: "Alice (Sender)", pos: [-4.8, -0.35, -0.4], icon: "person" },
      { id: "seal", text: "SHA-256 + AES-GCM", pos: [-2.2, 0.9, 0.2], icon: "shield", variant: "accent" },
      { id: "tower", text: "Public Internet", pos: [0.2, -0.35, -0.6], icon: "signal" },
      {
        id: "verify",
        text: attackMode ? "✗ TAMPER DETECTED!" : "Verify Tag + Sig ✓",
        pos: [2.4, 0.9, 0.6],
        icon: attackMode ? "alert" : "key",
        variant: attackMode ? "danger" : "safe",
      },
      { id: "bob", text: "Bob (Receiver)", pos: [4.8, -0.35, 0.2], icon: "person", variant: "safe" },
      {
        id: "mallory",
        text: attackMode ? "Mallory Flips Bit!" : "Eve (Sees Noise)",
        pos: [0.3, -0.35, 2.8],
        icon: "alert",
        variant: attackMode ? "danger" : "default",
      },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-4.8, 0, -1.0)
    scene.add(alice.group)

    const seal = buildIsoPadlock3D({ bodyColor: 0xec8b53, unlocked: false })
    seal.position.set(-2.2, 0, 0.0)
    scene.add(seal)

    const tower = buildIsoCellTower3D(0x52c7bb)
    tower.group.position.set(0.2, 0, -1.2)
    scene.add(tower.group)

    const verify = buildIsoShield3D({ color: 0x66c282 })
    verify.position.set(2.4, 0, 0.4)
    scene.add(verify)

    const bob = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6, hairColor: 0x2e2925 })
    bob.group.position.set(4.8, 0, -0.4)
    scene.add(bob.group)

    const mallory = buildIsoPerson3D({ tunicColor: 0xe86a5d, discColor: 0xf7a69e, hairColor: 0x1e1b18 })
    mallory.group.position.set(0.3, 0, 2.2)
    scene.add(mallory.group)

    scene.add(buildIsoArrow3D([-4.1, 0.06, -0.7], [-2.95, 0.06, -0.25]))
    scene.add(buildIsoArrow3D([-1.45, 0.06, -0.35], [-0.4, 0.06, -0.9]))
    scene.add(buildIsoArrow3D([0.85, 0.06, -0.7], [1.7, 0.06, -0.05]))
    scene.add(buildIsoArrow3D([3.15, 0.06, 0.12], [4.1, 0.06, -0.2], 0x2b7a46))
    const atkArrow = buildIsoArrow3D([0.3, 0.06, 1.5], [0.25, 0.06, -0.45], 0xc43b2e)
    scene.add(atkArrow)

    const pkt = buildIsoPacket3D("envelope")
    const atkPkt = buildIsoPacket3D("conflict")
    scene.add(pkt, atkPkt)

    const hops: [THREE.Vector3, THREE.Vector3][] = [
      [new THREE.Vector3(-4.3, 0.4, -0.8), new THREE.Vector3(-2.2, 0.4, 0)],
      [new THREE.Vector3(-2.2, 0.4, 0), new THREE.Vector3(0.2, 0.4, -1.2)],
      [new THREE.Vector3(0.2, 0.4, -1.2), new THREE.Vector3(2.4, 0.4, 0.4)],
      [new THREE.Vector3(2.4, 0.4, 0.4), new THREE.Vector3(4.5, 0.4, -0.3)],
    ]

    return {
      update(t: number, isAttack: boolean) {
        alice.body.position.y = Math.sin(t * 2.4) * 0.04
        bob.body.position.y = Math.sin(t * 2.4 + 1.2) * 0.04
        mallory.body.position.y = Math.sin(t * 3.0 + 2.0) * 0.04
        tower.waves.forEach((w, idx) => {
          const p = safeFract(t * 0.7 + idx * 0.33)
          w.scale.setScalar(0.6 + p * 1.9)
          ;(w.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85
        })
        const prog = safeFract(t * 0.24) * hops.length
        const seg = Math.min(hops.length - 1, Math.floor(prog))
        const frac = prog - seg
        pkt.position.lerpVectors(hops[seg][0], hops[seg][1], frac)
        pkt.position.y += Math.sin(frac * Math.PI) * 0.25
        atkArrow.visible = isAttack
        atkPkt.visible = isAttack
        if (isAttack) {
          const ap = safeFract(t * 0.55)
          atkPkt.position.set(0.3, 0.45 + Math.sin(ap * Math.PI) * 0.2, THREE.MathUtils.lerp(1.6, -0.3, ap))
        }
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={355}
      frustumSize={6.5}
      target={[0.0, 0.6, 0.2]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="END-TO-END CRYPTOGRAPHIC PIPELINE · CONFIDENTIALITY + INTEGRITY + AUTHENTICITY"
      narrative={
        attackMode
          ? {
              step: "TAMPER CAUGHT",
              text: "Mallory flips a single bit on the public wire—Bob's GHASH & ECDSA check rejects the corrupted ciphertext before decrypting!",
              tone: "danger",
            }
          : {
              step: "SEALED CHANNEL",
              text: "Alice hashes, signs, and encrypts M into [C | Tag | Sig]; Eve sees uniform noise while Bob verifies authenticity & decrypts.",
              tone: "safe",
            }
      }
      buildScene={buildScene}
      ariaLabel="3D isometric end-to-end cryptographic communication pipeline with Alice, Bob, Eve, and Mallory"
    />
  )
}

/** Page 1 §7: True 3D Zero-Knowledge Proof (zk-SNARK) Diorama */
export function FoundationsZkp3D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "prover", text: "Prover (Secret w)", pos: [-4.0, -0.35, 0.5], icon: "person" },
      { id: "vault", text: "Private Witness Vault", pos: [-4.0, 1.55, -1.6], icon: "shield", variant: "accent" },
      { id: "circuit", text: "ZK-SNARK Prover Circuit", pos: [0.0, 0.95, 0.2], icon: "network", variant: "accent" },
      { id: "verifier", text: "Verifier (Proof π = TRUE ✓)", pos: [4.1, -0.35, 0.5], icon: "person", variant: "safe" },
    ],
    []
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const prover = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    prover.group.position.set(-4.0, 0, 0.0)
    scene.add(prover.group)

    const vault = buildIsoVault3D(false)
    vault.group.position.set(-4.0, 0, -1.8)
    scene.add(vault.group)

    const circuit = buildIsoMerkleTree3D()
    circuit.position.set(0, 0, 0.0)
    scene.add(circuit)

    const verifier = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6, hairColor: 0x2e2925 })
    verifier.group.position.set(4.1, 0, 0.0)
    scene.add(verifier.group)

    scene.add(buildIsoArrow3D([-4.0, 0.08, -1.1], [-4.0, 0.08, -0.55], 0x2b7a46))
    scene.add(buildIsoArrow3D([-3.2, 0.08, 0], [-0.95, 0.08, 0], 0xd96d36))
    scene.add(buildIsoArrow3D([0.95, 0.08, 0], [3.3, 0.08, 0], 0x2b7a46))

    const proof = buildIsoPacket3D("bolt")
    const witnessPulse = buildIsoPacket3D("coin")
    scene.add(proof, witnessPulse)

    return {
      update(t: number) {
        prover.body.position.y = Math.sin(t * 2.5) * 0.04
        verifier.body.position.y = Math.sin(t * 2.5 + 1.4) * 0.04
        vault.dial.rotation.z = t * 0.8
        const wp = safeFract(t * 0.55)
        witnessPulse.position.set(-4.0, 0.55 + Math.sin(wp * Math.PI) * 0.2, THREE.MathUtils.lerp(-1.4, -0.2, wp))
        witnessPulse.rotation.y = t * 4
        const p = safeFract(t * 0.42)
        proof.position.set(THREE.MathUtils.lerp(-0.2, 3.4, p), 0.5 + Math.sin(p * Math.PI) * 0.3, 0)
        proof.rotation.y = t * 5
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={320}
      frustumSize={6.0}
      target={[0.0, 0.65, -0.3]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="ZERO-KNOWLEDGE PROOF (zk-SNARK) · PROVE TRUTH WITHOUT REVEALING SECRET w"
      narrative={{
        step: "ZK PROOF π",
        text: "Prover's secret witness w never leaves the locked vault; the zk-SNARK circuit emits a ~200-byte proof π that Bob verifies as TRUE in milliseconds.",
        tone: "safe",
      }}
      buildScene={buildScene}
      ariaLabel="3D isometric zero-knowledge proof diorama showing prover secret vault, zk-SNARK circuit, and verifier"
    />
  )
}

/** Page 2 §2: True 3D AES-256-GCM Encryption & Mirror Decryption Pipeline */
export function SymmetricMacro3D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice", text: "Alice (Plaintext M)", pos: [-4.8, -0.35, -0.2], icon: "person" },
      { id: "enc", text: "AES-256-GCM Seal", pos: [-2.1, 0.9, 0.2], icon: "key", variant: "accent" },
      { id: "cloud", text: "Untrusted Wire", pos: [0.4, -0.35, 0.2], icon: "globe" },
      {
        id: "dec",
        text: attackMode ? "✗ GHASH TAG MISMATCH!" : "GHASH + Decrypt ✓",
        pos: [2.7, 0.9, 0.2],
        icon: attackMode ? "alert" : "shield",
        variant: attackMode ? "danger" : "safe",
      },
      { id: "bob", text: "Bob (Verified M)", pos: [4.9, -0.35, -0.2], icon: "person", variant: "safe" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-4.8, 0, -0.8)
    scene.add(alice.group)

    const enc = buildIsoPadlock3D({ bodyColor: 0xec8b53, unlocked: false })
    enc.position.set(-2.1, 0, 0.0)
    scene.add(enc)

    const keyA = buildIsoHardwareKey3D(true)
    keyA.position.set(-2.1, 0, -1.7)
    scene.add(keyA)

    const cloud = buildIsoServerCluster3D(false)
    cloud.group.position.set(0.4, 0, -0.6)
    scene.add(cloud.group)

    const dec = buildIsoPadlock3D({ bodyColor: 0x66c282, unlocked: true })
    dec.position.set(2.7, 0, 0.0)
    scene.add(dec)

    const keyB = buildIsoHardwareKey3D(true)
    keyB.position.set(2.7, 0, -1.7)
    scene.add(keyB)

    const bob = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6, hairColor: 0x2e2925 })
    bob.group.position.set(4.9, 0, -0.8)
    scene.add(bob.group)

    scene.add(buildIsoArrow3D([-2.1, 0.06, -1.25], [-2.1, 0.06, -0.55], 0x2b7a46))
    scene.add(buildIsoArrow3D([2.7, 0.06, -1.25], [2.7, 0.06, -0.55], 0x2b7a46))
    scene.add(buildIsoArrow3D([-4.1, 0.06, -0.55], [-2.9, 0.06, -0.15]))
    scene.add(buildIsoArrow3D([-1.3, 0.06, -0.2], [-0.4, 0.06, -0.45]))
    scene.add(buildIsoArrow3D([1.2, 0.06, -0.4], [1.95, 0.06, -0.15]))
    scene.add(buildIsoArrow3D([3.45, 0.06, -0.25], [4.2, 0.06, -0.55], 0x2b7a46))

    const pkt = buildIsoPacket3D("envelope")
    const keyPulseA = buildIsoPacket3D("coin")
    const keyPulseB = buildIsoPacket3D("coin")
    scene.add(pkt, keyPulseA, keyPulseB)

    return {
      update(t: number, isAttack: boolean) {
        alice.body.position.y = Math.sin(t * 2.4) * 0.04
        bob.body.position.y = Math.sin(t * 2.4 + 1.3) * 0.04
        cloud.leds.forEach((led, idx) => {
          const on = Math.sin(t * 5.2 + idx * 1.1) > -0.2
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(isAttack ? 0xf87171 : on ? 0x42e3a4 : 0x1a4736)
        })
        const p = safeFract(t * 0.28)
        pkt.position.set(THREE.MathUtils.lerp(-4.2, 4.3, p), 0.45 + Math.sin(p * Math.PI * 3) * 0.16, -0.3)
        // Animate shared key feeding Seal on left, then Decrypt on right
        if (p < 0.5) {
          const u = p * 2
          keyPulseA.visible = true
          keyPulseB.visible = false
          keyPulseA.position.set(-2.1, 0.55 + Math.sin(u * Math.PI) * 0.2, THREE.MathUtils.lerp(-1.55, -0.2, u))
          keyPulseA.rotation.y = t * 5
        } else {
          const u = (p - 0.5) * 2
          keyPulseA.visible = false
          keyPulseB.visible = true
          keyPulseB.position.set(2.7, 0.55 + Math.sin(u * Math.PI) * 0.2, THREE.MathUtils.lerp(-1.55, -0.2, u))
          keyPulseB.rotation.y = t * 5
        }
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={340}
      frustumSize={6.4}
      target={[0.1, 0.65, -0.4]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="AES-256-GCM AEAD PIPELINE · IDENTICAL SHARED KEY + 96-BIT NONCE + 128-BIT TAG"
      narrative={
        attackMode
          ? {
              step: "GHASH FAILED",
              text: "Bit-flip in transit invalidates the 128-bit GHASH polynomial tag—AES-GCM aborts decryption immediately.",
              tone: "danger",
            }
          : {
              step: "AEAD STREAM",
              text: "Both Alice and Bob hold identical 256-bit keys; AES-GCM encrypts plaintext AND authenticates headers in one pass.",
              tone: "safe",
            }
      }
      buildScene={buildScene}
      ariaLabel="3D isometric AES-256-GCM authenticated encryption and decryption pipeline"
    />
  )
}

/** Page 2 §7: True 3D Cloud KMS Envelope Encryption & Zero-Downtime Key Rotation */
export function SymmetricEnvelope3D({ time, attackMode }: CryptoVisualProps) {
  const phase = Math.floor(safeFract(time * 0.28) * 3)
  const narratives = [
    {
      step: "1/3 · LOCAL DEK",
      text: "App Server generates a 32-byte DEK locally and encrypts the 10 GB file at CPU AES-NI speed—never sending 10 GB to KMS.",
    },
    {
      step: "2/3 · KEK WRAPS DEK",
      text: "Only the tiny 32-byte DEK travels UP to Cloud KMS HSM, where the master KEK encrypts (wraps) it without KEK ever leaving hardware.",
      tone: "accent" as const,
    },
    {
      step: "3/3 · STORE TOGETHER",
      text: "Object Store saves [Encrypted 10 GB File + KEK-Wrapped DEK] together, and plaintext DEK is wiped from RAM!",
      tone: "safe" as const,
    },
  ]

  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "app", text: "App Server (10 GB)", pos: [-4.4, -0.35, 0.9], icon: "globe" },
      { id: "dek", text: "Local DEK (32B)", pos: [-1.4, -0.35, 0.9], icon: "key", variant: "accent" },
      { id: "kms", text: "Cloud KMS HSM (KEK)", pos: [1.4, 1.65, -2.0], icon: "shield", variant: "safe" },
      { id: "s3", text: "Object Store [File + Wrapped DEK]", pos: [4.4, -0.35, 0.9], icon: "block", variant: "safe" },
    ],
    []
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const app = buildIsoServerCluster3D(false)
    app.group.position.set(-4.4, 0, 0.2)
    scene.add(app.group)

    const dek = buildIsoHardwareKey3D(true)
    dek.position.set(-1.4, 0, 0.2)
    scene.add(dek)

    const kms = buildIsoVault3D(true)
    kms.group.position.set(1.4, 0, -2.0)
    scene.add(kms.group)

    const s3 = buildIsoServerCluster3D(false)
    s3.group.position.set(4.4, 0, 0.2)
    scene.add(s3.group)

    // Data path: App -> Local DEK -> Object Store
    scene.add(buildIsoArrow3D([-3.4, 0.08, 0.2], [-1.95, 0.08, 0.2], 0xd96d36))
    scene.add(buildIsoArrow3D([-0.8, 0.08, 0.2], [3.4, 0.08, 0.2], 0x1e1b18))

    // Key-wrapping path: Local DEK -> UP to KMS HSM (KEK) -> DOWN to Object Store!
    scene.add(buildIsoArrow3D([-1.0, 0.08, -0.25], [0.65, 0.08, -1.5], 0x2b7a46))
    scene.add(buildIsoArrow3D([2.15, 0.08, -1.45], [3.75, 0.08, -0.35], 0xd98a1e))

    const filePkt = buildIsoPacket3D("envelope") // Encrypted 10 GB file along bottom rail
    const rawDekPkt = buildIsoPacket3D("coin") // 32-byte DEK going UP to KEK
    const wrappedDekPkt = buildIsoPacket3D("bolt") // KEK-wrapped DEK going DOWN to Object Store
    scene.add(filePkt, rawDekPkt, wrappedDekPkt)

    return {
      update(t: number) {
        kms.dial.rotation.z = t * 1.8
        app.leds.concat(s3.leds).forEach((led, idx) => {
          const on = Math.sin(t * 5 + idx * 1.1) > -0.2
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(on ? 0x42e3a4 : 0x1a4736)
        })

        // 1. Encrypted file glides along bottom rail: App -> DEK -> Object Store
        const pFile = safeFract(t * 0.28)
        filePkt.position.set(THREE.MathUtils.lerp(-3.5, 3.6, pFile), 0.45 + Math.sin(pFile * Math.PI * 2) * 0.18, 0.2)

        // 2. Tiny 32-byte DEK travels UP to KMS HSM (KEK)
        const pWrap = safeFract(t * 0.28)
        if (pWrap < 0.5) {
          const u = pWrap * 2
          rawDekPkt.visible = true
          wrappedDekPkt.visible = false
          rawDekPkt.position.set(
            THREE.MathUtils.lerp(-1.1, 0.9, u),
            0.5 + Math.sin(u * Math.PI) * 0.28,
            THREE.MathUtils.lerp(-0.1, -1.65, u)
          )
          rawDekPkt.rotation.y = t * 5
        } else {
          // 3. KEK-wrapped DEK travels DOWN from KMS HSM -> Object Store
          const u = (pWrap - 0.5) * 2
          rawDekPkt.visible = false
          wrappedDekPkt.visible = true
          wrappedDekPkt.position.set(
            THREE.MathUtils.lerp(1.9, 3.85, u),
            0.55 + Math.sin(u * Math.PI) * 0.28,
            THREE.MathUtils.lerp(-1.55, -0.2, u)
          )
          wrappedDekPkt.rotation.y = t * 5
        }
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={335}
      frustumSize={6.5}
      target={[0.0, 0.65, -0.4]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="ENVELOPE ENCRYPTION · LOCAL DEK ENCRYPTS DATA · KMS KEK WRAPS ONLY THE 32-BYTE DEK"
      narrative={narratives[phase]}
      buildScene={buildScene}
      ariaLabel="3D isometric Cloud KMS envelope encryption architecture showing KEK wrapping the 32-byte DEK"
    />
  )
}
