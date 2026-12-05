import type { CryptoLesson } from "./types"

export const WIKI_FOUNDATIONS: CryptoLesson = {
  id: "crypto-foundations",
  name: "Cryptography in General",
  shortName: "Cryptography Basics",
  family: "Foundations & Primitives",
  tagline:
    "The mathematical discipline of constructing protocols that enforce secrecy, integrity, authenticity, and non-repudiation in the presence of active adversaries.",
  summary:
    "Cryptography transforms trust in people and physical wires into trust in computationally intractable mathematics. By composing four orthogonal primitives—hardware entropy (CSPRNG), collision-resistant hash functions, authenticated encryption (AEAD), and digital signatures—two parties can exchange verifiable secrets across a network completely controlled by eavesdroppers and active attackers.",
  attackLabel: "Mallory MITM Tamper",
  attackDescription:
    "Mallory flips 1 bit in the ciphertext payload while it crosses the hostile wire; watch Bob's MAC tag and ECDSA signature verifiers catch the corruption before a single byte is decrypted.",
  infobox: [
    { label: "Etymology", value: "Greek kryptós (hidden) + gráphein (to write)" },
    { label: "Foundational Papers", value: "Kerckhoffs (1883), Shannon (1949), Diffie-Hellman (1976)" },
    { label: "Four Core Pillars", value: "Confidentiality, Integrity, Authenticity, Non-Repudiation" },
    { label: "Standard Primitives", value: "SHA-256, AES-256-GCM, ChaCha20, Ed25519 / ECDSA" },
    { label: "Security Target", value: "128-bit to 256-bit computational indistinguishability" },
  ],
  keyMetrics: [
    { label: "SHA-256 Space", value: "2²⁵⁶ digests", note: "~1.15×10⁷⁷ possible outputs" },
    { label: "Avalanche Ratio", value: "~50.4% bits", note: "1-bit input flip scrambles half of output" },
    { label: "Security Pillars", value: "4 Guarantees", note: "CIA + Non-Repudiation" },
  ],
  sections: [
    {
      id: "origin-and-why",
      number: "1",
      title: "Origin, History & Why Modern Cryptography Exists",
      lead: "For 3,000 years, cryptography relied on hiding the cipher mechanism itself—from Spartan scytales and Julius Caesar's 3-letter shift to the WWII Enigma rotor machine. Every secrecy-by-obscurity system eventually collapsed once an adversary captured the device or gathered enough ciphertext for statistical frequency analysis.",
      paragraphs: [
        "Modern cryptography began with two paradigm shifts. First, in 1883, Auguste Kerckhoffs formulated Kerckhoffs's Principle: a cryptosystem must remain completely secure even if the enemy knows every line of the algorithm, provided only the cryptographic key stays secret. Second, in 1949, Claude Shannon published 'Communication Theory of Secrecy Systems', proving mathematically what 'perfect secrecy' requires (the one-time pad) and introducing the two design laws behind every modern cipher: Confusion (hiding the relationship between key and ciphertext) and Diffusion (spreading every single plaintext bit across the entire ciphertext).",
        "Why is encryption alone never enough? Imagine Alice sends an encrypted bank wire 'Pay $100' to Bob. Even if an active attacker (Mallory) cannot read the ciphertext, without integrity protection Mallory can flip bits on the wire—turning '$100' into '$900'—or replay yesterday's valid ciphertext twice. Therefore, modern protocols never deploy naked encryption; they combine four distinct primitives to satisfy all four security pillars simultaneously: Confidentiality (Eve cannot read), Integrity (Mallory cannot modify undetected), Authenticity (Bob proves Alice wrote it), and Non-Repudiation (Alice cannot later deny signing it).",
      ],
      visualSlot: "foundations-pillars",
      visualCaption: "FIG 1.0 — The four independent security pillars of modern cryptography and the exact primitive defending against each attack class.",
      callout: {
        kind: "origin",
        title: "The Cast of Characters (Alice, Bob, Eve & Mallory)",
        body: "Introduced by Ron Rivest, Adi Shamir, and Leonard Adleman in 1978, standard cryptographic diagrams name the legitimate sender Alice, the receiver Bob, the passive wiretapper Eve (who only copies traffic), and the active Man-in-the-Middle Mallory (who drops, delays, replays, or mutates packets in transit).",
      },
      equation: {
        name: "Kerckhoffs's Principle & Shannon's Perfect Secrecy",
        latex: "\\Pr[M = m \\mid C = c] = \\Pr[M = m] \\quad \\text{(Perfect Secrecy)}, \\qquad \\text{Security}(\\mathcal{S}) \\perp \\text{Secrecy}(\\text{Algorithm})",
        meaning: "Observing ciphertext c must give Eve zero statistical information about plaintext m, even when Eve has the complete open-source specification of the cipher.",
      },
    },
    {
      id: "multi-entity-pipeline",
      number: "2",
      title: "Multi-Entity Cryptographic Communication Pipeline",
      lead: "A real secure message (such as an HTTPS request, Signal message, or signed financial instruction) is never a single math function—it is a coordinated assembly line of nine distinct entities operating across trusted and hostile zones.",
      paragraphs: [
        "Execution starts at the Hardware Entropy Pool (CSPRNG), which harvests unpredictable physical noise (CPU thermal jitter, ring-oscillator drift, interrupt timing) to mint 256-bit keys and unique nonces. If entropy is weak or predictable, every downstream cipher collapses regardless of key length—as famously happened in the 2008 Debian OpenSSL bug, which reduced key entropy to only 32,768 possibilities.",
        "Alice feeds her plaintext M into two parallel tracks: a SHA-256 Hash Engine (producing a 32-byte fingerprint) and an Authenticated Encryption (AEAD) + ECDSA Signer that seals the plaintext into ciphertext C, attaches a 128-bit Message Authentication Code (MAC Tag), and binds her private-key signature (r, s). Across the hostile wire, Eve captures only uniform pseudorandom bytes. When Bob receives the packet, he follows the 'Cryptographic Doom Principle' (Moxie Marlinspike): ALWAYS verify the MAC tag and signature FIRST before decrypting a single byte.",
      ],
      visualSlot: "foundations-macro",
      visualCaption: "FIG 1.1 — Nine entities interacting across Trusted Sender, Hostile Wire, and Trusted Receiver zones. Toggle 'Mallory MITM Tamper' above to watch Bob's verifier reject a 1-bit wire mutation.",
      links: [
        { targetId: "crypto-symmetric", label: "Symmetric Encryption (AES-GCM)", reason: "See how the AEAD block cipher scrambles the 4×4 byte matrix inside the sealer." },
        { targetId: "crypto-asymmetric", label: "Asymmetric Encryption (RSA & ECC)", reason: "See how Alice and Bob establish their shared key K without ever meeting." },
      ],
    },
    {
      id: "hash-functions-avalanche",
      number: "3",
      title: "Cryptographic Hash Functions & The SHA-256 Avalanche Effect",
      lead: "A cryptographic hash function H compresses an arbitrary-length input (a 3-byte string or a 10 GB ISO file) into a fixed 256-bit digest that behaves like an unpredictable, tamper-evident digital fingerprint.",
      paragraphs: [
        "SHA-256 (designed by the NSA and standardized in FIPS 180-4 in 2001) follows the Merkle–Damgård construction. First, the input message is padded with a single '1' bit, followed by '0' bits and a 64-bit big-endian integer encoding the original bit length, so the total length is an exact multiple of 512 bits. Each 512-bit chunk is expanded into 64 32-bit message schedule words W[0..63].",
        "Inside the compression engine, eight 32-bit working registers (a, b, c, d, e, f, g, h)—initialized from the fractional parts of the square roots of the first 8 primes—undergo 64 sequential mixing rounds. Each round applies non-linear bitwise choice Ch(e,f,g), majority Maj(a,b,c), right-rotations Σ₀/Σ₁, and cube-root prime constants K[0..63]. Because every bit interacts nonlinearly across 64 rounds, flipping just ONE bit in the input ('Pay $100' → 'Pay $101', ASCII 0x30 → 0x31) triggers the Strict Avalanche Criterion: roughly 50% of all 256 output bits flip completely unpredictably.",
      ],
      visualSlot: "foundations-sha256",
      visualCaption: "FIG 1.2 — Live SHA-256 64-round compression engine and 256-bit avalanche diff matrix comparing two inputs separated by a single least-significant bit.",
      equation: {
        name: "Three Security Properties of a Cryptographic Hash",
        latex: "\\text{Preimage: } \\Pr[H(x')=h] \\approx 2^{-256}, \\qquad \\text{Collision (Birthday Bound): } \\Pr[H(x)=H(y)] \\approx 2^{-128}",
        meaning: "Inverting a digest takes ~2^256 work; finding any two colliding inputs takes ~2^128 work due to the birthday paradox.",
      },
      table: {
        caption: "Comparison of Common Cryptographic Hash Families",
        headers: ["Algorithm", "Digest Size", "Internal Structure", "Status & Primary Use"],
        rows: [
          ["MD5 (1992)", "128 bits", "Merkle–Damgård (4 rounds)", "BROKEN — collisions generated in milliseconds on a phone"],
          ["SHA-1 (1995)", "160 bits", "Merkle–Damgård (80 rounds)", "DEPRECATED — SHAttered practical PDF collision (2017)"],
          ["SHA-256 (2001)", "256 bits", "Merkle–Damgård (64 rounds)", "GOLD STANDARD — TLS 1.3, Bitcoin PoW, Git, code signing"],
          ["SHA-3 / Keccak (2015)", "256/512 bits", "Sponge construction (1600b state)", "NIST standard, immune to length-extension attacks"],
          ["BLAKE3 (2020)", "256 bits+", "Merkle tree + ChaCha core", "Ultra-fast SIMD parallel hashing for modern build systems"],
        ],
      },
    },
    {
      id: "digital-signatures",
      number: "4",
      title: "Digital Signatures: Publicly Verifiable Proof of Authorship",
      lead: "While a symmetric MAC proves integrity only between two parties who share the same secret key, a digital signature (such as ECDSA or Ed25519) lets ONE private key sign a document that MILLIONS of independent strangers can verify using only the signer's public key.",
      paragraphs: [
        "Why don't we sign the raw document directly? Signing 50 MB with elliptic-curve math would be painfully slow and vulnerable to algebraic malleability. Instead, every signature scheme uses 'Hash-then-Sign': Alice computes the 32-byte digest z = SHA-256(M), combines z with her secret scalar d_A and a fresh, single-use random nonce k (or deterministic RFC 6979 nonce), and outputs a 64-byte signature pair (r, s).",
        "Crucially, if Alice EVER reuses the same nonce k on two different messages, an attacker can subtract the two equations and extract her private key d_A in two lines of algebra—this exact bug broke the Sony PlayStation 3 firmware signing key in 2010! Once signed, any verifier (Bob, an auditor, a browser, or 50,000 blockchain nodes) computes u₁ = z·s⁻¹ and u₂ = r·s⁻¹ and checks whether the x-coordinate of (u₁·G + u₂·Q_A) equals r. If even one comma in the document changed, the digest z avalanches and every verifier immediately rejects it.",
      ],
      visualSlot: "foundations-signature",
      visualCaption: "FIG 1.3 — Animated ECDSA Digital Signature lifecycle: Alice's private key + RFC 6979 nonce sign SHA-256(M), and three independent verifiers validate (r, s) using only her public key Q_A.",
      equation: {
        name: "ECDSA Signing & Public Verification",
        latex: "s = k^{-1}(z + r \\cdot d_A) \\bmod n, \\qquad \\text{Verify: } \\big(z s^{-1} G + r s^{-1} Q_A\\big)_x \\stackrel{?}{=} r \\pmod{n}",
        meaning: "Because Q_A = d_A · G, the verification equation cancels out to k·G without ever revealing Alice's private key d_A.",
      },
      links: [
        { targetId: "crypto-blockchain", label: "Blockchain Architecture", reason: "See how SHA-256 hashes chain blocks into an immutable distributed ledger." },
        { targetId: "crypto-cryptocurrency", label: "How Cryptocurrencies Work", reason: "See how ECDSA signatures unlock UTXO coins inside Bitcoin Script." },
      ],
    },
    {
      id: "threats-and-protocols",
      number: "5",
      title: "Adversarial Threat Model & How Primitives Compose in Production",
      lead: "Real cryptographic failures almost never happen by brute-forcing 256-bit keys; they happen at the seams—reused nonces, unauthenticated padding oracles, downgrade attacks, or weak random number generators.",
      paragraphs: [
        "Every protocol you use daily is a carefully engineered composition of these primitives. When your browser loads an HTTPS website over TLS 1.3, it uses Asymmetric Cryptography (X25519 ECDHE + X.509 ECDSA/RSA certificates) for the first ~30 milliseconds to authenticate the server and negotiate a fresh ephemeral secret, runs HKDF-SHA256 to derive directional traffic keys, and then hands off the rest of the connection to Symmetric AEAD (AES-256-GCM or ChaCha20-Poly1305) for gigabit-speed encrypted streaming.",
      ],
      callout: {
        kind: "warning",
        title: "Never Roll Your Own Crypto Primitives",
        body: "Even mathematically sound equations fail in software if branch timing or CPU cache access depends on secret bits (side-channel attacks). Production systems rely on constant-time, audited libraries (libsodium, BoringSSL, RustCrypto) and standard AEAD constructions.",
      },
    },
    {
      id: "password-kdfs-argon2",
      number: "6",
      title: "Password Hashing & Key Derivation Functions (Argon2id, bcrypt, HKDF)",
      lead: "SHA-256 is intentionally engineered to be blazingly fast—which makes it a terrible choice for storing human passwords. If a database leaks, a GPU rig can test 100 billion SHA-256 password guesses per second.",
      paragraphs: [
        "To protect low-entropy human passwords, cryptographers invented Key Derivation Functions (KDFs) like Argon2id (winner of the 2015 Password Hashing Competition), scrypt, and bcrypt. First, every user receives a unique 128-bit random Salt stored alongside the hash so two users with the same password produce completely different digests, destroying precomputed Rainbow Tables.",
        "Second, Argon2id is intentionally 'memory-hard': every single password guess must allocate and randomly fill 64 MB of RAM across multiple passes. Because GPUs and ASICs have tiny per-core RAM bandwidth compared to their raw ALU speed, Argon2id slows attackers by 1,000,000× while taking only ~100ms on a normal login server. For stretching already-strong secrets (like an ECDH shared secret into directional TLS keys), protocols instead use fast HMAC-based HKDF (RFC 5869).",
      ],
      visualSlot: "foundations-kdf",
      visualCaption: "FIG 1.4 — Live comparison of plain SHA-256 GPU password brute-forcing (~100B/sec) vs Salted Memory-Hard Argon2id (64 MB RAM stall).",
      equation: {
        name: "Salted Memory-Hard KDF vs HKDF Extract-and-Expand",
        latex: "\\text{Hash}_{\\text{pwd}} = \\text{Argon2id}(P,\\, \\text{Salt}_{128},\\, m{=}64\\text{MB},\\, t{=}3), \\qquad K_{\\text{out}} = \\text{HKDF-Expand}(\\text{HMAC}(\\text{Salt}, \\text{IKM}),\\, \\text{info})",
        meaning: "Argon2id slows brute-force of human passwords via memory hardness; HKDF derives independent subkeys from strong entropy.",
      },
    },
  ],
  entities: [
    { id: "csprng", name: "CSPRNG Entropy Pool", role: "Randomness Source", detail: "Harvests hardware thermal jitter to mint unpredictable 256-bit keys and nonces.", badge: "256-bit", tone: "neutral" },
    { id: "alice", name: "Alice (Sender)", role: "Plaintext Origin", detail: "Constructs message M, hashes it with SHA-256, signs the digest, and encrypts the envelope.", badge: "Sender", tone: "primary" },
    { id: "hash", name: "SHA-256 Engine", role: "One-Way Digest", detail: "Compresses arbitrary bytes into a fixed 32-byte fingerprint with collision resistance.", badge: "Digest", tone: "accent" },
    { id: "signer", name: "ECDSA Signer", role: "Authenticity", detail: "Binds Alice's private key to the digest so anyone with her public key can verify authorship.", badge: "Sign", tone: "accent" },
    { id: "eve", name: "Eve (Eavesdropper)", role: "Passive Adversary", detail: "Copies every packet from the wire, but observes only uniform pseudorandom ciphertext.", badge: "Passive", tone: "warn" },
    { id: "mallory", name: "Mallory (MITM)", role: "Active Tamperer", detail: "Modifies bits in transit; caught immediately when MAC or signature verification fails.", badge: "Active", tone: "warn" },
    { id: "bob", name: "Bob (Receiver)", role: "Verifier & Decryptor", detail: "Verifies MAC + signature before trusting or decrypting a single byte of plaintext.", badge: "Verified", tone: "safe" },
  ],
  interactions: [
    { phase: "01 · Entropy", actor: "CSPRNG", target: "Key Vault", artifact: "256-bit Key + Nonce", detail: "Hardware entropy seeds unpredictable session material so identical plaintexts never repeat." },
    { phase: "02 · Digest", actor: "Alice", target: "SHA-256 Engine", artifact: "H(M) = 32 bytes", detail: "Message bytes pass through 64 compression rounds producing a tamper-evident fingerprint." },
    { phase: "03 · Sign & Seal", actor: "ECDSA Signer", target: "Network Wire", artifact: "[C ∥ Tag ∥ Sig]", detail: "Alice signs H(M) with her private key and seals plaintext M into authenticated ciphertext C." },
    { phase: "04 · Wire Threat", actor: "Eve & Mallory", target: "Packet Stream", artifact: "Sniff / Bit-Flip", detail: "Eve sees statistical noise; if Mallory alters 1 bit, the authentication tag mismatches." },
    { phase: "05 · Verify", actor: "Bob", target: "Plaintext Output", artifact: "Valid M or Reject", detail: "Bob checks Tag & Sig(Alice_pub) first; only authentic, untampered packets are decrypted." },
  ],
  equations: [
    { name: "Collision-Resistant Hash", latex: "H : \\{0,1\\}^* \\to \\{0,1\\}^{256}, \\quad \\Pr[H(x)=H(y)] \\approx 2^{-128}\\text{ (birthday)}", meaning: "Finding two distinct inputs with the same SHA-256 digest requires ~2^128 evaluations." },
    { name: "Authenticated Encryption", latex: "(C, T) = \\text{AEAD}_{K}(N, P, A), \\quad T = \\text{MAC}_{K}(A \\parallel C)", meaning: "Binds ciphertext C and associated metadata A to a cryptographic tag T so tampering fails." },
    { name: "ECDSA Verification", latex: "\\big(z s^{-1} G + r s^{-1} Q_A\\big)_x \\equiv r \\pmod{n}", meaning: "Any public observer can confirm Alice's private key signed digest z without learning her private key." },
  ],
  threats: [
    { attack: "Passive Eavesdropping (Eve)", mechanism: "Wiretapping fiber, Wi-Fi, or ISP routers to archive traffic.", defense: "Semantic-security encryption (AES-GCM / ChaCha20) with fresh random nonces." },
    { attack: "Active Bit-Flipping (Mallory)", mechanism: "Altering ciphertext bytes in transit to change payment amounts.", defense: "AEAD authentication tags (GHASH / Poly1305) checked before decryption." },
    { attack: "Nonce Reuse in Signatures", mechanism: "Reusing k across two ECDSA signatures leaks private key d_A algebraically.", defense: "Deterministic nonces (RFC 6979) or Ed25519 hedged signing." },
  ],
  seeAlso: [
    { targetId: "crypto-symmetric", label: "Symmetric Encryption & Decryption", reason: "Dive into AES-256 4×4 byte matrices, S-Boxes, and GCM authentication." },
    { targetId: "crypto-asymmetric", label: "Asymmetric Encryption & Decryption", reason: "Learn how RSA and Elliptic Curves exchange keys over open networks." },
    { targetId: "crypto-blockchain", label: "Blockchain Architecture", reason: "See how SHA-256 hash chains and Merkle trees build trustless ledgers." },
  ],
  realWorldUses: ["TLS 1.3 / HTTPS", "SSH & WireGuard", "Signal E2EE Messaging", "Git Commit SHA Trees", "Code Signing Certificates"],
}
