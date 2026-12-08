import type { CryptoLesson } from "./types"

export const WIKI_BLOCKCHAIN: CryptoLesson = {
  id: "crypto-blockchain",
  name: "Blockchain Architecture",
  shortName: "Blockchain",
  family: "Distributed Ledgers",
  tagline:
    "How hash-linked headers, binary Merkle trees, permissionless P2P gossip networks, and consensus fork-choice rules create an append-only ledger with zero central administrator.",
  summary:
    "A blockchain is a replicated state machine whose history is sealed by cryptographic hash pointers instead of a trusted database owner. By combining Haber & Stornetta's 1991 hash-chained timestamping, Ralph Merkle's 1979 hash trees, and Satoshi Nakamoto's 2008 Sybil-resistant consensus, thousands of mutually distrusting computers independently converge on the exact same ordered history.",
  attackLabel: "Tamper Block #1042",
  attackDescription:
    "Mutate 1 transaction byte inside Block #1042; watch the Merkle Root change, breaking Block #1042's hash and triggering a cascading red mismatch across Blocks #1043 and #1044!",
  infobox: [
    { label: "Origin & Lineage", value: "Merkle Trees (1979) · Haber & Stornetta (1991) · Nakamoto (2008)" },
    { label: "Core Data Structure", value: "Linked list of 80-byte headers + binary Merkle transaction trees" },
    { label: "Network Topology", value: "Unstructured P2P Gossip Mesh (Full, Archive, & SPV Light Nodes)" },
    { label: "Inclusion Proof Cost", value: "O(log₂ N) hashes (11 hashes prove 1 TX in 2,048 TXs)" },
    { label: "Consensus Families", value: "Nakamoto PoW (Heaviest Work) · PoS (LMD-GHOST + Casper FFG)" },
  ],
  keyMetrics: [
    { label: "Header Size", value: "80 bytes", note: "version, prevHash, merkleRoot, time, bits, nonce" },
    { label: "Merkle Proof", value: "O(log₂ N)", note: "Verify 1 TX without full block download" },
    { label: "Tamper Cost", value: "Re-mine All", note: "Cascading hash avalanche breaks chain" },
  ],
  sections: [
    {
      id: "origin-and-why",
      number: "1",
      title: "Origin: From Timestamped Hash Chains (1991) to Decentralized Consensus (2008)",
      lead: "The blockchain data structure actually predates Bitcoin by 17 years. In 1991, Stuart Haber and W. Scott Stornetta invented a cryptographically secured chain of hash-linked blocks to timestamp digital documents so nobody could backdate or alter records.",
      paragraphs: [
        "In 1992, they added Ralph Merkle's 1979 binary hash trees so thousands of documents could be compressed into a single 32-byte Merkle Root inside each block header—even publishing the weekly root hash in the New York Times classifieds! Yet one giant problem remained: WHO gets to decide which block comes next when there is no central newspaper or database administrator?",
        "In a traditional distributed database (like Paxos or Raft inside a single company), the set of voting servers is fixed and known. On the open Internet, anyone can spin up 100,000 fake virtual machines (a Sybil attack) to outvote honest peers. In October 2008, Satoshi Nakamoto solved open-membership consensus by coupling hash-chained blocks with Adam Back's Hashcash Proof-of-Work: to propose a block, a producer must expend verifiable external resource (electricity in PoW, or bonded slashable capital in PoS), and all peers independently follow the heaviest valid chain.",
      ],
      visualSlot: "blockchain-consensus",
      visualCaption: "FIG 4.0 — Centralized single-admin database rewrite vs independent multi-peer consensus validation.",
      callout: {
        kind: "origin",
        title: "Why Not Just Use PostgreSQL or Git?",
        body: "Git actually IS a Merkle-DAG hash chain—every commit hashes its parent! The difference is governance: on GitHub, whoever has admin rights can force-push and rewrite history. A public blockchain adds decentralized P2P gossip and economic consensus so NO single admin, bank, or government can unilaterally rewrite finalized blocks.",
      },
      links: [
        { targetId: "crypto-foundations", label: "Cryptography in General", reason: "Review SHA-256 collision resistance and the 50% avalanche effect that makes blocks tamper-evident." },
      ],
    },
    {
      id: "p2p-gossip-and-chain",
      number: "2",
      title: "Multi-Entity P2P Gossip Network, Fork Resolution & Hash-Linked Chain",
      lead: "A blockchain has no 'master server'. Instead, thousands of independent peers—Full Nodes, Archive Nodes, Block Producers (Miners/Validators), and SPV Light Clients—constantly gossip unconfirmed transactions and newly sealed blocks across an unstructured mesh.",
      paragraphs: [
        "When users sign transactions, they land in each peer's local Mempool (RAM staging queue) ranked by fee density. Competing block producers assemble candidate blocks and race to seal a valid header. As soon as Miner A seals Block #1044, it broadcasts the block to its 8–12 immediate neighbors; each peer independently re-executes EVERY signature and rule (zero trust in Miner A!) before relaying it onward—reaching 95% of the globe in under 2 seconds.",
        "What if Miner A and Miner B both seal valid blocks at the exact same millisecond? A temporary Fork occurs (Branch A: #1043 and Branch B: #1043'). Peers temporarily hold both tips until the very next block (#1044) extends Branch A, making Branch A the heaviest cumulative chain. Every honest peer automatically adopts Branch A, and transactions exclusive to orphaned Branch B return cleanly to the Mempool.",
      ],
      visualSlot: "blockchain-macro",
      visualCaption: "FIG 4.1 — Twelve interacting entities: Wallets, Mempool, 6-Node P2P Gossip Mesh, Fork Resolution, and Hash-Linked Chain. Toggle 'Tamper Block #1042' above to watch the red hash-mismatch avalanche.",
    },
    {
      id: "merkle-tree-and-header",
      number: "3",
      title: "Minute Details: Merkle Tree Pairwise Folding & 80-Byte Block Header Grinding",
      lead: "Inside every block, thousands of transactions are folded bottom-up into a single 32-byte Merkle Root, which is then packed into a tiny 80-byte Block Header alongside prevHash, timestamp, difficulty bits, and a 32-bit Nonce.",
      paragraphs: [
        "Why doesn't the Block Header just hash all transactions concatenated in one flat list? Because a flat hash would force a phone wallet to download all 2–4 MB of every block just to verify ONE payment. A binary Merkle Tree hashes pairs of leaves (H01 = SHA256(TX0 ∥ TX1), H23 = SHA256(TX2 ∥ TX3)) recursively up to one 32-byte Merkle Root. Because SHA-256 avalanches, mutating even 1 satoshi in TX1 mutates H01, which mutates the Merkle Root, which mutates the Block Header hash!",
        "To seal a Proof-of-Work block, miners take those exact 80 bytes and increment the 32-bit Nonce (plus an extraNonce inside the coinbase transaction) billions of times per second until double-SHA256(Header) falls numerically below the network's Difficulty Target (producing a hash starting with many leading zeros, e.g., 00000000000000000004f1e...). Finding such a hash is pure brute-force work, yet any laptop can verify it with ONE single SHA-256 call in microseconds.",
      ],
      visualSlot: "blockchain-merkle",
      visualCaption: "FIG 4.2 — Live binary Merkle tree folding TX0..TX3 into the 32-byte Merkle Root, feeding the 80-byte Block Header with a live ticking Nonce searching for leading zeros.",
      equation: {
        name: "Block Header Hash Linkage & Binary Merkle Recursion",
        latex: "\\text{Hash}_k = \\text{SHA256}^2\\!(\\text{Ver} \\parallel \\text{Hash}_{k-1} \\parallel \\text{MerkleRoot}_k \\parallel t_k \\parallel \\text{Bits} \\parallel \\text{Nonce}_k) < T_{\\text{target}}",
        meaning: "Because Hash_k embeds Hash_{k-1}, altering Block #1042 invalidates #1042, #1043, #1044, and every future block.",
      },
    },
    {
      id: "spv-light-clients",
      number: "4",
      title: "Minute Details: SPV Light Clients & Logarithmic Merkle Inclusion Proofs",
      lead: "How can a mobile wallet with 50 MB of storage cryptographically verify a payment on a 600 GB blockchain without trusting a centralized server?",
      paragraphs: [
        "Through Simplified Payment Verification (SPV), introduced in Section 8 of the Bitcoin whitepaper. A light client downloads ONLY the chain of 80-byte Block Headers (~80 MB for 15+ years of Bitcoin!). To verify that TX0 is truly included in Block #1044 (which contains 2,048 transactions), the light client asks any untrusted Full Node for a Merkle Inclusion Proof—just the log₂(2048) = 11 sibling hashes along the path from TX0 to the root.",
        "The light client hashes TX0 with sibling H(TX1) → H01, hashes H01 with sibling H23 → H0123, and compares the final computed root against the trusted Merkle Root inside its locally stored 80-byte header. Even if the Full Node is completely malicious, it CANNOT forge a valid Merkle branch without breaking SHA-256 collision resistance!",
      ],
      visualSlot: "blockchain-spv",
      visualCaption: "FIG 4.3 — Animated SPV Light Client verifying TX0 against an 80-byte header using only 2 sibling hashes (H1 and H23) supplied by an untrusted Full Node.",
      table: {
        caption: "Node Roles & Consensus Tradeoffs Across Blockchain Architectures",
        headers: ["Node / Consensus Type", "Storage Required", "Trust Model", "Finality Mechanism"],
        rows: [
          ["Full Validating Node", "~600 GB (or 10 GB pruned)", "Zero trust — verifies every TX & sig", "Enforces all consensus rules independently"],
          ["Archive Node", "15–20 TB+", "Zero trust + full historical state", "Serves RPC queries for any past block height"],
          ["SPV / Light Client", "~80 MB (headers only)", "Trusts honest majority + Merkle math", "O(log₂ N) sibling-branch verification"],
          ["Nakamoto PoW", "Energy / ASIC work", "Probabilistic (6 blocks ≈ 1 hr)", "Reorg probability decays as (q/p)^z"],
          ["BFT Proof-of-Stake", "Bonded capital (32 ETH)", "Deterministic (2/3 supermajority)", "Economic finality (~12.8 min) + slashing"],
        ],
      },
    },
    {
      id: "finality-and-limitations",
      number: "5",
      title: "The Blockchain Trilemma, Finality & Layer-2 Scaling",
      lead: "Public blockchains are intentionally redundant—every Full Node re-executes every transaction—which trades raw single-machine throughput for censorship resistance and verifiability.",
      paragraphs: [
        "This creates the Blockchain Trilemma: balancing Decentralization (low hardware bar for Full Nodes), Security (high attack cost), and Scalability (transactions per second). Rather than bloating base-layer blocks until only data centers can run nodes, modern ecosystems scale via Layer-2 architectures: Payment Channels (Bitcoin Lightning Network) and Cryptographic Rollups (Optimistic & Zero-Knowledge Rollups on Ethereum) that execute thousands of transactions off-chain and post compact cryptographic validity proofs back to the base blockchain.",
      ],
      links: [
        { targetId: "crypto-cryptocurrency", label: "How Cryptocurrencies Work", reason: "Now layer digital money, HD wallets, UTXOs, fee markets, and halving economics on top of this blockchain!" },
      ],
    },
    {
      id: "layer2-rollups",
      number: "6",
      title: "Scaling Beyond L1: Layer-2 Rollups (ZK-SNARKs vs Optimistic Proofs)",
      lead: "Base-layer blockchains purposely limit block size so ordinary laptops can run Full Nodes (~7–30 TPS). Layer-2 Rollups unlock 10,000+ TPS while inheriting 100% of Layer-1's cryptographic security.",
      paragraphs: [
        "A Rollup moves transaction execution off-chain to a high-speed Sequencer, batches 1,000+ transactions together, compresses the state deltas into cheap EIP-4844 Data Blobs on Layer 1, and proves correctness in one of two ways: Optimistic Rollups assume batches are valid unless any watcher submits a Fraud Proof within a 7-day challenge window, whereas Zero-Knowledge (ZK) Rollups attach a tiny ~256-byte mathematical ZK-SNARK/STARK Validity Proof that Layer 1 verifies in milliseconds for instant cryptographic finality.",
      ],
      visualSlot: "blockchain-l2",
      visualCaption: "FIG 4.4 — Animated Layer-2 Rollup pipeline batching 1,000 off-chain transactions into compressed EIP-4844 blobs + a compact ZK validity proof settled on Layer 1.",
    },
    {
      id: "data-availability-and-mev",
      number: "7",
      title: "Data Availability (EIP-4844 Blobs), Rollup Sequencers & MEV Mitigation",
      lead: "Posting raw transaction calldata on Layer 1 was the #1 bottleneck for Layer-2 fees—until EIP-4844 (Proto-Danksharding) introduced temporary KZG-committed Data Blobs.",
      paragraphs: [
        "Instead of permanently bloating every Full Node's hard drive forever, EIP-4844 lets Rollup Sequencers attach 128 KB Data Blobs that are pruned after ~18 days once Layer-1 finality is locked in, cutting L2 transaction fees by 10×–100× while preserving cryptographic KZG polynomial commitments.",
        "Meanwhile, because public mempools reveal pending DEX swaps before inclusion, Maximal Extractable Value (MEV) searchers can reorder or sandwich user transactions. Modern blockchains mitigate MEV centralization through Proposer-Builder Separation (PBS) and encrypted mempools so block proposers commit to orderings without peeking at payloads.",
      ],
      visualSlot: "blockchain-mev",
      visualCaption: "FIG 4.5 — Interactive 3D Layer-2 Rollup Sequencer batching user transactions through a ZK Validity Prover onto Layer-1 Data Availability blob blocks.",
    },
    {
      id: "bridges-and-interoperability",
      number: "8",
      title: "Cross-Chain Bridges, State Bloat & Light-Client Interoperability",
      lead: "Blockchains are isolated deterministic islands—Ethereum cannot natively see Bitcoin's UTXO set. Moving assets across chains requires a Bridge, historically the #1 target of billion-dollar Web3 exploits.",
      paragraphs: [
        "Early cross-chain bridges relied on a small trusted Multi-Sig committee (e.g., 5-of-9 signers) holding locked ETH on Chain A and minting wrapped tokens on Chain B. If hackers compromised 5 of those 9 keys (as in the $625M Ronin and $320M Wormhole hacks), they minted infinite unbacked tokens out of thin air.",
        "Modern Trust-Minimized Bridges replace multi-sig committees with On-Chain Light Clients and ZK Consensus Proofs (e.g., IBC in Cosmos, ZK-Sync/Succinct SP1): a smart contract on Chain B directly verifies a succinct ZK-SNARK proving that ≥67% of Chain A's validators signed a block header containing the lock transaction—reducing bridge trust to pure mathematics.",
      ],
      table: {
        caption: "Cross-Chain Bridge Security Architectures",
        headers: ["Bridge Type", "Verification Mechanism", "Trust Assumption", "Security Level"],
        rows: [
          ["Custodial Multi-Sig", "5-of-9 external committee signs mints", "Honest majority of keyholders", "Low (frequent $100M+ exploit target)"],
          ["Optimistic Bridge", "Watchers challenge fraudulent relays in window", "At least 1 honest online watcher", "Medium-High (slower finality)"],
          ["ZK Light-Client Bridge", "Smart contract verifies ZK proof of Chain A consensus", "Only Chain A + Chain B consensus math", "Highest (trust-minimized)"],
        ],
      },
    },
    {
      id: "state-tries-and-verkle",
      number: "9",
      title: "State Storage Under the Hood: UTXO Sets, Merkle Patricia Tries & Verkle Trees",
      lead: "Storing 200+ million accounts and smart-contract storage slots so any node can prove any single balance in milliseconds requires specialized authenticated tree structures.",
      paragraphs: [
        "Bitcoin keeps state lean with a flat LevelDB UTXO Set (~10 GB) of unspent coin outputs. Ethereum, because smart contracts maintain arbitrary key-value storage, organizes global state into a 16-way Modified Merkle Patricia Trie (MPT) whose single 32-byte `stateRoot` lives inside every block header.",
        "However, proving a single leaf in a 16-way MPT requires shipping all 15 sibling hashes at every tree level (~3–4 KB per proof), making 'stateless clients' too bandwidth-heavy. Upcoming Verkle Trees replace SHA-256 hashes with Vector Commitments (polynomial Pedersen/KZG commitments) across a wide 256-way branching factor—shrinking state proofs by >20× (to ~150 bytes) so lightweight validators can verify blocks without storing a terabyte of disk state!",
      ],
      table: {
        caption: "Authenticated Blockchain State Data Structures",
        headers: ["Structure", "Branching", "Proof Size", "Used By"],
        rows: [
          ["UTXO Set + Binary Merkle", "2-way", "~350 bytes (TX only)", "Bitcoin, Litecoin, Cardano"],
          ["Merkle Patricia Trie (MPT)", "16-way", "~3–4 KB per slot", "Ethereum (current), Polygon, BSC"],
          ["Verkle Tree (Vector Comm.)", "256-way", "~150 bytes!", "Ethereum Stateless Client roadmap"],
        ],
      },
    },
    {
      id: "p2p-resilience-and-eclipse",
      number: "10",
      title: "Network-Layer Resilience: Eclipse Attacks, Compact Blocks & Censorship Resistance",
      lead: "Consensus math assumes honest nodes can actually hear each other—if an attacker surrounds your node with fake peers, they can feed you a fabricated reality without owning 51% of hashpower.",
      paragraphs: [
        "In an Eclipse Attack, an adversary monopolizes all 8–12 outbound TCP connections of a victim Full Node, isolating it from the true P2P gossip mesh to trick a merchant into accepting a double-spent 0-conf or short-fork payment. Bitcoin Core defends against eclipse attacks by bucketing peer IP addresses across /16 subnets, maintaining anchor connections across restarts, and rotating feeler connections continuously.",
        "To keep global block propagation under 500 milliseconds (preventing accidental forks and miner centralization), BIP-152 Compact Block Relay sends only 6-byte short TXIDs instead of full 2 MB blocks—because receiving peers ALREADY have 99% of those transactions sitting in their local Mempool, cutting propagation bandwidth by >95%!",
      ],
      callout: {
        kind: "detail",
        title: "Why Running Your Own Full Node Matters",
        body: "A Full Node never trusts miners, exchanges, or wallet providers—it independently re-executes every signature, UTXO rule, and 21M issuance cap from Genesis. Even if 99% of miners colluded to print extra coins, your laptop Full Node would silently reject their invalid blocks.",
      },
    },
  ],
  entities: [
    { id: "mempool", name: "Global Mempool", role: "Pending TX Staging", detail: "Unconfirmed transactions wait in each peer's RAM sorted by fee rate before block inclusion.", badge: "Queue", tone: "neutral" },
    { id: "merkle", name: "Merkle Tree Engine", role: "TX Commitment", detail: "Hashes pairs of transactions recursively into one 32-byte Merkle Root stored in the header.", badge: "O(log N)", tone: "accent" },
    { id: "producers", name: "Miners / Validators", role: "Block Producers", detail: "Assemble valid TX batches, compute Merkle roots, and race to seal the next valid block header.", badge: "Producers", tone: "primary" },
    { id: "p2p", name: "P2P Gossip Mesh", role: "Block Propagation", detail: "Full nodes independently validate every rule and relay valid blocks hop-by-hop across continents.", badge: "Gossip", tone: "primary" },
    { id: "spv", name: "SPV Light Client", role: "Header-Only Verifier", detail: "Downloads only 80-byte headers and verifies inclusion via logarithmic Merkle branch proofs.", badge: "Light Node", tone: "safe" },
    { id: "fork", name: "Temporary Fork", role: "Orphan Branch", detail: "When two producers seal simultaneously, the network converges on the heaviest/longest valid chain.", badge: "Fork Rule", tone: "warn" },
    { id: "ledger", name: "Canonical Chain", role: "Immutable History", detail: "Every block embeds H(Header_{n-1}); depth increases confirmation finality exponentially.", badge: "Finalized", tone: "safe" },
  ],
  interactions: [
    { phase: "01 · Broadcast", actor: "Wallets", target: "Mempool & P2P Peers", artifact: "Signed TXs", detail: "Peers validate syntax and signatures, then gossip valid transactions across the mesh." },
    { phase: "02 · Merkle Fold", actor: "Block Producer", target: "Merkle Tree", artifact: "32-byte Merkle Root", detail: "Transactions hash pairwise bottom-up; changing 1 byte in TX1 completely mutates the root." },
    { phase: "03 · Header Seal", actor: "Miner / Validator", target: "Block Header", artifact: "H(Header) < Target", detail: "Producer binds prevHash + merkleRoot + timestamp and grinds Nonce (or collects PoS attestations)." },
    { phase: "04 · Gossip & Verify", actor: "Full Nodes", target: "Global P2P Mesh", artifact: "Independent Audit", detail: "Every full node re-verifies every TX and header hash—zero trust in the block producer." },
    { phase: "05 · SPV & Chain", actor: "All Peers & Phones", target: "Canonical Chain", artifact: "Heaviest Chain + Proofs", detail: "Forks resolve to heaviest work; light clients verify inclusion with O(log₂ N) Merkle proofs." },
  ],
  equations: [
    { name: "Cryptographic Hash Linkage", latex: "\\text{Hash}_k = \\text{SHA256}^2\\!\\big(\\text{Version} \\parallel \\text{Hash}_{k-1} \\parallel \\text{MerkleRoot}_k \\parallel t_k \\parallel \\text{Bits} \\parallel \\text{Nonce}_k\\big)", meaning: "Each block's identity depends recursively on every preceding block back to the Genesis Block." },
    { name: "Binary Merkle Tree Node", latex: "H_{i,j} = \\text{SHA256}\\!\\big(H_{2i, j-1} \\parallel H_{2i+1, j-1}\\big), \\qquad \\text{Proof Length} = \\lceil \\log_2 N \\rceil", meaning: "Allows light clients to verify transaction inclusion without downloading full block bodies." },
    { name: "Probabilistic Finality (Nakamoto)", latex: "P_{\\text{reorg}}(z) \\approx \\left(\\frac{q}{p}\\right)^z \\quad \\text{for } q < p \\;\\; (p + q = 1)", meaning: "With honest hashpower p > attacker q, the probability of rewriting z confirmations decays exponentially." },
  ],
  threats: [
    { attack: "Historical Ledger Tampering", mechanism: "Editing an old confirmed transaction in Block #1042.", defense: "Hash linkage breaks #1042→#1043→#1044 instantly; honest peers reject any invalid hash chain." },
    { attack: "Eclipse & Sybil Attacks", mechanism: "Spinning up thousands of fake peers to isolate a victim node's view of the chain.", defense: "PoW/PoS Sybil resistance + diverse outbound peer buckets across distinct ASN subnets." },
    { attack: "Chain Split / Temporary Fork", mechanism: "Two honest miners find valid blocks within milliseconds of each other.", defense: "Nakamoto heaviest-work rule (or LMD-GHOST + Casper FFG finality) resolves forks deterministically." },
  ],
  seeAlso: [
    { targetId: "crypto-cryptocurrency", label: "How Cryptocurrencies Work", reason: "Explore UTXOs, HD wallets, Bitcoin Script, mining rewards, and halving economics." },
    { targetId: "crypto-foundations", label: "Cryptography in General", reason: "See the SHA-256 avalanche effect that secures Merkle roots and block headers." },
  ],
  realWorldUses: ["Bitcoin Settlement Ledger", "Ethereum State Machine", "Certificate Transparency Merkle Logs", "Supply-Chain Provenance", "Rollup Data Availability Layers"],
}
