import * as React from "react"
import * as THREE from "three"
import type { CryptoVisualProps } from "../useCryptoClock"
import { safeFract, safeIndex } from "../svg-primitives"
import { Iso3DStage, type Iso3DLabelSpec } from "./Iso3DStage"
import {
  addCelMesh,
  buildIsoBankBuilding3D,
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
  buildIsoShield3D,
  buildIsoStamp3D,
} from "./meshes-icons"

/**
 * Page 5 §1: True 3D Isometric Bank Rail vs Decentralized Crypto UTXO Rail
 */
export function CurrencyDoubleSpend3D({ time, attackMode }: CryptoVisualProps) {
  const [mode, setMode] = React.useState<"bank" | "crypto">("bank")

  const bankLabels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice-speech", text: "balance?", pos: [-4.6, 2.35, -1.2], icon: "phone" },
      { id: "alice", text: "Alice", pos: [-4.6, -0.35, -0.5], icon: "person" },
      { id: "tower", text: "cell tower", pos: [-2.3, -0.35, 0.5], icon: "signal" },
      { id: "carrier", text: "Carrier", pos: [0.0, 0.72, 1.0], icon: "network" },
      { id: "cloud", text: "internet & cloud", pos: [2.3, -0.35, 1.0], icon: "globe" },
      { id: "bank", text: "Alice's bank", pos: [4.7, -0.35, -0.2], icon: "bank" },
    ],
    []
  )

  const cryptoLabels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice-speech", text: "spend #481", pos: [-4.6, 2.35, -1.2], icon: "coin", variant: "accent" },
      { id: "alice", text: "Alice", pos: [-4.6, -0.35, -0.5], icon: "person" },
      { id: "tower", text: "P2P gossip", pos: [-2.3, -0.35, 0.5], icon: "signal" },
      { id: "guard", text: "UTXO Guard", pos: [0.0, 0.72, 1.0], icon: "shield", variant: "accent" },
      { id: "nodes", text: "Full Nodes", pos: [2.3, -0.35, 1.0], icon: "globe" },
      { id: "bob", text: "Bob (+1 BTC ✓)", pos: [4.7, -0.35, -0.2], icon: "coin", variant: "safe" },
      { id: "eve-block", text: "✗ Eve DUP #481 BLOCKED", pos: [-1.4, -0.35, 3.6], icon: "alert", variant: "danger" },
    ],
    []
  )

  const buildBankScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-4.6, 0, -1.2)
    scene.add(alice.group)

    const tower = buildIsoCellTower3D(0x52c7bb)
    tower.group.position.set(-2.3, 0, -0.2)
    scene.add(tower.group)

    const carrier = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0x1e1b18, emblem: "network" })
    carrier.position.set(0, 0, 1.0)
    scene.add(carrier)

    const cloud = buildIsoServerCluster3D(false)
    cloud.group.position.set(2.3, 0, 0.2)
    scene.add(cloud.group)

    const bank = buildIsoBankBuilding3D()
    bank.position.set(4.7, 0, -1.0)
    scene.add(bank)

    scene.add(buildIsoArrow3D([-3.9, 0.05, -0.9], [-2.95, 0.05, -0.5]))
    scene.add(buildIsoArrow3D([-1.65, 0.05, 0.15], [-0.75, 0.05, 0.62]))
    scene.add(buildIsoArrow3D([0.75, 0.05, 0.75], [1.45, 0.05, 0.45]))
    scene.add(buildIsoArrow3D([3.15, 0.05, -0.25], [3.85, 0.05, -0.6]))

    const env = buildIsoPacket3D("envelope")
    scene.add(env)

    const hops: [THREE.Vector3, THREE.Vector3][] = [
      [new THREE.Vector3(-4.0, 0.35, -0.95), new THREE.Vector3(-2.7, 0.35, -0.35)],
      [new THREE.Vector3(-1.8, 0.35, 0.08), new THREE.Vector3(-0.5, 0.35, 0.72)],
      [new THREE.Vector3(0.6, 0.35, 0.78), new THREE.Vector3(1.6, 0.35, 0.42)],
      [new THREE.Vector3(3.0, 0.35, -0.18), new THREE.Vector3(4.0, 0.35, -0.68)],
    ]

    return {
      update(t: number) {
        alice.body.position.y = Math.sin(t * 2.5) * 0.04
        tower.waves.forEach((w, idx) => {
          const p = safeFract(t * 0.65 + idx * 0.33)
          w.scale.setScalar(0.6 + p * 1.9)
          ;(w.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85
        })
        cloud.leds.forEach((led, idx) => {
          const on = Math.sin(t * 5.2 + idx * 1.3) > -0.2
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(on ? 0x42e3a4 : 0x1a4736)
        })
        const prog = safeFract(t * 0.25) * hops.length
        const seg = Math.min(hops.length - 1, Math.floor(prog))
        const frac = prog - seg
        env.position.lerpVectors(hops[seg][0], hops[seg][1], frac)
        env.position.y += Math.sin(frac * Math.PI) * 0.22
        env.rotation.y = t * 1.2
      },
    }
  }, [])

  const buildCryptoScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-4.6, 0, -1.2)
    scene.add(alice.group)

    const tower = buildIsoCellTower3D(0xec8b53)
    tower.group.position.set(-2.3, 0, -0.2)
    scene.add(tower.group)

    const guard = buildIsoShield3D({ color: 0xec8b53, accentColor: 0xfffdf9 })
    guard.position.set(0, 0, 1.0)
    scene.add(guard)

    const nodes = buildIsoServerCluster3D(false)
    nodes.group.position.set(2.3, 0, 0.2)
    scene.add(nodes.group)

    const bob = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6, hairColor: 0x2e2925 })
    bob.group.position.set(4.7, 0, -1.0)
    scene.add(bob.group)

    const eve = buildIsoPerson3D({ tunicColor: 0xe86a5d, discColor: 0xf7a69e, hairColor: 0x1e1b18 })
    eve.group.position.set(-1.4, 0, 3.1)
    scene.add(eve.group)

    scene.add(buildIsoArrow3D([-3.9, 0.05, -0.9], [-2.95, 0.05, -0.5], 0x2b7a46))
    scene.add(buildIsoArrow3D([-1.65, 0.05, 0.15], [-0.75, 0.05, 0.62], 0x2b7a46))
    scene.add(buildIsoArrow3D([0.75, 0.05, 0.75], [1.45, 0.05, 0.45], 0x2b7a46))
    scene.add(buildIsoArrow3D([3.15, 0.05, -0.25], [4.0, 0.05, -0.68], 0x2b7a46))
    scene.add(buildIsoArrow3D([-1.0, 0.05, 2.5], [-0.45, 0.05, 1.72], 0xc43b2e))

    const coin = buildIsoPacket3D("coin")
    const dup = buildIsoPacket3D("conflict")
    scene.add(coin, dup)

    const hops: [THREE.Vector3, THREE.Vector3][] = [
      [new THREE.Vector3(-4.0, 0.4, -0.95), new THREE.Vector3(-2.7, 0.4, -0.35)],
      [new THREE.Vector3(-1.8, 0.4, 0.08), new THREE.Vector3(-0.5, 0.4, 0.72)],
      [new THREE.Vector3(0.6, 0.4, 0.78), new THREE.Vector3(1.6, 0.4, 0.42)],
      [new THREE.Vector3(3.0, 0.4, -0.18), new THREE.Vector3(4.1, 0.4, -0.72)],
    ]

    return {
      update(t: number) {
        alice.body.position.y = Math.sin(t * 2.5) * 0.04
        bob.body.position.y = Math.sin(t * 2.5 + 1.2) * 0.04
        eve.body.position.y = Math.sin(t * 3.1 + 2.4) * 0.04
        tower.waves.forEach((w, idx) => {
          const p = safeFract(t * 0.65 + idx * 0.33)
          w.scale.setScalar(0.6 + p * 1.9)
          ;(w.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85
        })
        nodes.leds.forEach((led, idx) => {
          const on = Math.sin(t * 5.2 + idx * 1.3) > -0.2
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(on ? 0x42e3a4 : 0x1a4736)
        })
        const prog = safeFract(t * 0.25) * hops.length
        const seg = Math.min(hops.length - 1, Math.floor(prog))
        const frac = prog - seg
        coin.position.lerpVectors(hops[seg][0], hops[seg][1], frac)
        coin.rotation.y = t * 4
        const df = safeFract(t * 0.45)
        dup.position.set(
          THREE.MathUtils.lerp(-1.1, -0.4, df),
          0.4 + Math.sin(df * Math.PI) * 0.25,
          THREE.MathUtils.lerp(2.6, 1.65, df)
        )
      },
    }
  }, [])

  const bankStage = safeIndex(time * 0.65, 4)
  const bankNarratives = [
    { step: "STEP 1/4", text: "Alice taps her phone to check balance or initiate a transfer; request leaves via local cell tower." },
    { step: "STEP 2/4", text: "Mobile Carrier routes the encrypted request onto the public internet & cloud backbone." },
    { step: "STEP 3/4", text: "Cloud servers forward Alice's request to Alice's Bank—one private central database decides truth." },
    { step: "STEP 4/4", text: "Single-point trust: the bank prevents double-spending, but can freeze accounts or reverse transfers." },
  ]
  const cryptoNarratives = [
    { step: "STEP 1/4", text: "Alice signs a spend of UTXO #481 (1.0 BTC) and broadcasts it over the open P2P gossip network." },
    { step: "STEP 2/4", text: "The UTXO Guard checks that #481 is currently unspent—each coin bill can only be consumed ONCE." },
    { step: "STEP 3/4", text: "Independent Full Nodes verify Alice's signature and permanently mark UTXO #481 as SPENT for Bob.", tone: "safe" as const },
    { step: "BLOCKED", text: "Eve tries to double-spend the same UTXO #481, but Full Nodes instantly reject the conflict—no bank needed!", tone: "danger" as const },
  ]

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
        <div className="inline-flex rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-0.5">
          <button
            type="button"
            onClick={() => setMode("bank")}
            className={`rounded-xs px-2.5 py-1 font-bold transition-colors ${
              mode === "bank" ? "bg-[#EC8B53] text-[#1A202C]" : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            1. Traditional Bank Rail (Trusted Intermediary)
          </button>
          <button
            type="button"
            onClick={() => setMode("crypto")}
            className={`rounded-xs px-2.5 py-1 font-bold transition-colors ${
              mode === "crypto" ? "bg-[#EC8B53] text-[#1A202C]" : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            2. Decentralized Crypto Rail (No Bank · UTXO Guard)
          </button>
        </div>
        <span className="text-[10px] text-[var(--ink-muted)]">
          Drag to orbit · Right-drag to pan · +/- to zoom
        </span>
      </div>

      <Iso3DStage
        key={mode}
        height={355}
        frustumSize={6.3}
        target={[0.1, 0.65, 0.1]}
        time={time}
        attackMode={attackMode}
        labels={mode === "bank" ? bankLabels : cryptoLabels}
        banner={
          mode === "bank"
            ? "LEGACY BANK RAIL · 1 CENTRAL LEDGER"
            : "CRYPTO UTXO RAIL · NO BANK · DOUBLE-SPEND REJECTED"
        }
        narrative={mode === "bank" ? bankNarratives[bankStage] : cryptoNarratives[bankStage]}
        buildScene={mode === "bank" ? buildBankScene : buildCryptoScene}
        ariaLabel="Interactive 3D isometric comparison of traditional banking rail and decentralized cryptocurrency UTXO ledger"
      />
    </div>
  )
}

