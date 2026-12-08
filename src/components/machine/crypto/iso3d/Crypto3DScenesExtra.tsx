import * as React from "react"
import * as THREE from "three"
import type { CryptoVisualProps } from "../useCryptoClock"
import { safeFract } from "../svg-primitives"
import { Iso3DStage, type Iso3DLabelSpec } from "./Iso3DStage"
import {
  buildIsoHubTile3D,
  buildIsoPerson3D,
  buildIsoServerCluster3D,
} from "./meshes"
import {
  buildIsoAmmPool3D,
  buildIsoArrow3D,
  buildIsoAsicRig3D,
  buildIsoBlockCube3D,
  buildIsoHardwareKey3D,
  buildIsoPacket3D,
  buildIsoVault3D,
} from "./meshes-extra"

/**
 * Page 5 §5: Air-Gapped Hardware Enclave Custody + 6-Confirmation 51% Reorg Defense
 */
export function CurrencyCustody513D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "hw", text: "Air-Gapped HW Signer", pos: [-4.2, 1.35, -0.6], icon: "key", variant: "safe" },
      { id: "vault", text: "Cold Storage Vault", pos: [-4.2, -0.35, 1.8], icon: "shield", variant: "safe" },
      { id: "honest", text: "Canonical Chain (6 Confs)", pos: [1.4, -0.35, -0.4], icon: "block", variant: "safe" },
      {
        id: "fork",
        text: attackMode ? "51% Attacker Fork!" : "Orphan Fork (Blocked)",
        pos: [2.2, -0.35, 2.3],
        icon: "alert",
        variant: "danger",
      },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    // Left: Air-gapped hardware signer + cold vault
    const hw = buildIsoHardwareKey3D(true)
    hw.position.set(-4.2, 0, -0.6)
    scene.add(hw)

    const vault = buildIsoVault3D(true)
    vault.group.position.set(-4.2, 0, 1.4)
    scene.add(vault.group)
    scene.add(buildIsoArrow3D([-4.2, 0.08, -0.1], [-4.2, 0.08, 0.72], 0x2b7a46))

    // Right: Canonical Honest Chain (4 blocks)
    const honestX = [-1.4, 0.0, 1.4, 2.8]
    honestX.forEach((x, idx) => {
      const b = buildIsoBlockCube3D(idx === 3 ? 0x66c282 : 0x4cc6b8)
      b.position.set(x, 0, -0.6)
      scene.add(b)
      if (idx > 0) scene.add(buildIsoArrow3D([honestX[idx - 1] + 0.4, 0.06, -0.6], [x - 0.4, 0.06, -0.6], 0x2b7a46))
    })

    // Forked Attacker Chain (2 red blocks branching off block #1)
    const f1 = buildIsoBlockCube3D(0xe86a5d)
    f1.position.set(0.6, 0, 1.6)
    const f2 = buildIsoBlockCube3D(0xe86a5d)
    f2.position.set(2.1, 0, 1.6)
    scene.add(f1, f2)
    scene.add(buildIsoArrow3D([-1.0, 0.06, -0.25], [0.25, 0.06, 1.3], 0xc43b2e))
    scene.add(buildIsoArrow3D([1.0, 0.06, 1.6], [1.7, 0.06, 1.6], 0xc43b2e))

    const sig = buildIsoPacket3D("envelope")
    scene.add(sig)

    return {
      update(t: number, isAttack: boolean) {
        vault.dial.rotation.z = t * 1.2
        f2.position.y = isAttack ? 0.14 + Math.sin(t * 5) * 0.08 : 0
        const p = safeFract(t * 0.45)
        sig.position.set(THREE.MathUtils.lerp(-3.6, -1.6, p), 0.45 + Math.sin(p * Math.PI) * 0.25, -0.6)
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={320}
      frustumSize={6.2}
      target={[-0.6, 0.6, 0.5]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="AIR-GAPPED HARDWARE SIGNING · 6-CONFIRMATION REORG DEFENSE"
      narrative={
        attackMode
          ? {
              step: "51% FORK TEST",
              text: "Even with an orphan fork attempt, rewriting 6 honest confirmations requires overtaking the canonical chain's cumulative work.",
              tone: "danger",
            }
          : {
              step: "COLD CUSTODY",
              text: "Air-gapped Hardware Signer signs PSBTs offline for the Cold Vault while 6 confirmations drive reorg probability < 0.024%.",
              tone: "safe",
            }
      }
      buildScene={buildScene}
      ariaLabel="3D isometric air-gapped hardware custody and 51 percent chain reorg defense"
    />
  )
}

/**
 * Page 5 §7: Proof-of-Work ASIC Mining Rig vs Proof-of-Stake Validator Ring & Slashing
 */
export function CurrencyConsensus3D({ time, attackMode }: CryptoVisualProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "asic", text: "PoW ASIC Rig (SHA-256²)", pos: [-3.4, 1.65, 0.2], icon: "bolt", variant: "accent" },
      { id: "pow-blk", text: "Nonce < Target ✓", pos: [-1.1, 1.15, 0.2], icon: "block", variant: "safe" },
      { id: "pos-hub", text: "PoS Beacon (32 ETH Stake)", pos: [2.8, 1.05, 0.2], icon: "shield", variant: "accent" },
      {
        id: "val",
        text: attackMode ? "Rogue Validator SLASHED!" : "66% Attestation Finality",
        pos: [3.2, -0.35, 2.3],
        icon: attackMode ? "alert" : "globe",
        variant: attackMode ? "danger" : "safe",
      },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    // Left: PoW ASIC Rig + Mined Block
    const asic = buildIsoAsicRig3D()
    asic.group.position.set(-3.4, 0, 0.2)
    scene.add(asic.group)

    const powBlock = buildIsoBlockCube3D(0xec8b53)
    powBlock.position.set(-1.1, 0, 0.2)
    scene.add(powBlock)
    scene.add(buildIsoArrow3D([-2.55, 0.08, 0.2], [-1.55, 0.08, 0.2], 0xd96d36))

    // Right: PoS Beacon Hub + 3 Validator Nodes Ring
    const beacon = buildIsoHubTile3D({ color: 0xfdf0e6, accentColor: 0x4a8fe7, emblem: "network" })
    beacon.position.set(2.8, 0, 0.2)
    scene.add(beacon)

    const validators = buildIsoServerCluster3D(false)
    validators.group.position.set(2.8, 0, -1.7)
    scene.add(validators.group)

    const rogue = buildIsoPerson3D({ tunicColor: 0xe86a5d, discColor: 0xf7a69e, hairColor: 0x1e1b18 })
    rogue.group.position.set(3.2, 0, 1.9)
    scene.add(rogue.group)
    scene.add(buildIsoArrow3D([2.8, 0.08, -0.9], [2.8, 0.08, -0.4], 0x2b7a46))
    scene.add(buildIsoArrow3D([3.1, 0.08, 1.3], [2.9, 0.08, 0.85], 0xc43b2e))

    const hashCoin = buildIsoPacket3D("coin")
    scene.add(hashCoin)

    return {
      update(t: number, isAttack: boolean) {
        asic.fans.forEach((f) => {
          f.rotation.z = t * 9.5
        })
        asic.leds.forEach((led, idx) => {
          const on = Math.sin(t * 8 + idx * 1.4) > 0
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(on ? 0xec8b53 : 0x5c2b12)
        })
        validators.leds.forEach((led, idx) => {
          const on = Math.sin(t * 5 + idx * 1.2) > -0.2
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(on ? 0x42e3a4 : 0x1a4736)
        })
        rogue.body.position.y = isAttack ? Math.sin(t * 14) * 0.08 : Math.sin(t * 2.4) * 0.03
        const p = safeFract(t * 0.6)
        hashCoin.position.set(THREE.MathUtils.lerp(-2.5, -1.2, p), 0.55 + Math.sin(p * Math.PI) * 0.25, 0.2)
        hashCoin.rotation.y = t * 5
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={330}
      frustumSize={6.4}
      target={[0.0, 0.65, 0.1]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="PROOF-OF-WORK (THERMODYNAMIC ASIC) vs PROOF-OF-STAKE (BONDED CAPITAL + SLASHING)"
      narrative={
        attackMode
          ? {
              step: "SLASHING TRIGGERED",
              text: "Rogue PoS validator double-signed conflicting checkpoints—protocol automatically slashes (burns) its 32 ETH stake!",
              tone: "danger",
            }
          : {
              step: "SYBIL DEFENSE",
              text: "Left: ASIC rig burns real electricity to grind SHA-256² nonces. Right: PoS validators lock 32 ETH collateral for 66% Casper finality.",
            }
      }
      buildScene={buildScene}
      ariaLabel="3D isometric comparison of Proof of Work ASIC mining rig versus Proof of Stake validator consensus"
    />
  )
}

/**
 * Page 5 §8: DeFi Automated Market Maker (AMM) Liquidity Pool obeying x * y = k
 */
export function CurrencyDefiAmm3D({ time, attackMode }: CryptoVisualProps) {
  const wave = Math.sin(time * 0.85) * 0.35 // oscillates reserve ratio smoothly
  const ethRes = (100 * (1 + wave)).toFixed(0)
  const usdcRes = (250000 / (1 + wave) / 1000).toFixed(0)

  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "trader", text: "Alice Swaps ETH", pos: [-4.1, 2.25, 0.0], icon: "coin", variant: "accent" },
      { id: "alice", text: "DeFi Trader", pos: [-4.1, -0.35, 0.7], icon: "person" },
      { id: "pool-a", text: `ETH Reserve: ${ethRes}`, pos: [-0.8, 2.35, -0.4], icon: "coin" },
      { id: "pool-b", text: `USDC Reserve: ${usdcRes}k`, pos: [1.1, 2.35, 0.4], icon: "coin", variant: "accent" },
      { id: "amm", text: "AMM Pool (x · y = k)", pos: [0.1, -0.35, 1.3], icon: "network", variant: "safe" },
      { id: "lp", text: "LP Earns 0.3% Fee", pos: [4.2, -0.35, 0.7], icon: "shield", variant: "safe" },
    ],
    [ethRes, usdcRes]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const trader = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    trader.group.position.set(-4.1, 0, 0.0)
    scene.add(trader.group)

    const amm = buildIsoAmmPool3D()
    amm.group.position.set(0.0, 0, 0.0)
    scene.add(amm.group)

    const lp = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6, hairColor: 0x2e2925 })
    lp.group.position.set(4.2, 0, 0.0)
    scene.add(lp.group)

    scene.add(buildIsoArrow3D([-3.3, 0.08, -0.25], [-1.5, 0.08, -0.25], 0x4a8fe7))
    scene.add(buildIsoArrow3D([-1.5, 0.08, 0.35], [-3.3, 0.08, 0.35], 0xd98a1e))
    scene.add(buildIsoArrow3D([1.5, 0.08, 0.0], [3.4, 0.08, 0.0], 0x2b7a46))

    const coinIn = buildIsoPacket3D("coin")
    const coinOut = buildIsoPacket3D("coin")
    scene.add(coinIn, coinOut)

    return {
      update(t: number) {
        trader.body.position.y = Math.sin(t * 2.5) * 0.04
        lp.body.position.y = Math.sin(t * 2.5 + 1.5) * 0.04
        const w = Math.sin(t * 0.85) * 0.35
        // Strictly obey x * y = k!
        const hA = 0.85 * (1 + w)
        const hB = (0.85 * 0.85) / hA
        amm.fillA.scale.y = Math.min(1.55, Math.max(0.35, hA))
        amm.fillB.scale.y = Math.min(1.55, Math.max(0.35, hB))

        const p = safeFract(t * 0.5)
        coinIn.position.set(THREE.MathUtils.lerp(-3.4, -1.3, p), 0.45 + Math.sin(p * Math.PI) * 0.25, -0.25)
        coinOut.position.set(THREE.MathUtils.lerp(-1.3, -3.4, p), 0.45 + Math.sin(p * Math.PI) * 0.25, 0.35)
        coinIn.rotation.y = t * 4
        coinOut.rotation.y = -t * 4
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={330}
      frustumSize={6.2}
      target={[0.0, 0.85, 0.2]}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="DEFI AUTOMATED MARKET MAKER (x · y = k) · ZERO ORDER BOOK"
      narrative={{
        step: "x · y = k",
        text: `As Alice swaps ETH (${ethRes}) for USDC (${usdcRes}k), the two reserve cylinders move inversely along the constant-product curve while LPs earn 0.3% fees.`,
        tone: "safe",
      }}
      buildScene={buildScene}
      ariaLabel="3D isometric DeFi AMM liquidity pool dynamically balancing ETH and USDC reserves along constant product curve"
    />
  )
}
