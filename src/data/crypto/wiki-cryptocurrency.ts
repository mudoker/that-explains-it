import type { CryptoLesson } from "./types"

export const WIKI_CRYPTOCURRENCY: CryptoLesson = {
  id: "crypto-cryptocurrency",
  name: "How Cryptocurrencies Work",
  shortName: "Cryptocurrencies",
  family: "Digital Money & Consensus",
  tagline:
    "How hierarchical deterministic wallets, UTXO/account state transitions, Bitcoin Script stack machines, fee markets, PoW/PoS consensus, and programmatic issuance create borderless digital cash.",
  summary:
    "A cryptocurrency is not a digital file sitting inside your phone—it is a global ledger of cryptographically locked value entries that only your private key can unlock and reassign. Spending coins means constructing a deterministic state transition (consuming prior UTXOs or incrementing an account nonce), signing it with ECDSA/Schnorr, bidding for scarce block space, and reaching irreversible consensus without any bank.",
  attackLabel: "Double-Spend Attempt",
  attackDescription:
    "Alice broadcasts a conflicting transaction trying to spend UTXO #481 to Eve after already sending it to Bob; watch Full Nodes and the Mempool reject the duplicate spend.",
  infobox: [
    { label: "Genesis Event", value: "Bitcoin Genesis Block — Jan 3, 2009 (Satoshi Nakamoto)" },
    { label: "Earlier Precursors", value: "Chaum's DigiCash (1989), Wei Dai's b-money (1998), Szabo's Bit Gold (1998)" },
    { label: "State Models", value: "UTXO Model (Bitcoin, Cardano) · Account/Nonce Model (Ethereum, Solana)" },
    { label: "Wallet Standards", value: "BIP-39 (12/24-word Mnemonic) · BIP-32/44/84 (HD Key Derivation)" },
    { label: "Monetary Schedule", value: "Bitcoin: 21M hard cap (halving / 210k blocks) · ETH: EIP-1559 fee burn" },
  ],
  keyMetrics: [
    { label: "BTC Supply Cap", value: "21,000,000", note: "Subsidy halves every 210,000 blocks" },
    { label: "UTXO Law", value: "ΣIn = ΣOut + Fee", note: "Strict satoshi conservation" },
    { label: "HD Key Space", value: "2¹²⁸–2²⁵⁶", note: "12-word seed derives billions of keys" },
  ],
  sections: [
    {
      id: "origin-and-why",
      number: "1",
      title: "Origin: Solving the Double-Spend Problem Without a Bank",
      lead: "Digital files (MP3s, PDFs, emails) are infinitely copyable—if I email you a '$10 digital coin', what stops me from emailing the exact same coin to 50 other merchants? For 30 years, this 'Double-Spend Problem' forced every digital payment system to rely on a central bank or card network.",
      paragraphs: [
        "Cypherpunks spent decades trying to invent decentralized digital cash: David Chaum built blind-signature DigiCash (1989, still needed a central mint), Adam Back invented Hashcash Proof-of-Work (1997), and Wei Dai (b-money) & Nick Szabo (Bit Gold) sketched decentralized ledgers. In January 2009, Satoshi Nakamoto unified public-key signatures, UTXO state tracking, and Proof-of-Work blockchains into Bitcoin—launching the Genesis Block with the headline 'The Times 03/Jan/2009 Chancellor on brink of second bailout for banks'.",
        "In 2014–2015, Vitalik Buterin and co-founders launched Ethereum, generalizing the cryptocurrency ledger from simple payment scripts into a Turing-complete shared world computer (the EVM) using an Account/Nonce model and Gas metering—and later transitioning from Proof-of-Work to Proof-of-Stake in 'The Merge' (2022), cutting energy usage by 99.95%.",
      ],
      visualSlot: "currency-double-spend",
      visualCaption: "FIG 5.0 — Why naive digital files fail as money (Ctrl+C double-spend) and how a global UTXO ledger prevents spending the same coin twice.",
      callout: {
        kind: "why",
        title: "Critical Mental Model: Your Wallet Holds KEYS, Never Coins",
        body: "Coins never leave the public blockchain. Your hardware or mobile wallet is purely a keychain storing private keys that prove ownership over specific ledger entries. If your phone falls into the ocean, your coins are 100% safe as long as you still have your 12-word BIP-39 recovery phrase—and if someone steals those 12 words, they can spend your coins from anywhere on Earth.",
      },
      links: [
        { targetId: "crypto-asymmetric", label: "Asymmetric Cryptography (ECC)", reason: "See the secp256k1 elliptic curve math that turns your private key into a public address." },
        { targetId: "crypto-blockchain", label: "Blockchain Architecture", reason: "Review how P2P gossip and Merkle-linked blocks finalize transactions." },
      ],
    },
    {
      id: "payment-lifecycle",
      number: "2",
      title: "Multi-Entity Payment Lifecycle: From HD Wallet to Final Settlement",
      lead: "Watch all eleven entities collaborate to move 0.65 BTC from Alice to Bob without any bank, clearinghouse, or permission.",
      paragraphs: [
        "Bitcoin does NOT store an 'account balance = 1.00 BTC' column. Instead, Alice owns an Unspent Transaction Output (UTXO #481 worth 1.00 BTC)—exactly like an indivisible $100 paper bill. To pay Bob 0.65 BTC, Alice's TX Builder must consume the ENTIRE 1.00 BTC bill as an input and mint TWO brand-new outputs: 0.6500 BTC locked to Bob's public-key hash, and 0.3498 BTC 'change' sent back to a fresh address owned by Alice. The unallocated remainder (1.00 - 0.65 - 0.3498 = 0.0002 BTC) is implicitly claimed by the winning block producer as the transaction fee.",
        "Alice signs the transaction digest with her private key and broadcasts it to the P2P Mempool Fee Market, where transactions bid in satoshis per virtual byte (sat/vB). Full nodes instantly verify both the ECDSA signature and that UTXO #481 is currently unspent. If Alice tries to cheat by broadcasting a second conflicting transaction spending UTXO #481 to Eve (Double-Spend), Full Nodes reject the conflict immediately because a UTXO can only be marked spent ONCE in the canonical chain.",
      ],
      visualSlot: "currency-macro",
      visualCaption: "FIG 5.1 — Eleven interacting entities executing a complete cryptocurrency transfer. Toggle 'Double-Spend Attempt' above to watch the Mempool & UTXO guard reject Alice's conflicting spend.",
      equation: {
        name: "Strict UTXO Value Conservation Law",
        latex: "\\sum_{i=1}^{m} v_{\\text{in},i} = \\sum_{j=1}^{k} v_{\\text{out},j} + \\text{Fee}_{\\text{miner}}, \\qquad 1.0000 = 0.6500 + 0.3498 + 0.0002\\text{ BTC}",
        meaning: "No regular transaction can ever create value; only the protocol-enforced Coinbase transaction mints new coins.",
      },
    },
    {
      id: "script-stack-and-hd-wallets",
      number: "3",
      title: "Minute Details: Bitcoin P2PKH Script Stack Machine & BIP-39/32 HD Wallet Tree",
      lead: "How does a Full Node mathematically verify that Alice is allowed to spend UTXO #481? Every UTXO is actually a tiny Forth-like stack program (scriptPubKey) that only evaluates to TRUE when paired with a valid unlocking script (scriptSig / Witness).",
      paragraphs: [
        "When Alice spends a Pay-to-Public-Key-Hash (P2PKH) output, every Full Node executes six deterministic opcodes on a clean stack: (1) push Alice's ECDSA signature, (2) push Alice's compressed 33-byte public key, (3) OP_DUP duplicates the public key, (4) OP_HASH160 computes RIPEMD160(SHA256(PubKey)) to produce a 20-byte hash, (5) OP_EQUALVERIFY checks it against the 20-byte address hash locked inside the UTXO, and (6) OP_CHECKSIG verifies the signature over the transaction hash. Only if the stack finishes with TRUE (0x01) is the spend valid!",
        "Where do all of Alice's keys come from? Modern Hierarchical Deterministic (HD) Wallets (BIP-39 + BIP-32 + BIP-84) start with 128–256 bits of CSPRNG entropy mapped to 12 or 24 human-readable English words. Running 2,048 rounds of PBKDF2-HMAC-SHA512 stretches those words into a 512-bit Master Seed, which deterministically derives a tree of billions of isolated child keypairs (path m/84'/0'/0'/0/i)—giving Alice a fresh receiving address for every payment while requiring only ONE backup phrase.",
      ],
      visualSlot: "currency-script",
      visualCaption: "FIG 5.2 — Live Bitcoin Script stack execution (OP_DUP → OP_HASH160 → OP_EQUALVERIFY → OP_CHECKSIG) alongside the BIP-39/32 HD Wallet deterministic key-derivation tree.",
      table: {
        caption: "Evolution of Bitcoin Output Scripts (Legacy → SegWit → Taproot)",
        headers: ["Address Type", "Prefix", "Signature Scheme", "Key Advantage"],
        rows: [
          ["P2PKH (Legacy)", "1...", "ECDSA (scriptSig in body)", "Original 2009 format; largest transaction weight"],
          ["P2WPKH (Native SegWit)", "bc1q...", "ECDSA (Segregated Witness)", "Fixes TX malleability & cuts block fee weight ~38%"],
          ["P2TR (Taproot / BIP-341)", "bc1p...", "Schnorr + MAST Merkle Tree", "Complex multi-sig looks identical to single-key spend (privacy + batch verify)"],
        ],
      },
    },
    {
      id: "monetary-policy-and-models",
      number: "4",
      title: "Monetary Policy (Halving Supply Curve) & UTXO vs Account/Gas State Machines",
      lead: "Unlike fiat currencies whose supply is managed by central banks, cryptocurrency issuance is encoded directly in consensus rules enforced by every Full Node—any miner who tries to mint even 1 extra satoshi has their block instantly rejected.",
      paragraphs: [
        "In Bitcoin, the first transaction of every block (the Coinbase transaction) mints a protocol-defined subsidy: 50 BTC per block in 2009, halving every 210,000 blocks (~4 years) to 25 (2012), 12.5 (2016), 6.25 (2020), and 3.125 BTC (2024). Because this geometric series converges asymptotically to 21,000,000 BTC, miner revenue gradually transitions from new block subsidies to transaction fees. Every 2,016 blocks (~2 weeks), difficulty self-adjusts so average block spacing stays near 10 minutes regardless of global ASIC hashpower.",
        "Ethereum instead uses an Account/Nonce State Trie (like a global spreadsheet of balances + smart contract storage) and EIP-1559 Gas Economics: every transaction increments a sequential sender nonce (preventing replay attacks) and pays Gas × (BaseFee + PriorityTip). Crucially, the BaseFee is cryptographically BURNED (destroyed forever), dynamically balancing issuance against network demand.",
      ],
      visualSlot: "currency-economics",
      visualCaption: "FIG 5.3 — Animated Bitcoin geometric halving supply curve (50 → 3.125 → 21M cap) paired with live UTXO coin-melting vs Ethereum Account/Nonce/EIP-1559 Gas burn comparison.",
      equation: {
        name: "Bitcoin Geometric Supply Cap & Difficulty Retarget",
        latex: "\\text{Supply}_{\\max} = \\sum_{k=0}^{32} 210{,}000 \\left\\lfloor \\frac{50 \\times 10^8}{2^k} \\right\\rfloor \\approx 21\\text{M BTC}, \\qquad T_{\\text{new}} = T_{\\text{old}} \\cdot \\frac{\\Delta t_{2016}}{2016 \\times 10\\text{m}}",
        meaning: "Integer satoshi halving guarantees a hard cap just under 21 million BTC while difficulty retargeting stabilizes block cadence.",
      },
      table: {
        caption: "UTXO Model (Bitcoin) vs Account/EVM Model (Ethereum)",
        headers: ["Dimension", "Bitcoin (UTXO + PoW)", "Ethereum (Accounts + PoS)"],
        rows: [
          ["State Representation", "Set of unspent discrete outputs (digital bills)", "Global Merkle Patricia Trie of balances & contract state"],
          ["Replay Protection", "Consuming a UTXO destroys it permanently", "Sequential per-account nonce (0, 1, 2, …)"],
          ["Privacy & Parallelism", "High — fresh change address per TX, parallel UTXO checks", "Address reuse common; sequential nonce per account"],
          ["Consensus & Security", "Proof-of-Work (SHA-256² ASIC hashpower)", "Proof-of-Stake (32 ETH validators + slashing penalties)"],
          ["Fee Mechanics", "sat/vB auction → 100% paid to winning miner", "EIP-1559: BaseFee burned + PriorityTip paid to validator"],
        ],
      },
    },
    {
      id: "self-custody-and-risks",
      number: "5",
      title: "Self-Custody Security, Hardware Enclaves, 51% Attacks & Economic Finality",
      lead: "Removing the bank eliminates counterparty freezes and censorship—but shifts 100% of cryptographic key custody onto the holder, while probabilistic finality replaces legal chargebacks with thermodynamic cost.",
      paragraphs: [
        "There is no 'Forgot Password' desk or fraud reversal on a decentralized base layer. Because finalized transactions are mathematically irreversible, institutions and individuals isolate signing keys inside air-gapped Hardware Wallets (dedicated Secure Element chips that receive an unsigned PSBT over QR/USB, display the exact destination address on a trusted OLED screen, and output only the ECDSA/Schnorr signature—never letting the private key touch an internet-connected OS).",
        "How many confirmations make a payment irreversible? Even if a well-funded adversary controls fraction q < 0.5 of global hashpower, Satoshi Nakamoto modeled their chance of secretly mining a longer competing chain to overtake z honest confirmations as a Gambler's Ruin random walk. At q = 0.10 (10% hashpower), overtaking 6 confirmations has probability < 0.024%—and requires burning millions of dollars in real electricity.",
        "Only if an attacker acquires >50% of total hashpower (or >66% of bonded PoS stake) can they censor new transactions or rewrite recent blocks—and even a 51% attacker STILL cannot forge someone else's ECDSA signature, steal coins from arbitrary wallets, or mint coins beyond the 21M consensus cap because honest Full Nodes immediately reject invalid blocks.",
      ],
      visualSlot: "currency-custody-51",
      visualCaption: "FIG 5.4 — Interactive 3D diorama of an Air-Gapped Hardware Signer feeding a Cold Storage Vault alongside a 6-confirmation canonical chain resisting an orphan 51% fork.",
      equation: {
        name: "Nakamoto Probabilistic Reorg Bound (Gambler's Ruin)",
        latex: "P_{\\text{reorg}}(z) \\approx \\left(\\frac{q}{p}\\right)^z, \\qquad p = 1 - q > 0.5, \\quad z = \\text{confirmations}",
        meaning: "Reorganization probability decays exponentially with each confirmation z whenever honest hashpower p exceeds attacker share q.",
      },
      callout: {
        kind: "warning",
        title: "What a 51% Attacker CAN vs CANNOT Do",
        body: "CAN: double-spend their OWN recent payments or temporarily censor new TXs. CANNOT: steal your coins (no private key), change the 21M supply cap, or alter protocol rules enforced by independent Full Nodes.",
      },
      links: [
        { targetId: "crypto-foundations", label: "Cryptography in General", reason: "Revisit the 4 cryptographic pillars that make self-custodied digital cash possible." },
        { targetId: "crypto-blockchain", label: "Blockchain Architecture", reason: "Review Merkle proofs, P2P gossip, and fork-choice finality." },
      ],
    },
    {
      id: "lightning-and-multisig",
      number: "6",
      title: "Instant Payments (Lightning Network HTLCs) & 2-of-3 Multi-Sig Custody",
      lead: "Waiting 10 minutes and paying an on-chain fee doesn't work for buying a $4 coffee. The Lightning Network solves retail payments using cryptographic 2-of-2 Payment Channels anchored to Layer 1.",
      paragraphs: [
        "Alice and Bob lock funds into a shared 2-of-2 Multi-Sig UTXO on Layer 1. Once open, they exchange thousands of instant off-chain payments in ~50 milliseconds for sub-satoshi fees simply by co-signing updated commitment balance sheets. To prevent either party from broadcasting an old, favorable balance sheet to L1, every state update exchanges revocation secrets (LN-Penalty): cheating lets the counterparty sweep 100% of the channel balance!",
        "Payments route across strangers without trust using Hashed Timelock Contracts (HTLCs): an intermediate node only receives Alice's coins if it reveals the SHA-256 preimage proving it paid Bob first. For long-term cold savings, 2-of-3 Multi-Sig vaults distribute signing authority across three independent hardware keys (e.g., Home Key, Bank Safety Box, Cold Backup) so losing or exposing any single seed phrase never loses funds.",
      ],
      visualSlot: "currency-lightning",
      visualCaption: "FIG 5.5 — Interactive 3D Lightning 2-of-2 payment channel zipping instant off-chain sats above L1 settlement blocks, paired with physical Hardware Wallet keys unlocking a 2-of-3 Multi-Sig Vault.",
    },
    {
      id: "consensus-pow-vs-pos",
      number: "7",
      title: "Consensus Engines Compared: Proof-of-Work (ASICs) vs Proof-of-Stake (Slashing)",
      lead: "Without a central identity registry, an attacker could spin up 1,000,000 fake IP addresses (a Sybil Attack) to outvote honest nodes. Cryptocurrencies defeat Sybil attacks by tying block-production rights to a scarce, unforgeable physical or economic resource.",
      paragraphs: [
        "Proof-of-Work (Bitcoin, Litecoin) anchors consensus to external thermodynamics: specialized SHA-256² ASIC rigs grind trillions of nonces per second until a block header hashes below the difficulty target. Because electricity and silicon cannot be faked, rewriting history requires re-expending the cumulative energy of every subsequent block.",
        "Proof-of-Stake (Ethereum, Solana, Cosmos) replaces electrical burn with bonded capital: validators lock 32 ETH into a smart contract deposit and take turns proposing and attesting to blocks. Under Casper FFG finality, once 2/3 of staked ETH attests to a checkpoint, reverting it mathematically requires provably double-signing—triggering automatic Slashing that destroys (burns) the attacker's staked collateral.",
      ],
      visualSlot: "currency-consensus-3d",
      visualCaption: "FIG 5.6 — Interactive 3D comparison of a PoW ASIC Mining Rig grinding nonces with spinning cooling fans versus a PoS Validator Beacon Cluster enforcing 66% attestation finality and slashing.",
      table: {
        caption: "Sybil-Resistance Consensus Trade-Offs (PoW vs PoS)",
        headers: ["Property", "Proof-of-Work (Bitcoin)", "Proof-of-Stake (Ethereum)"],
        rows: [
          ["Scarce Resource", "External electricity + SHA-256 ASIC silicon", "Internal bonded native capital (32 ETH / validator)"],
          ["Finality Type", "Probabilistic (6 blocks ≈ 60 min economic finality)", "Deterministic Casper FFG (~12.8 min / 2 epochs)"],
          ["Attack Penalty", "Wasted electricity & depreciated ASIC hardware", "Protocol-level Slashing burns attacker's staked ETH"],
          ["Energy Footprint", "High (~150 TWh/yr global thermodynamic anchor)", "Minimal (~99.95% lower after Ethereum's 2022 Merge)"],
        ],
      },
    },
    {
      id: "defi-amm-and-stablecoins",
      number: "8",
      title: "Smart Contracts, DeFi AMMs (x · y = k) & Stablecoin Settlement Rails",
      lead: "Beyond simple peer-to-peer transfers, programmable blockchains turn money into composable software—enabling 24/7 decentralized exchanges, lending vaults, and dollar-pegged stablecoins without brokers or clearinghouses.",
      paragraphs: [
        "Traditional stock exchanges rely on centralized Order Books matching buyers and sellers. On-chain Automated Market Makers (AMMs like Uniswap) replace order books with a deterministic Liquidity Pool holding reserves x (e.g., ETH) and y (e.g., USDC) governed by the Constant Product Invariant x · y = k. When Alice deposits Δx ETH into the pool, the smart contract automatically releases Δy USDC such that (x + Δx)(y - Δy) = k, pricing every trade algorithmically while distributing a 0.3% swap fee pro-rata to Liquidity Providers (LPs).",
        "Because native cryptocurrencies fluctuate in price, Stablecoins bridge crypto settlement rails to fiat units of account—either via 1:1 audited treasury reserves (USDC, USDT) or over-collateralized crypto vaults (DAI/USDS, locking $150+ of ETH to mint $100 of stablecoin with automated on-chain liquidation if collateral drops).",
      ],
      visualSlot: "currency-defi-amm",
      visualCaption: "FIG 5.7 — Interactive 3D DeFi AMM Liquidity Pool: watch the ETH and USDC reserve tanks rise and fall inversely along the constant-product curve x · y = k as traders swap.",
      equation: {
        name: "Constant Product AMM Pricing Formula (Uniswap v2)",
        latex: "x \\cdot y = k \\implies \\Delta y = \\frac{y \\cdot (0.997 \\cdot \\Delta x)}{x + (0.997 \\cdot \\Delta x)}",
        meaning: "Large swaps move further up the hyperbolic curve (price impact / slippage), ensuring the pool can never be completely drained of either asset.",
      },
    },
    {
      id: "account-abstraction-and-privacy",
      number: "9",
      title: "Next-Gen UX & Privacy: Account Abstraction (ERC-4337), Passkeys & Shielded Pools",
      lead: "Forcing mainstream users to guard 12-word paper seed phrases and pay gas in volatile native tokens has been crypto's biggest adoption barrier—Smart Contract Accounts and ZK Privacy Pools are fixing both.",
      paragraphs: [
        "Under Account Abstraction (ERC-4337 / RIP-7560), your wallet is no longer a raw ECDSA keypair—it is a programmable smart contract supporting FaceID/TouchID WebAuthn Passkeys (P-256 hardware enclave signing), Social Recovery Guardians (recovering a lost phone via 2-of-3 trusted friends), Session Keys (one-click gaming/trading without popups), and Paymasters that let apps sponsor gas fees or accept USDC for gas.",
        "On the privacy frontier, because public UTXO and Account ledgers expose every transfer permanently, cryptographic Privacy Pools (Zcash Halo2, Railgun, Privacy Pools) use Zero-Knowledge Proofs so users can prove their deposited coins came from a compliant, non-illicit set WITHOUT revealing which exact address sent or received the funds.",
      ],
      table: {
        caption: "Traditional EOA Wallets vs Smart Account Abstraction (ERC-4337)",
        headers: ["Capability", "Legacy EOA (MetaMask / BIP-39)", "Smart Account (ERC-4337 + Passkeys)"],
        rows: [
          ["Key Custody", "Single 12/24-word seed phrase (single point of failure)", "Device Secure Enclave Passkey + Social Recovery"],
          ["Gas Payment", "Must hold native ETH/SOL before first TX", "Paymasters sponsor gas or accept USDC/stablecoins"],
          ["Batching", "1 signature per action (Approve → Swap = 2 TXs)", "Atomic batching (Approve + Swap in 1 click)"],
          ["Spend Limits", "All-or-nothing unlimited key authority", "Daily caps, session keys, & multi-sig thresholds"],
        ],
      },
    },
    {
      id: "tokens-rwas-and-oracles",
      number: "10",
      title: "Token Standards (ERC-20 / NFTs), Real-World Assets & Decentralized Oracles",
      lead: "Smart-contract blockchains standardize fungible tokens, treasury bills, and digital collectibles—but because blockchains are deterministic sandboxes, they cannot call external HTTP APIs directly.",
      paragraphs: [
        "An ERC-20 token (like USDC or UNI) is simply a standardized smart-contract ledger mapping addresses to balances with `transfer()` and `approve()` functions, while ERC-721/1155 tokens track unique non-fungible deeds or Real-World Assets (tokenized T-bills, gold, equities) with programmable 24/7 atomic settlement.",
        "How does a DeFi lending protocol know the current USD price of ETH without trusting a single centralized API? Decentralized Oracle Networks (like Chainlink or Pyth) aggregate signed price feeds from dozens of independent institutional data providers and publish medianized updates on-chain—while on-chain Time-Weighted Average Prices (TWAPs) resist single-block flash-loan price manipulation.",
      ],
      table: {
        caption: "On-Chain Asset Standards & Price Oracle Models",
        headers: ["Standard / System", "Asset / Data Type", "Key Mechanism"],
        rows: [
          ["ERC-20 / SPL", "Fungible tokens & stablecoins", "Shared balance mapping + `transferFrom` composability"],
          ["ERC-721 / ERC-1155", "NFTs, deeds, RWA certificates", "Unique tokenID ownership + metadata URI"],
          ["Decentralized Oracles", "Off-chain FX, ETH/USD, Proof-of-Reserve", "Multi-node median aggregation + cryptographic signatures"],
          ["Uniswap v3 TWAP", "Manipulation-resistant on-chain price", "Geometric mean accumulator across multiple blocks"],
        ],
      },
    },
    {
      id: "institutional-custody-and-compliance",
      number: "11",
      title: "Institutional Custody Architecture, Proof-of-Reserves & On-Chain Forensics",
      lead: "Securing billions of dollars for ETFs, exchanges, and treasuries requires blending cold-storage cryptography, cryptographic Proof-of-Reserves, and real-time risk controls.",
      paragraphs: [
        "Exchanges and ETF custodians segregate funds into a 3-tier Hot/Warm/Cold architecture: <2% sits in automated Hot Wallets for instant withdrawals, ~8% in policy-gated Warm MPC Wallets with velocity limits, and >90% in geographically distributed, air-gapped Cold Multi-Sig HSM Vaults requiring M-of-N executive quorums and 24-hour timelocks.",
        "After high-profile centralized exchange collapses, leading custodians adopted Cryptographic Proof-of-Reserves (Merkle Sum Trees + ZK-SNARKs): every customer can independently verify their exact balance is included inside the exchange's total liability root AND matches on-chain signed cold-wallet holdings—without revealing individual customer identities.",
      ],
      callout: {
        kind: "origin",
        title: "Don't Trust, Verify — From Retail Wallets to Global ETFs",
        body: "Unlike opaque legacy balance sheets audited once a year, cryptographic Proof-of-Reserves + public blockchain ledgers allow solvency to be mathematically verified every single block in real time.",
      },
    },
  ],
  entities: [
    { id: "hdwallet", name: "HD Wallet (BIP-39/32)", role: "Key Manager", detail: "Turns a 12-word mnemonic into a tree of private keys and fresh receiving addresses—never stores coins.", badge: "m/84'/0'", tone: "primary" },
    { id: "utxo", name: "UTXO Vault", role: "Spendable Bills", detail: "Unspent Transaction Outputs act like indivisible digital banknotes locked to public key hashes.", badge: "UTXO Set", tone: "accent" },
    { id: "txbuilder", name: "TX Builder & Signer", role: "State Transition", detail: "Consumes Alice's 1.00 BTC UTXO, creates 0.65 BTC for Bob, 0.3498 BTC change for Alice, and 0.0002 BTC fee.", badge: "ECDSA Sig", tone: "primary" },
    { id: "feemarket", name: "Mempool Fee Market", role: "Priority Auction", detail: "Block space is scarce; transactions bid in sat/vB (or EIP-1559 priority gas) for fast inclusion.", badge: "sat/vB", tone: "neutral" },
    { id: "consensus", name: "PoW Miners / PoS Validators", role: "Sybil Defense & Ordering", detail: "PoW burns electrical work to find a valid nonce; PoS stakes bonded collateral with slashing penalties.", badge: "Consensus", tone: "accent" },
    { id: "coinbase", name: "Coinbase Issuance", role: "Monetary Policy", detail: "First TX in every block mints protocol-defined new coins + collects all transaction fees.", badge: "Block Reward", tone: "safe" },
    { id: "doublespend", name: "Double-Spend Attacker", role: "Conflict Threat", detail: "Tries to spend the same UTXO to two merchants; rejected because each UTXO can be marked spent only once.", badge: "Blocked", tone: "warn" },
  ],
  interactions: [
    { phase: "01 · Key Derive", actor: "HD Wallet", target: "Key Tree", artifact: "Mnemonic → Priv/Pub", detail: "2048-round PBKDF2 turns 12 words into a master seed, deriving isolated child keys for privacy." },
    { phase: "02 · Construct TX", actor: "Alice Wallet", target: "UTXO Set", artifact: "In: 1.00 → Out: 0.65 + 0.3498", detail: "Alice references an unspent input, sets Bob's lock script, routes leftover change back to herself, and leaves 0.0002 fee." },
    { phase: "03 · Sign & Bid", actor: "ECDSA Signer", target: "Mempool Auction", artifact: "scriptSig + Fee Bid", detail: "Alice signs the transaction digest; nodes verify OP_CHECKSIG and rank the TX by fee density." },
    { phase: "04 · Mine / Attest", actor: "Miners / Validators", target: "Consensus Block", artifact: "Sealed Block + Reward", detail: "Block producer includes top-fee TXs, appends Coinbase reward, and broadcasts the sealed block." },
    { phase: "05 · Final Settle", actor: "All Full Nodes", target: "Bob's Wallet", artifact: "UTXO Spent → New UTXO", detail: "Old UTXO is deleted from the active UTXO set; Bob's new 0.65 BTC UTXO becomes spendable." },
  ],
  equations: [
    { name: "UTXO Value Conservation", latex: "\\sum_{i} v_{\\text{in},i} = \\sum_{j} v_{\\text{out},j} + \\text{Fee}_{\\text{miner}}, \\qquad \\text{Fee} \\ge 0", meaning: "A transaction cannot create coins out of thin air; the implicit difference between inputs and outputs pays the block producer." },
    { name: "Bitcoin Geometric Supply Cap", latex: "\\text{Supply}_{\\max} = \\sum_{k=0}^{32} 210{,}000 \\times \\left\\lfloor \\frac{50 \\times 10^8}{2^k} \\right\\rfloor \\approx 21{,}000{,}000\\text{ BTC}", meaning: "Block subsidy halves every 210,000 blocks, creating an asymptotically fixed monetary schedule." },
    { name: "Proof-of-Work Difficulty Target", latex: "\\text{SHA256}^2(\\text{Header}) < T_{\\text{target}}, \\qquad T_{\\text{new}} = T_{\\text{old}} \\cdot \\frac{\\Delta t_{2016}}{2016 \\times 10\\text{ min}}", meaning: "Every 2,016 blocks, the network self-adjusts difficulty so average block time stays near 10 minutes." },
  ],
  threats: [
    { attack: "Double-Spending Attack", mechanism: "Sending the same UTXO to a merchant and simultaneously to oneself in a competing TX.", defense: "Global UTXO uniqueness rule + waiting 1–6 block confirmations for economic finality." },
    { attack: "51% Majority / Reorg Attack", mechanism: "Controlling >50% of hashpower (PoW) or >33%/66% stake (PoS) to censor or reorganize recent blocks.", defense: "Massive distributed hashpower/stake cost, PoS slashing burns attacker capital, and social checkpointing." },
    { attack: "Seed Phrase / Private Key Theft", mechanism: "Phishing or malware stealing the 12-word BIP-39 mnemonic—irreversible because there is no bank.", defense: "Air-gapped hardware wallets, multi-sig vaults (2-of-3), and BIP-39 passphrase hardening." },
  ],
  seeAlso: [
    { targetId: "crypto-blockchain", label: "Blockchain Architecture", reason: "Dive deeper into Merkle trees, P2P gossip, and SPV light-client proofs." },
    { targetId: "crypto-asymmetric", label: "Asymmetric Encryption & Decryption", reason: "See the secp256k1 elliptic curve arithmetic behind wallet keys and signatures." },
  ],
  realWorldUses: ["Bitcoin (PoW + UTXO)", "Ethereum (PoS + EVM Accounts)", "Lightning Network (L2 Payment Channels)", "Stablecoin Settlement Rails", "Hardware Multi-Sig Custody"],
}