/**
 * Page 5 §2: True 3D Isometric Multi-Entity Cryptocurrency Payment Lifecycle
 */
export function CryptocurrencyMacro3D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice-speech", text: "send 0.65 BTC", pos: [-5.0, 2.35, -1.4], icon: "phone", variant: "accent" },
      { id: "alice", text: "Alice (HD Wallet)", pos: [-5.0, -0.35, -0.6], icon: "person" },
      { id: "signer", text: "TX Signer · UTXO", pos: [-2.7, 0.72, 0.4], icon: "coin", variant: "accent" },
      { id: "tower", text: "P2P gossip", pos: [-0.7, -0.35, -1.0], icon: "signal" },
      {
        id: "mempool",
        text: attackMode ? "CONFLICT! #481 spent" : "Mempool · 38 sat/vB",
        pos: [0.9, 0.72, 1.3],
        icon: "network",
        variant: attackMode ? "danger" : "default",
      },
      { id: "miners", text: "Miners & Nodes", pos: [3.1, -0.35, 0.6], icon: "globe" },
      { id: "block", text: "Block #890k", pos: [3.4, 1.25, -1.3], icon: "block", variant: "accent" },
      { id: "bob", text: "Bob (+0.65 BTC ✓)", pos: [5.2, -0.35, 0.9], icon: "coin", variant: "safe" },
      {
        id: "eve",
        text: attackMode ? "Eve · DUP #481 ✗ REJECTED" : "Eve (Standby)",
        pos: [-1.2, -0.35, 3.2],
        icon: "alert",
        variant: attackMode ? "danger" : "default",
      },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-5.0, 0, -1.4)
    scene.add(alice.group)

    const signer = buildIsoStamp3D(0xec8b53)
    signer.position.set(-2.7, 0, 0.2)
    scene.add(signer)

    const tower = buildIsoCellTower3D(0x52c7bb)
    tower.group.position.set(-0.7, 0, -1.4)
    scene.add(tower.group)

    const mempool = buildIsoMerkleTree3D()
    mempool.position.set(0.9, 0, 1.1)
    scene.add(mempool)

    const miners = buildIsoServerCluster3D(false)
    miners.group.position.set(3.1, 0, -0.1)
    scene.add(miners.group)

    const block = buildIsoBlockCube3D(0xec8b53)
    block.position.set(3.4, 0, -1.5)
    scene.add(block)

    const bob = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6, hairColor: 0x2e2925 })
    bob.group.position.set(5.2, 0, 0.2)
    scene.add(bob.group)

    const eve = buildIsoPerson3D({ tunicColor: 0xe86a5d, discColor: 0xf7a69e, hairColor: 0x1e1b18 })
    eve.group.position.set(-1.2, 0, 2.6)
    scene.add(eve.group)

    // 3D Floor Arrows
    scene.add(buildIsoArrow3D([-4.3, 0.05, -0.95], [-3.35, 0.05, -0.25]))
    scene.add(buildIsoArrow3D([-2.0, 0.05, -0.25], [-1.25, 0.05, -0.95]))
    scene.add(buildIsoArrow3D([-0.15, 0.05, -0.7], [0.45, 0.05, 0.35]))
    scene.add(buildIsoArrow3D([1.6, 0.05, 0.72], [2.25, 0.05, 0.35]))
    scene.add(buildIsoArrow3D([3.95, 0.05, 0.05], [4.55, 0.05, 0.14], 0x2b7a46))

    const atkArrow = buildIsoArrow3D([-0.55, 0.05, 2.2], [0.35, 0.05, 1.55], 0xc43b2e)
    scene.add(atkArrow)

    const txPacket = buildIsoPacket3D("coin")
    const changePacket = buildIsoPacket3D("coin")
    const atkPacket = buildIsoPacket3D("conflict")
    scene.add(txPacket, changePacket, atkPacket)

    const hops: [THREE.Vector3, THREE.Vector3][] = [
      [new THREE.Vector3(-4.5, 0.4, -1.1), new THREE.Vector3(-2.7, 0.4, 0.2)],
      [new THREE.Vector3(-2.7, 0.4, 0.2), new THREE.Vector3(-0.7, 0.4, -1.4)],
      [new THREE.Vector3(-0.7, 0.4, -1.4), new THREE.Vector3(0.9, 0.4, 1.1)],
      [new THREE.Vector3(0.9, 0.4, 1.1), new THREE.Vector3(3.1, 0.4, -0.1)],
      [new THREE.Vector3(3.1, 0.4, -0.1), new THREE.Vector3(5.0, 0.4, 0.18)],
    ]

    return {
      update(t: number, isAttack: boolean) {
        alice.body.position.y = Math.sin(t * 2.4) * 0.04
        bob.body.position.y = Math.sin(t * 2.4 + 1.4) * 0.04
        eve.body.position.y = Math.sin(t * 3.0 + 2.2) * 0.04
        block.position.y = 0.08 + Math.sin(t * 2.0) * 0.06

        tower.waves.forEach((w, idx) => {
          const p = safeFract(t * 0.7 + idx * 0.33)
          w.scale.setScalar(0.6 + p * 1.9)
          ;(w.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85
        })
        miners.leds.forEach((led, idx) => {
          const on = Math.sin(t * 5.5 + idx * 1.1) > -0.2
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(
            isAttack && idx % 3 === 0 ? 0xf87171 : on ? 0x42e3a4 : 0x1a4736
          )
        })

        const prog = safeFract(t * 0.2) * hops.length
        const seg = Math.min(hops.length - 1, Math.floor(prog))
        const frac = prog - seg
        txPacket.position.lerpVectors(hops[seg][0], hops[seg][1], frac)
        txPacket.position.y += Math.sin(frac * Math.PI) * 0.25
        txPacket.rotation.y = t * 4.2

        // Change coin looping back from Signer -> Alice
        const chT = safeFract(t * 0.35)
        changePacket.position.set(
          THREE.MathUtils.lerp(-2.7, -4.8, chT),
          0.35 + Math.sin(chT * Math.PI) * 0.35,
          THREE.MathUtils.lerp(0.2, -1.2, chT) + Math.sin(chT * Math.PI) * 0.6
        )
        changePacket.rotation.y = -t * 3.8

        atkArrow.visible = isAttack
        atkPacket.visible = isAttack
        if (isAttack) {
          const af = safeFract(t * 0.5)
          atkPacket.position.set(
            THREE.MathUtils.lerp(-0.9, 0.35, af),
            0.4 + Math.sin(af * Math.PI) * 0.25,
            THREE.MathUtils.lerp(2.4, 1.5, af)
          )
        }
      },
    }
  }, [])

  const macroPhase = safeIndex(time * 0.55, 4)
  const macroNarrative = attackMode
    ? {
        step: "ATTACK BLOCKED",
        text: "Eve broadcasts a conflicting TX trying to re-spend UTXO #481—Mempool & Full Nodes reject it immediately!",
        tone: "danger" as const,
      }
    : [
        { step: "01 · SIGN & SPLIT", text: "Alice's HD Wallet unlocks 1.00 BTC UTXO #481 → 0.65 BTC (Bob) + 0.3498 change (back to Alice) + 0.0002 fee." },
        { step: "02 · P2P GOSSIP", text: "Signed transaction propagates across P2P radio/fiber peers into every Full Node's Mempool." },
        { step: "03 · FEE AUCTION", text: "Miners select high-priority 38 sat/vB transactions and seal them inside Block #890k (+3.125 BTC Coinbase)." },
        { step: "04 · SETTLED ✓", text: "Bob receives +0.65 BTC as a brand-new UTXO with 6 confirmations—zero bank or clearinghouse involved.", tone: "safe" as const },
      ][macroPhase]

  return (
    <Iso3DStage
      height={395}
      frustumSize={6.8}
      target={[0.2, 0.6, 0.2]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="ΣIn 1.00 BTC = 0.65 (Bob) + 0.3498 (Change) + 0.0002 (Fee)"
      narrative={macroNarrative}
      buildScene={buildScene}
      ariaLabel="Interactive 3D isometric cryptocurrency payment lifecycle diorama"
    />
  )
}

