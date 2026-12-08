import type { CryptoLesson } from "./types"

export const WIKI_POST_QUANTUM: CryptoLesson = {
  id: "crypto-post-quantum",
  name: "Post-Quantum & AI Threats in Cryptography",
  shortName: "Post-Quantum & AI",
  family: "Quantum & AI Security",
  tagline:
    "How fault-tolerant quantum computing and AI acceleration reshape the entire field of cryptography—from RSA, ECC, and Diffie-Hellman to AES, SHA-256, TLS, and blockchains—and why global migration to NIST PQC is underway now.",
  summary:
    "Quantum computing and modern AI do not threaten all cryptography equally: Shor's algorithm collapses every periodic public-key scheme (RSA, ECC, Diffie-Hellman, ECDSA, Ed25519), while Grover's algorithm only halves symmetric and hash key bits (leaving AES-256 and SHA-256 resilient). Using RSA-2048 as the headline example, this page explains how AI error-correction decoders, neural side-channel attacks, and Harvest-Now-Decrypt-Later archives accelerate the urgency of migrating the entire Internet to NIST FIPS 203/204/205.",
  attackLabel: "Launch Q-Day (Shor + HNDL)",
  attackDescription:
    "Activate Harvest-Now-Decrypt-Later + Shor's Quantum Processor: watch archived Legacy RSA-2048 traffic collapse while Hybrid X25519 + ML-KEM-768 stays mathematically impenetrable!",
  infobox: [
    { label: "Quantum Threat", value: "Shor's Algorithm (1994) — breaks RSA, DH, ECDSA, Ed25519" },
    { label: "2025 Qubit Estimate", value: "< 1,000,000 noisy physical qubits for RSA-2048 (Gidney 2025)" },
    { label: "AI Acceleration Vectors", value: "AI QEC decoders (AlphaQubit), neural side-channels, HNDL targeting" },
    { label: "NIST Standards (2024)", value: "FIPS 203 (ML-KEM) · FIPS 204 (ML-DSA) · FIPS 205 (SLH-DSA)" },
    { label: "Migration Deadlines", value: "Deprecate RSA/ECC by 2030 · Full Disallow by 2035 (NIST IR 8547)" },
  ],
  keyMetrics: [
    { label: "RSA-2048 Estimate", value: "< 1M Qubits", note: "20× drop from 20M (2019 → 2025)" },
    { label: "NIST Deadline", value: "2030 / 2035", note: "Deprecate 2030 · Disallow 2035" },
    { label: "AES-256 vs Grover", value: "128-bit Safe", note: "Symmetric survives; RSA/ECC breaks" },
  ],
  sections: [
    {
      id: "why-the-alarm-now",
      number: "1",
      title: "Why Security Agencies Are Sounding the Alarm Now: Quantum + AI Convergence",
      lead: "A common misconception is that we can wait until a giant quantum computer appears before replacing RSA. In reality, two forces make the threat urgent TODAY: 'Harvest Now, Decrypt Later' (HNDL) and rapid AI-driven acceleration.",
      paragraphs: [
        "First, if an adversary records your RSA-encrypted medical records, trade secrets, or diplomatic cables today, they only need to store the ciphertext until fault-tolerant quantum hardware arrives ('Q-Day') to decrypt everything retroactively. In May 2025, Google Quantum AI researcher Craig Gidney published a landmark paper showing RSA-2048 could be factored with under 1 million noisy physical qubits in under a week—a 20× reduction from his own 2019 estimate of 20 million qubits.",
        "Second, how does AI factor into breaking modern cryptography? Classical AI models (like LLMs) do NOT magically factor RSA primes or invert SHA-256 on GPUs. Instead, AI accelerates threats across the entire field in four concrete ways: (1) Deep-learning Quantum Error Correction (QEC) decoders like Google's AlphaQubit stabilize noisy qubits faster, pulling Q-Day years closer; (2) Neural side-channel attacks extract RSA, ECC, and even AES keys from hardware EM/power waveforms in far fewer traces; (3) Automated AI code-auditing agents uncover subtle padding, nonce, and RNG implementation flaws at scale; and (4) AI traffic classifiers prioritize high-value TLS/VPN streams for Harvest-Now-Decrypt-Later archiving.",
      ],
      visualSlot: "pqc-ai-vectors",
      visualCaption: "FIG 6.0 — Four real-world ways AI accelerates cryptographic attacks across quantum decoding, hardware side-channels, code audits, and HNDL traffic classification.",
      callout: {
        kind: "warning",
        title: "Mosca's Theorem: X + Y > Z",
        body: "Cryptographer Michele Mosca proved a simple migration inequality: if your data must remain secret for X years, and migrating your infrastructure to Post-Quantum takes Y years, while Q-Day arrives in Z years—then whenever X + Y > Z, you are ALREADY too late to wait.",
      },
      links: [
        { targetId: "crypto-asymmetric", label: "Asymmetric Encryption (RSA & ECC)", reason: "Review the exact RSA and Elliptic Curve trapdoors that Shor's algorithm collapses." },
      ],
    },
    {
      id: "hndl-vs-hybrid-pqc",
      number: "2",
      title: "Multi-Entity Threat Architecture: Harvest-Now-Decrypt-Later vs Hybrid PQC",
      lead: "Compare two live encrypted channels crossing the same hostile Internet: a Legacy RSA-2048 handshake versus a modern Hybrid Post-Quantum (X25519 + ML-KEM-768) TLS 1.3 handshake.",
      paragraphs: [
        "On the top Legacy RSA track, an AI Traffic Classifier passively identifies high-value TLS/VPN streams and archives them into a petabyte Harvest-Now-Decrypt-Later (HNDL) Vault. Years later, those archived handshakes are fed into an AI-decoded Fault-Tolerant Quantum Computer running Shor's algorithm, recovering the RSA private key and decrypting every historical packet.",
        "On the bottom Hybrid PQC track (already deployed by Chrome, Cloudflare, Apple iMessage PQ3, and Signal PQXDH), Alice and Bob combine TWO independent key exchanges—classical X25519 AND lattice-based ML-KEM-768 (Kyber)—through a KDF into one AES-256-GCM session key. Even if a quantum computer breaks X25519 OR a future math breakthrough weakens ML-KEM, the session stays completely secure unless BOTH are broken simultaneously.",
      ],
      visualSlot: "pqc-macro",
      visualCaption: "FIG 6.1 — Ten entities comparing Legacy RSA-2048 under HNDL + AI QEC + Shor's attack against Hybrid X25519 + ML-KEM-768 defense. Toggle 'Launch Q-Day' above to see Legacy RSA break while Hybrid PQC holds.",
    },
    {
      id: "shor-vs-grover",
      number: "3",
      title: "Minute Details: How Shor's Quantum Circuit Breaks RSA (And Why AES-256 Survives)",
      lead: "Why does a quantum computer obliterate RSA-2048 and ECC-256, yet barely dent AES-256 or SHA-256? The answer lies in Hidden Periodicity vs Unstructured Search.",
      paragraphs: [
        "Both RSA factoring and Elliptic Curve Discrete Logarithms can be reduced to Period Finding: finding the smallest r such that f(x) = a^x mod N repeats (f(x + r) = f(x)). Shor's algorithm loads ALL exponentially many inputs x into a quantum superposition simultaneously, computes a^x mod N in parallel, and applies the Quantum Fourier Transform (QFT). Constructive interference cancels out wrong answers and spikes sharply at integer multiples of 1/r! Once period r is measured, Euclid's algorithm computes gcd(a^(r/2) ± 1, N) to instantly reveal secret primes p and q.",
        "By contrast, symmetric ciphers (AES-256) and hashes (SHA-256) have NO periodic algebraic structure for QFT to resonate with. The best quantum attack is Lov Grover's unstructured search (1996), which only gives a quadratic square-root speedup: reducing AES-256 from 2²⁵⁶ to 2¹²⁸ quantum steps—still astronomically impossible to brute-force!",
      ],
      visualSlot: "pqc-shor",
      visualCaption: "FIG 6.2 — Animated Shor's Quantum Period-Finding circuit (Superposition → Modular Exponentiation → QFT Interference Spikes → Prime Factors p, q) vs why LWE lattices destroy periodicity with noise.",
      equation: {
        name: "Shor's Period-Finding Reduction & Grover's Quadratic Bound",
        latex: "a^r \\equiv 1 \\pmod{N} \\implies \\gcd\\!\\big(a^{r/2} \\pm 1,\\, N\\big) \\in \\{p, q\\}, \\qquad \\text{Grover(AES-256)} = O\\!\\left(\\sqrt{2^{256}}\\right) = O(2^{128})",
        meaning: "Shor's QFT breaks RSA/ECC in O((log N)³) polynomial time; Grover only halves symmetric key bits, leaving AES-256 quantum-safe.",
      },
      links: [
        { targetId: "crypto-symmetric", label: "Symmetric Encryption (AES-256-GCM)", reason: "See why AES-256's non-linear S-Box & 14 rounds remain secure against quantum Grover search." },
      ],
    },
    {
      id: "lattice-lwe-and-migration",
      number: "4",
      title: "Post-Quantum Lattices (ML-KEM / LWE) & The 2024–2035 Global Migration Roadmap",
      lead: "To replace RSA and ECC, NIST ran an 8-year global competition (2016–2024) and standardized algorithms built on High-Dimensional Lattices (Module Learning With Errors) and Stateless Hash Trees—problems with NO periodic shortcut for Shor's algorithm.",
      paragraphs: [
        "Imagine solving a system of 768 linear equations A·s = b (mod q) in 768-dimensional space. Without noise, Gaussian elimination solves it in milliseconds. Now add a tiny random error vector e to every equation: b = A·s + e (mod q). That tiny noise 'e' destroys linear elimination AND destroys quantum Fourier periodicity—turning recovery of secret s into finding the closest lattice point in 768 dimensions, believed hard for BOTH classical supercomputers and quantum computers!",
        "In August 2024, NIST published the first three Post-Quantum standards: FIPS 203 (ML-KEM / Kyber) for key exchange, FIPS 204 (ML-DSA / Dilithium) for lattice digital signatures, and FIPS 205 (SLH-DSA / SPHINCS+) for conservative hash-only signatures. NIST IR 8547 and NSA CNSA 2.0 direct organizations to inventory all RSA/ECC keys now, deploy crypto-agility and hybrid KEMs immediately, deprecate RSA-2048/ECC-256 by 2030, and completely disallow them by 2035.",
      ],
      visualSlot: "pqc-timeline",
      visualCaption: "FIG 6.3 — Animated 2024–2035 Global PQC Migration Roadmap paired with Gidney's 20× physical-qubit reduction curve (20M → <1M qubits) for breaking RSA-2048.",
      table: {
        caption: "NIST Post-Quantum Standards (2024–2025) vs Legacy RSA/ECC",
        headers: ["Standard / Algo", "Role", "Math Foundation", "PubKey / Sig Size", "Quantum Safe?"],
        rows: [
          ["RSA-2048 (Legacy)", "KEM / Signatures", "Integer Factorization", "256 B / 256 B", "NO — Broken by Shor (Deprecate 2030)"],
          ["ECDSA / X25519", "KEM / Signatures", "Elliptic Curve Discrete Log", "32 B / 64 B", "NO — Broken by Shor (Deprecate 2030)"],
          ["ML-KEM-768 (FIPS 203)", "Key Encapsulation", "Module-LWE Lattice (Kyber)", "1,184 B / 1,088 B ct", "YES — Deployed in Chrome, Cloudflare, Apple PQ3"],
          ["ML-DSA-65 (FIPS 204)", "Digital Signatures", "Module-LWE Lattice (Dilithium)", "1,952 B / 3,309 B sig", "YES — Primary replacement for ECDSA & RSA-PSS"],
          ["SLH-DSA (FIPS 205)", "Backup Signatures", "Stateless Hash Trees (SPHINCS+)", "32 B / 17 KB sig", "YES — Conservative hash-only security"],
        ],
      },
    },
    {
      id: "blockchain-and-crypto-impact",
      number: "5",
      title: "Field-Wide Impact: Symmetric, Hashes, Public-Key & Blockchains",
      lead: "Post-quantum migration is NOT a total reset of cryptography—it is a surgical replacement of vulnerable public-key primitives (RSA, ECC, DH) while upgrading symmetric and hash key lengths.",
      paragraphs: [
        "Across the entire field: Symmetric encryption (AES-256, ChaCha20) and cryptographic hashes (SHA-256, SHA-3) suffer only Grover's quadratic slowdown and remain secure at 256-bit keys/digests. Public-key key exchange and signatures (RSA-2048, ECDSA, Ed25519, X25519) drop to 0 bits of security under Shor's algorithm and must migrate to ML-KEM (FIPS 203), ML-DSA (FIPS 204), or SLH-DSA (FIPS 205). On blockchains, Bitcoin's SHA-256 PoW and Merkle trees survive intact, while exposed secp256k1 wallet public keys are addressed by quantum-resistant signature upgrades (e.g., BIP-360 / Ethereum post-quantum account abstraction).",
      ],
      visualSlot: "pqc-field-impact",
      visualCaption: "FIG 6.4 — Animated field-wide security comparison switching between Classical Era bits and Post-Quantum Q-Day bits across RSA, ECC, AES-128, AES-256, SHA-256, and ML-KEM/ML-DSA.",
      links: [
        { targetId: "crypto-cryptocurrency", label: "How Cryptocurrencies Work", reason: "Review how P2PKH hashes hide your public key until the moment you spend a UTXO." },
        { targetId: "crypto-blockchain", label: "Blockchain Architecture", reason: "See why SHA-256 Merkle trees and hash-linked headers remain quantum-resilient." },
      ],
    },
    {
      id: "crypto-agility-migration",
      number: "6",
      title: "Crypto-Agility Architecture & Hybrid ML-KEM / ML-DSA Production Rollout",
      lead: "Because cryptographic algorithms inevitably age, modern security engineering treats ciphers as swappable modules—not hardcoded constants.",
      paragraphs: [
        "Crypto-Agility means designing TLS gateways, code-signing pipelines, and HSM vaults so algorithm identifiers, key lengths, and signature envelopes (e.g., ML-KEM-768 + X25519 hybrid handshakes, ML-DSA-65 code signatures) can be upgraded via configuration without rewriting application code.",
        "Cloudflare, Chrome, Signal (PQXDH), and Apple iMessage (PQ3) already deploy Hybrid Post-Quantum key agreement in production today—combining classical elliptic curves with NIST FIPS 203 lattices so sessions stay secure even if a mathematical flaw is later found in either primitive.",
      ],
      visualSlot: "pqc-migration",
      visualCaption: "FIG 6.5 — Interactive 3D Crypto-Agility migration architecture routing edge TLS 1.3 traffic through a hybrid PQC gateway backed by ML-DSA code signers and a PQC Root HSM vault.",
      table: {
        caption: "NIST 2024–2035 Post-Quantum Standards Summary",
        headers: ["NIST Standard", "Algorithm", "Replaces", "Primary Use Case"],
        rows: [
          ["FIPS 203", "ML-KEM (Kyber)", "RSA-KEM / ECDH", "TLS 1.3 key exchange, VPNs, hybrid messaging"],
          ["FIPS 204", "ML-DSA (Dilithium)", "RSA / ECDSA / Ed25519", "Code signing, X.509 certificates, API auth"],
          ["FIPS 205", "SLH-DSA (SPHINCS+)", "Hash-based backup", "Stateless ultra-conservative root signatures"],
        ],
      },
    },
    {
      id: "pq-blockchains-and-qkd",
      number: "7",
      title: "Post-Quantum Blockchains (Signature Bloat) & Why Mathematical PQC Beats Hardware QKD",
      lead: "Upgrading blockchains to Post-Quantum signatures is uniquely hard: an Ed25519/Schnorr signature is just 64 bytes, whereas an ML-DSA-65 lattice signature is 3,309 bytes—50× larger!",
      paragraphs: [
        "If Bitcoin or Ethereum naively swapped 64-byte ECDSA signatures for 3.3 KB ML-DSA signatures, block throughput would plummet by ~15× overnight. Researchers are solving this via ZK-STARK Signature Aggregation (bundling thousands of hash-based or lattice signatures into one compact quantum-safe STARK proof) and Account Abstraction allowing users to migrate wallets to quantum-resistant schemes without hard-forking the entire chain.",
        "Meanwhile, why do NSA, NIST, and NCSC recommend mathematical Post-Quantum Cryptography (ML-KEM / ML-DSA) over physical Quantum Key Distribution (QKD) fiber links? QKD requires dedicated dark fiber, cannot pass through standard internet routers, cannot authenticate endpoints (still needs classical/PQC signatures to stop MITM!), and is vulnerable to optical detector-blinding hardware attacks—whereas mathematical PQC deploys via software updates across billions of existing phones and servers today.",
      ],
      table: {
        caption: "Mathematical PQC (NIST FIPS 203–205) vs Hardware QKD",
        headers: ["Dimension", "Mathematical PQC (Software)", "Quantum Key Distribution (Hardware)"],
        rows: [
          ["Deployment", "Software update on existing internet & phones", "Requires dedicated dark fiber / satellites"],
          ["Authentication", "Built-in (ML-DSA / SLH-DSA signatures)", "Cannot authenticate—still needs PQC signatures!"],
          ["Range & Routing", "Global multi-hop internet routing", "Point-to-point ~100 km without trusted repeaters"],
          ["Agency Guidance", "Mandated by NIST, NSA CNSA 2.0, BSI, ANSSI", "Not recommended for general operational use"],
        ],
      },
    },
    {
      id: "lwe-lattice-geometry",
      number: "8",
      title: "Inside Module-LWE Lattices: Why Deliberate Noise Defeats Shor's Quantum Algorithm",
      lead: "Shor's algorithm destroys RSA and ECC because modular exponentiation and elliptic-curve groups have hidden algebraic periodicity. Lattice cryptography adds deliberate tiny random noise to shatter that periodicity forever.",
      paragraphs: [
        "In Learning With Errors (LWE, Oded Regev 2005), a public key consists of a random matrix A and a vector b = A·s + e (mod q), where s is the secret vector and e is a tiny random error/noise vector. Without the noise e, Gaussian elimination would solve A·s = b in milliseconds on any laptop. Adding just a tiny error e turns the problem into finding the Closest Vector in a 768-dimensional lattice—a problem with no known efficient classical OR quantum algorithm.",
        "ML-KEM (Kyber) and ML-DSA (Dilithium) use Module-LWE over structured polynomial rings R_q = Z_q[X]/(X²⁵⁶ + 1), enabling Number Theoretic Transform (NTT) polynomial multiplication so post-quantum key exchanges actually run FASTER on modern CPUs than classical RSA-2048!",
      ],
      equation: {
        name: "Learning With Errors (LWE) Hard Lattice Relation",
        latex: "\\mathbf{b} = \\mathbf{A}\\mathbf{s} + \\mathbf{e} \\pmod q, \\qquad \\|\\mathbf{e}\\| \\ll q",
        meaning: "Recovering secret s from (A, b) is provably as hard as worst-case Shortest Vector Problems (SVP) on high-dimensional lattices.",
      },
    },
    {
      id: "ai-offense-vs-formal-defense",
      number: "9",
      title: "AI Offense vs AI Defense: Neural Side-Channels & Formal Cryptographic Verification",
      lead: "AI isn't just a force multiplier for attackers—defenders are deploying automated theorem provers and neural fuzzers to eliminate cryptographic bugs before code ever ships.",
      paragraphs: [
        "On the offensive side, convolutional neural networks trained on electromagnetic emissions and power traces break unprotected smartcards and IoT chips with 10× fewer traces than classical Differential Power Analysis, while neural surface-code decoders (like Google DeepMind's AlphaQubit) suppress logical qubit error rates—accelerating fault-tolerant QPU timelines.",
        "On the defensive side, AI-assisted Formal Verification (HACL*, Fiat-Crypto, Jasmin, Coq/Lean proofs) mathematically proves that production C/Rust/Assembly implementations of Curve25519, AES-GCM, and ML-KEM have ZERO buffer overflows, ZERO integer overflows, and strictly constant-time execution across every possible input.",
      ],
    },
    {
      id: "enterprise-cbom-checklist",
      number: "10",
      title: "Enterprise PQC Readiness Checklist: CBOM Discovery & 2026–2035 Cutover",
      lead: "Migrating an enterprise from RSA/ECC to NIST FIPS 203–205 takes 5–10 years—waiting until a cryptographically relevant quantum computer is announced is already too late for long-lived secrets.",
      paragraphs: [
        "Step one is generating a Cryptographic Bill of Materials (CBOM): automated scanners inventory every TLS endpoint, internal mTLS certificate, JWT signing key, SSH host key, database KMS key, and firmware signing HSM across your infrastructure, ranking assets by Mosca's X + Y > Z shelf-life urgency.",
        "Step two enables Hybrid X25519 + ML-KEM-768 on all external TLS 1.3 gateways immediately (zero breaking changes for modern browsers) while upgrading internal PKI and code-signing pipelines to ML-DSA-65 ahead of NIST's 2030 deprecation and 2035 full disallowance deadlines.",
      ],
      table: {
        caption: "Enterprise PQC Migration Phases (2025–2035)",
        headers: ["Phase", "Window", "Concrete Engineering Actions"],
        rows: [
          ["1. Inventory (CBOM)", "Now (2025–2026)", "Discover all RSA/ECC keys, certs, VPNs & long-lived archives"],
          ["2. Hybrid TLS/VPN", "2026–2028", "Enable X25519+ML-KEM-768 on edge gateways & VPNs to stop HNDL"],
          ["3. PQC Signing/PKI", "2028–2030", "Roll out ML-DSA-65 / SLH-DSA for code signing & internal Root CAs"],
          ["4. Classical Sunset", "2030–2035", "Deprecate & disallow standalone RSA-2048 and 256-bit ECC per NIST"],
        ],
      },
    },
  ],
  entities: [
    { id: "legacy-rsa", name: "Legacy RSA-2048 Channel", role: "Vulnerable Target", detail: "Relies on factoring n = p·q; vulnerable to retroactive decryption once Q-Day arrives.", badge: "Deprecate", tone: "warn" },
    { id: "ai-classifier", name: "AI Traffic & Side-Channel Engine", role: "Force Multiplier", detail: "Prioritizes high-value encrypted flows for HNDL storage and accelerates hardware side-channel & QEC decoding.", badge: "AI Accel", tone: "warn" },
    { id: "hndl-vault", name: "HNDL Ciphertext Archive", role: "Delayed Decryption", detail: "Stores captured RSA/ECC handshakes today to feed into future fault-tolerant quantum processors.", badge: "Archive", tone: "warn" },
    { id: "shor-qpu", name: "Shor's QPU + AI QEC Decoder", role: "Period-Finding Engine", detail: "Uses Quantum Fourier Transform + neural surface-code decoders to factor RSA-2048 (<1M physical qubits).", badge: "QFT", tone: "warn" },
    { id: "hybrid-pqc", name: "Hybrid X25519 + ML-KEM-768", role: "Post-Quantum Shield", detail: "Combines classical ECC with NIST FIPS 203 noisy lattice KEM so neither classical nor quantum attackers win.", badge: "FIPS 203", tone: "safe" },
    { id: "aes-256", name: "AES-256-GCM Bulk Layer", role: "Grover-Resistant Cipher", detail: "Retains 128-bit post-quantum security against Grover's square-root search bound.", badge: "128b PQ", tone: "safe" },
  ],
  interactions: [
    { phase: "01 · Harvest", actor: "AI Classifier", target: "HNDL Archive", artifact: "Recorded RSA-2048 TLS", detail: "Adversaries passively store long-lived sensitive encrypted sessions today." },
    { phase: "02 · AI QEC", actor: "Neural Decoder", target: "Fault-Tolerant QPU", artifact: "Logical Qubits", detail: "Deep-learning error decoders stabilize physical qubits, pulling Q-Day closer." },
    { phase: "03 · Shor QFT", actor: "Quantum Processor", target: "Archived RSA-2048", artifact: "Period r → p, q", detail: "Quantum Fourier Transform extracts period r of a^x mod N and breaks RSA/ECC." },
    { phase: "04 · Lattice Wall", actor: "Hybrid ML-KEM-768", target: "Quantum Adversary", artifact: "b = A·s + e (mod q)", detail: "Random noise e in 768-dimensional lattices destroys periodicity—QFT fails completely." },
    { phase: "05 · Migrate", actor: "Global Infra", target: "FIPS 203 / 204 / 205", artifact: "2030 / 2035 Cutover", detail: "Organizations deploy hybrid KEMs today and phase out standalone RSA/ECC before 2030." },
  ],
  equations: [
    { name: "Shor's Quantum Period-Finding", latex: "f(x) = a^x \\bmod N, \\quad f(x+r) = f(x) \\implies \\gcd(a^{r/2} \\pm 1, N) \\in \\{p, q\\}", meaning: "Quantum Fourier Transform finds period r in polynomial O((log N)³) time, factoring RSA." },
    { name: "Learning With Errors (ML-KEM Lattice)", latex: "\\mathbf{b} = \\mathbf{A}\\mathbf{s} + \\mathbf{e} \\pmod{q}, \\qquad \\mathbf{A} \\in \\mathbb{Z}_q^{k\\times k},\\; \\mathbf{e} \\sim \\chi_{\\text{noise}}", meaning: "Adding small secret noise e turns trivial linear algebra into a quantum-resistant high-dimensional lattice problem." },
    { name: "Mosca's Migration Inequality", latex: "X_{\\text{shelf-life}} + Y_{\\text{migration}} > Z_{\\text{Q-Day}} \\implies \\text{Migrate Immediately}", meaning: "If data secrecy horizon plus migration time exceeds time to Q-Day, HNDL exposure has already begun." },
  ],
  threats: [
    { attack: "Harvest Now, Decrypt Later (HNDL)", mechanism: "Recording RSA/ECC traffic today to decrypt retroactively with future quantum computers.", defense: "Deploy Hybrid X25519 + ML-KEM-768 (FIPS 203) in TLS 1.3, VPNs, and messaging today." },
    { attack: "AI-Accelerated Side-Channel & Code Audits", mechanism: "Neural networks extracting RSA/ECC keys from fewer EM/timing traces and finding legacy library bugs.", defense: "Constant-time audited PQC implementations, hardware enclaves, and rapid crypto-agility." },
    { attack: "Single-Algorithm Transition Risk", mechanism: "Relying solely on a brand-new PQC algorithm before decades of cryptanalysis mature.", defense: "Hybrid KEMs (Classical X25519 + Post-Quantum ML-KEM-768) require breaking BOTH to fail." },
  ],
  seeAlso: [
    { targetId: "crypto-asymmetric", label: "Asymmetric Encryption (RSA & ECC)", reason: "Revisit RSA modular exponentiation and Elliptic Curves to see why Shor's QFT targets them." },
    { targetId: "crypto-symmetric", label: "Symmetric Encryption (AES-GCM)", reason: "See why AES-256 retains 128-bit security even against Grover's quantum search." },
    { targetId: "crypto-cryptocurrency", label: "How Cryptocurrencies Work", reason: "Understand how Bitcoin/Ethereum address hashing and signature upgrades prepare for PQC." },
  ],
  realWorldUses: ["Chrome & Cloudflare Hybrid TLS 1.3", "Apple iMessage PQ3", "Signal PQXDH", "NIST FIPS 203 / 204 / 205", "NSA CNSA 2.0"],
}