/**
 * Page 5 §4: True 3D Isometric Bitcoin Halving Supply Pillars + UTXO vs Ethereum EIP-1559
 */
export function CurrencyEconomics3D({ time, attackMode }: CryptoVisualProps) {
  const halvings = React.useMemo(
    () => [
      { yr: "2009", sub: "50 BTC", cum: "10.5M", h: 1.1 },
      { yr: "2012", sub: "25 BTC", cum: "15.75M", h: 1.65 },
      { yr: "2016", sub: "12.5 BTC", cum: "18.37M", h: 1.98 },
      { yr: "2020", sub: "6.25 BTC", cum: "19.68M", h: 2.18 },
      { yr: "2024", sub: "3.125 BTC", cum: "20.34M", h: 2.34 },
      { yr: "2140", sub: "0 (Fees)", cum: "21.0M", h: 2.48 },
    ],
    []
  )
  const epoch = safeIndex(time * 0.55, halvings.length)
  const cur = halvings[epoch] ?? halvings[0]
  const ethNonce = 142 + Math.max(0, Math.floor(time * 0.5))

  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () =>
      halvings.map((h, i) => ({
        id: `ep-${i}`,
        text: `${h.yr} · ${h.cum}`,
        pos: [-3.2 + i * 1.28, h.h + 0.45, 0],
        variant: i === epoch ? "accent" : "default",
      })),
    [epoch, halvings]
  )

  const buildScene = React.useCallback(
    (scene: THREE.Scene) => {
      const pillars: THREE.Mesh[] = []
      halvings.forEach((item, idx) => {
        const x = -3.2 + idx * 1.28
        const mesh = addCelMesh(scene, new THREE.BoxGeometry(0.76, item.h, 0.76), 0x4cc6b8, {
          pos: [x, item.h / 2, 0],
        })
        pillars.push(mesh)
      })
      const activeCoin = buildIsoPacket3D("coin")
      scene.add(activeCoin)

      return {
        update(t: number) {
          const ep = safeIndex(t * 0.55, halvings.length)
          pillars.forEach((m, i) => {
            const mat = m.material as THREE.MeshToonMaterial
            mat.color.setHex(i === ep ? 0xec8b53 : i < ep ? 0x4cc6b8 : 0xf4b852)
          })
          const targetH = halvings[ep]?.h ?? 1.1
          activeCoin.position.set(-3.2 + ep * 1.28, targetH + 0.42 + Math.sin(t * 4) * 0.08, 0)
          activeCoin.rotation.y = t * 3.5
        },
      }
    },
    [halvings]
  )

  return (
    <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr] font-mono text-xs">
      <div className="overflow-hidden rounded-md border-[1.5px] border-[var(--ink-primary)]">
        <Iso3DStage
          height={270}
          frustumSize={5.4}
          target={[0, 1.15, 0]}
          time={time}
          attackMode={attackMode}
          labels={labels}
          banner={`HALVING EPOCH: ${cur.yr} · ${cur.sub}`}
          narrative={{
            step: cur.yr,
            text: `Block subsidy = ${cur.sub} · Cumulative supply reaches ${cur.cum} BTC, asymptotically approaching the 21M hard cap.`,
          }}
          buildScene={buildScene}
          ariaLabel="3D isometric Bitcoin halving supply staircase converging to 21 million cap"
        />
      </div>

      <div className="flex flex-col justify-between gap-2.5 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4">
        <div className="font-bold">STATE MACHINE: UTXO vs ACCOUNT / GAS</div>
        <div className="rounded-sm border-[1.5px] border-amber-600/70 bg-amber-50 p-3 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100">
          <div className="text-[10px] font-bold text-orange-700 dark:text-orange-300">BITCOIN UTXO MODEL (DIGITAL BILLS)</div>
          <div className="mt-1 text-[11px] leading-relaxed">
            Melt <strong>1.00 BTC</strong> bill → Mint <strong>0.65</strong> (Bob) + <strong>0.3498</strong> (Change) + <strong>0.0002</strong> (Miner)
          </div>
        </div>
        <div className="rounded-sm border-[1.5px] border-violet-600/70 bg-violet-50 p-3 text-violet-950 dark:bg-violet-950/50 dark:text-violet-100">
          <div className="flex items-center justify-between text-[10px] font-bold">
            <span>ETHEREUM ACCOUNT / EVM (EIP-1559)</span>
            <span className="rounded-xs bg-violet-600 px-1.5 py-0.5 text-[9px] text-white">nonce: #{ethNonce}</span>
          </div>
          <div className="mt-1 text-[11px] leading-relaxed">
            Alice.balance -= (0.65 ETH + Gas) · Bob.balance += 0.65 ETH
          </div>
          <div className="mt-1 text-[10px] text-rose-700 dark:text-rose-300">
            BaseFee burned permanently · PriorityTip → Staked Validator
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Page 5 §6: True 3D Isometric Lightning 2-of-2 Channel + 2-of-3 Multi-Sig Custody Vault
 */
export function CurrencyLightning3D({ time, attackMode }: CryptoVisualProps) {
  const step = safeIndex(time * 0.9, 4)
  const aliceSats = [600, 560, 520, 580][step] ?? 600
  const bobSats = 1000 - aliceSats

  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice-speech", text: "coffee $4", pos: [-4.6, 2.3, -0.8], icon: "bolt", variant: "accent" },
      { id: "alice", text: `Alice: ${aliceSats}k`, pos: [-4.6, -0.35, -0.1], icon: "person" },
      { id: "hub", text: "Lightning HTLC", pos: [-1.8, 1.0, -0.4], icon: "bolt", variant: "accent" },
      { id: "bob", text: `Bob: ${bobSats}k`, pos: [0.9, -0.35, -0.1], icon: "person", variant: "safe" },
      { id: "l1", text: "L1 Chain (Open / Close)", pos: [-1.8, -0.3, 2.4], icon: "block" },
      { id: "vault", text: "2-of-3 Vault · UNLOCKED", pos: [4.2, -0.35, 0.9], icon: "shield", variant: "safe" },
      { id: "k1", text: "Home Key ✓", pos: [3.0, 1.35, -1.6], icon: "key", variant: "safe" },
      { id: "k2", text: "Bank Key ✓", pos: [5.3, 1.35, -1.3], icon: "key", variant: "safe" },
    ],
    [aliceSats, bobSats]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-4.6, 0, -0.8)
    scene.add(alice.group)

    const hub = buildIsoHubTile3D({ color: 0xfdf0e6, accentColor: 0xec8b53, emblem: "bolt" })
    hub.position.set(-1.8, 0, -0.4)
    scene.add(hub)

    const bob = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6, hairColor: 0x2e2925 })
    bob.group.position.set(0.9, 0, -0.8)
    scene.add(bob.group)

    scene.add(buildIsoArrow3D([-3.9, 0.08, -0.7], [-2.6, 0.08, -0.5], 0xd96d36))
    scene.add(buildIsoArrow3D([-1.0, 0.08, -0.5], [0.2, 0.08, -0.7], 0xd96d36))

    // L1 Settlement Chain (3 detailed blocks)
    const b1 = buildIsoBlockCube3D(0xddd3c0)
    b1.position.set(-3.1, 0, 1.7)
    const b2 = buildIsoBlockCube3D(0xec8b53)
    b2.position.set(-1.8, 0, 1.7)
    const b3 = buildIsoBlockCube3D(0x66c282)
    b3.position.set(-0.5, 0, 1.7)
    scene.add(b1, b2, b3)
    scene.add(buildIsoArrow3D([-2.65, 0.05, 1.7], [-2.25, 0.05, 1.7]))
    scene.add(buildIsoArrow3D([-1.35, 0.05, 1.7], [-0.95, 0.05, 1.7]))

    // 2-of-3 Multi-Sig Vault + 2 Physical Hardware Wallet Key Pods signing into it!
    const vault = buildIsoVault3D(true)
    vault.group.position.set(4.2, 0, 0.2)
    scene.add(vault.group)

    const key1 = buildIsoHardwareKey3D(true)
    key1.position.set(3.0, 0, -1.6)
    const key2 = buildIsoHardwareKey3D(true)
    key2.position.set(5.3, 0, -1.3)
    scene.add(key1, key2)
    scene.add(buildIsoArrow3D([3.25, 0.08, -1.2], [3.85, 0.08, -0.45], 0x2b7a46))
    scene.add(buildIsoArrow3D([5.05, 0.08, -0.95], [4.55, 0.08, -0.4], 0x2b7a46))

    const bolt = buildIsoPacket3D("bolt")
    const sig1 = buildIsoPacket3D("coin")
    const sig2 = buildIsoPacket3D("coin")
    scene.add(bolt, sig1, sig2)

    return {
      update(t: number) {
        alice.body.position.y = Math.sin(t * 2.5) * 0.04
        bob.body.position.y = Math.sin(t * 2.5 + 1.5) * 0.04
        vault.dial.rotation.z = t * 1.6
        const p = safeFract(t * 0.75)
        bolt.position.set(THREE.MathUtils.lerp(-4.0, 0.4, p), 0.55 + Math.sin(p * Math.PI) * 0.3, -0.65)
        bolt.rotation.y = t * 5
        const kp = safeFract(t * 0.55)
        sig1.position.set(THREE.MathUtils.lerp(3.1, 3.9, kp), 0.45 + Math.sin(kp * Math.PI) * 0.2, THREE.MathUtils.lerp(-1.4, -0.35, kp))
        sig2.position.set(THREE.MathUtils.lerp(5.2, 4.5, kp), 0.45 + Math.sin(kp * Math.PI) * 0.2, THREE.MathUtils.lerp(-1.15, -0.3, kp))
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={340}
      frustumSize={6.2}
      target={[0.0, 0.65, 0.3]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="LIGHTNING 2-OF-2 CHANNEL (50ms) · 2-OF-3 MULTI-SIG CUSTODY"
      narrative={{
        step: "OFF-CHAIN + VAULT",
        text: `Alice (${aliceSats}k) ↔ Bob (${bobSats}k) trade instant HTLC balance updates off-chain while L1 settles only Open/Close; 2 of 3 hardware keys unlock the custody vault.`,
        tone: "safe",
      }}
      buildScene={buildScene}
      ariaLabel="Interactive 3D isometric Lightning Network payment channel and 2-of-3 multi-sig custody vault"
    />
  )
}
