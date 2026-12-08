import type { CryptoLesson } from "./types"

export const WIKI_ASYMMETRIC: CryptoLesson = {
  id: "crypto-asymmetric",
  name: "Asymmetric Encryption & Decryption",
  shortName: "Asymmetric (RSA & ECC)",
  family: "Public-Key Cryptography",
  tagline:
    "Trapdoor one-way functions that split encryption and decryption into two mathematically linked keys—enabling strangers to establish trust and secrecy over completely open networks.",
  summary:
    "Asymmetric (public-key) cryptography solved the oldest paradox in communications: how can two strangers who have never met exchange a secret while an eavesdropper listens to every word? By publishing a Public Key (which anyone can use to lock data or verify signatures) while guarding a Private Key (the only trapdoor that unlocks it), RSA and Elliptic Curve Cryptography (ECC) underpin the entire modern Internet.",
  attackLabel: "Rogue Key / MITM Spoof",
  attackDescription:
    "Mallory intercepts Bob's public key and substitutes her own rogue key Q_fake; watch Alice's Certificate Authority (CA) verifier catch the missing root signature and abort.",
  infobox: [
    { label: "Breakthrough Origin", value: "Diffie & Hellman (1976), RSA (1977), Koblitz & Miller ECC (1985)" },
    { label: "Secret Pre-Discovery", value: "Ellis, Cocks & Williamson at GCHQ (1970–1974, declassified 1997)" },
    { label: "Hard Math Problems", value: "Integer Factorization (RSA) · Discrete Log (ECDLP) · Lattices (ML-KEM)" },
    { label: "Key Size Equivalence", value: "256-bit ECC ≈ 3,072-bit RSA (128-bit classical security)" },
    { label: "Production Role", value: "Hybrid KEM key-wrapping + X.509 identity certificates" },
  ],
  keyMetrics: [
    { label: "ECC 256-bit", value: "≈ RSA-3072", note: "12× smaller keys for same security" },
    { label: "Forward vs Inverse", value: "ms vs 10¹⁵ yr", note: "One-way trapdoor asymmetry" },
    { label: "Hybrid TLS", value: "KEM + AEAD", note: "ECC wraps AES key; AES encrypts bulk" },
  ],
  sections: [
    {
      id: "origin-and-why",
      number: "1",
      title: "Origin: Solving the Key-Distribution Paradox (1976–1985)",
      lead: "Before 1976, cryptography had a scaling crisis: if N banks wanted to communicate privately using symmetric keys, they needed N(N-1)/2 secret key pairs delivered by physical courier in locked briefcases. E-commerce on the open Internet was mathematically impossible.",
      paragraphs: [
        "In 1976, Whitfield Diffie and Martin Hellman published 'New Directions in Cryptography', introducing public-key exchange: two strangers could mix secret numbers with public base parameters to arrive at the exact same shared secret over a tapped phone line. One year later, Ron Rivest, Adi Shamir, and Leonard Adleman invented RSA (1977), creating the first practical public-key encryption and digital signature system built on the difficulty of factoring the product of two huge prime numbers.",
        "In 1985, Neal Koblitz and Victor Miller independently proposed Elliptic Curve Cryptography (ECC). Because no sub-exponential 'number field sieve' exists for elliptic curves, a tiny 256-bit ECC key achieves the same 128-bit security as a massive 3,072-bit RSA key—making ECC vastly faster on smartphones, TLS servers, and blockchain nodes.",
      ],
      visualSlot: "asymmetric-trapdoor",
      visualCaption: "FIG 3.0 — Why Public-Key Cryptography was invented: replacing N(N-1)/2 secret pre-shared pairwise links with 1 open public key per participant.",
      callout: {
        kind: "origin",
        title: "The Padlock Analogy & Why Hybrid Encryption Is Always Used",
        body: "Think of a Public Key as an open padlock you mail to everyone in the world; anyone can snap it shut around a box, but only your Private Key can open it. Because big-integer math is ~1,000× slower than AES, real protocols NEVER encrypt a 10 MB file directly with RSA/ECC—they put a fresh 256-bit AES key inside the padlock (Key Encapsulation) and encrypt the file with AES.",
      },
      links: [
        { targetId: "crypto-symmetric", label: "Symmetric Encryption (AES-GCM)", reason: "See how the ephemeral AES session key encrypts the bulk payload at 10 GB/s." },
      ],
    },
    {
      id: "hybrid-pki-architecture",
      number: "2",
      title: "Multi-Entity PKI, Certificate Authorities & Hybrid TLS Envelopes",
      lead: "Public keys solve eavesdropping (Eve), but create a new threat: impersonation (Mallory). If Alice downloads 'Bob's Public Key' over an untrusted network, how does she know Mallory didn't swap in Mallory's own public key?",
      paragraphs: [
        "This is why Public Key Infrastructure (PKI) introduces a third entity: the Certificate Authority (CA). Bob generates his keypair inside a tamper-resistant Hardware Security Module (HSM), keeps private scalar d_Bob locked inside silicon forever, and submits his public key Q_Bob to a trusted CA. The CA verifies Bob owns 'bob.io' and signs an X.509 Certificate binding the domain name to Q_Bob.",
        "When Alice connects, she verifies the CA's signature using root certificates pre-installed in her OS/browser. Only after verifying Q_Bob is authentic does Alice mint a one-time Ephemeral AES Session Key K_sess, encapsulate K_sess under Q_Bob, encrypt her 10 MB document with AES-GCM(K_sess), and send the hybrid envelope [C_key ∥ C_msg]. Eve can copy the entire wire, yet remains trapped behind the Elliptic Curve Discrete Logarithm Problem (ECDLP).",
      ],
      visualSlot: "asymmetric-macro",
      visualCaption: "FIG 3.1 — Ten entities orchestrating CA certificate validation, hybrid key encapsulation, and HSM decryption. Toggle 'Rogue Key / MITM Spoof' above to watch Alice reject Mallory's uncertified key.",
    },
    {
      id: "ecc-geometry-and-ecdh",
      number: "3",
      title: "Minute Details: Elliptic Curve Point Addition & ECDH Key Agreement",
      lead: "Elliptic Curve Cryptography operates on points (x, y) lying on a cubic curve such as secp256k1 (y² = x³ + 7 mod p, used by Bitcoin and Ethereum) or Curve25519 (used by TLS 1.3, SSH, and Signal).",
      paragraphs: [
        "How do you 'multiply' a point G by a 256-bit private key d? Through a geometric chord-and-tangent rule called Point Addition: draw a straight line through two curve points P and Q; it intersects the curve at a third point R; reflect R vertically across the x-axis to obtain P + Q. Repeating this via Double-and-Add computes Q = d·G in at most 512 fast steps (under 0.2 milliseconds).",
        "Yet given only the starting generator point G and the final bouncing destination Q = d·G, there is NO known classical algorithm to count how many bounces d took—it looks like a random billiard ball after 2²⁵⁶ reflections! Even better, scalar multiplication is commutative: Alice picks secret a and sends A = a·G; Bob picks secret b and sends B = b·G. Alice computes a·B = (ab)·G and Bob computes b·A = (ab)·G—arriving at the exact same shared secret S while Eve sees only (G, A, B).",
      ],
      visualSlot: "asymmetric-ecc",
      visualCaption: "FIG 3.2 — Geometric tangent/secant reflection bouncing along y² = x³ + 7 to compute Q = d·G, paired with Alice and Bob independently deriving the identical ECDH shared secret S = 589·G.",
      equation: {
        name: "Elliptic Curve Group Law & ECDH Commutativity",
        latex: "y^2 \\equiv x^3 + 7 \\pmod{p}, \\qquad S_{\\text{Alice}} = a\\cdot(b\\cdot G) = (ab)\\cdot G = b\\cdot(a\\cdot G) = S_{\\text{Bob}}",
        meaning: "Forward scalar multiplication is O(log d) via double-and-add; inverting Q → d requires O(√n) ≈ 2^128 steps via Pollard's rho.",
      },
    },
    {
      id: "rsa-worked-math",
      number: "4",
      title: "Minute Details: Inside RSA Modular Exponentiation (Worked Numerical Pipeline)",
      lead: "RSA's trapdoor relies on Euler's totient theorem: multiplying two secret primes p and q into modulus n = p·q is trivial, yet recovering φ(n) = (p-1)(q-1) from n alone is as hard as factoring n.",
      paragraphs: [
        "Walk through a real, exact numerical RSA execution with small primes p = 61 and q = 53. Bob computes modulus n = 61 × 53 = 3,233 and Euler's totient φ(n) = 60 × 52 = 3,120. He picks public exponent e = 17 (coprime to 3,120) and solves for private modular inverse d = 2,753 (since 17 × 2,753 = 46,801 ≡ 1 mod 3,120). Bob publishes (n = 3233, e = 17) and destroys p, q, and φ(n).",
        "When Alice encrypts plaintext m = 65 ('A' in ASCII), she computes c = 65¹⁷ mod 3233 = 2,790 and sends 2,790 across the wire. Bob applies his private exponent d = 2,753: m = 2790²⁷⁵³ mod 3233 = 65! In real RSA-3072, p and q are each 1,536-bit random primes (~460 decimal digits), and messages are ALWAYS wrapped in OAEP probabilistic padding so encrypting the same message twice never produces the same ciphertext.",
      ],
      visualSlot: "asymmetric-rsa",
      visualCaption: "FIG 3.3 — Live worked RSA numerical pipeline (p=61, q=53, n=3233, e=17, d=2753) animating KeyGen, Alice's modular encryption m=65 → c=2790, Eve's factoring wall, and Bob's trapdoor decryption.",
      equation: {
        name: "RSA Trapdoor Pair & Euler's Theorem",
        latex: "c \\equiv m^e \\pmod{n}, \\qquad m \\equiv c^d \\equiv m^{ed} \\equiv m^{1 + k\\phi(n)} \\equiv m \\pmod{n}",
        meaning: "Because e·d ≡ 1 (mod φ(n)), raising ciphertext c to private exponent d cancels e and restores m.",
      },
      table: {
        caption: "Asymmetric Families: Classical vs Post-Quantum Transition",
        headers: ["Algorithm", "Public Key", "Hardness Assumption", "Quantum Safe?", "Modern Usage"],
        rows: [
          ["RSA-3072 (OAEP/PSS)", "384 bytes", "Integer Factorization", "No (Shor's algo)", "Legacy X.509 certs, enterprise PKI"],
          ["X25519 / Ed25519", "32 bytes", "Elliptic Curve Discrete Log", "No (Shor's algo)", "TLS 1.3, SSH, Signal, WireGuard"],
          ["secp256k1 (ECDSA)", "33 bytes", "Elliptic Curve Discrete Log", "No (Shor's algo)", "Bitcoin & Ethereum addresses/signatures"],
          ["ML-KEM-768 (Kyber)", "1,184 bytes", "Module-LWE (Lattice)", "YES (NIST FIPS 203)", "Chrome/Cloudflare hybrid TLS 1.3 today"],
        ],
      },
    },
    {
      id: "post-quantum-future",
      number: "5",
      title: "Urgent Warning: Quantum + AI Acceleration Against RSA & The Call to Migrate to Post-Quantum",
      lead: "Security agencies (NIST, NSA, CISA, NCSC) have issued an urgent multi-year warning: RSA-2048 and classical ECC are living on borrowed time due to rapid breakthroughs in Quantum Error Correction, AI-assisted cryptanalysis/decoding, and 'Harvest Now, Decrypt Later' archiving.",
      paragraphs: [
        "In 1994, Peter Shor proved that a fault-tolerant quantum computer can factor RSA moduli and solve elliptic-curve discrete logarithms in polynomial time. In 2025, Google Quantum AI researcher Craig Gidney slashed the estimated hardware needed to break RSA-2048 by 20×—from 20 million down to under 1 million noisy physical qubits in under a week. Meanwhile, AI accelerates the threat from three angles: deep-learning decoders (like AlphaQubit) speed up Quantum Error Correction (pulling 'Q-Day' closer), neural side-channel attacks extract keys from hardware RSA implementations using far fewer power/timing traces, and automated AI pipelines prioritize encrypted traffic for 'Harvest Now, Decrypt Later' storage.",
        "Because migrating global banking, TLS, and government infrastructure takes 5–10 years, NIST finalized Post-Quantum standards in August 2024—ML-KEM (FIPS 203), ML-DSA (FIPS 204), and SLH-DSA (FIPS 205)—and NIST IR 8547 / NSA CNSA 2.0 call to deprecate RSA-2048 and ECC-256 by 2030 and fully disallow them by 2035. Chrome, Cloudflare, Apple iMessage (PQ3), and Signal (PQXDH) already run Hybrid Post-Quantum (X25519 + ML-KEM-768) today.",
      ],
      callout: {
        kind: "warning",
        title: "Clarification: Does AI Alone Factor RSA-2048?",
        body: "No—classical LLMs cannot directly factor a 2048-bit semiprime. The real danger is the convergence: AI accelerates quantum error-correction decoding, automates side-channel & implementation flaw discovery in legacy RSA codebases, and fuels Harvest-Now-Decrypt-Later targeting ahead of fault-tolerant quantum computers.",
      },
      links: [
        { targetId: "crypto-post-quantum", label: "Post-Quantum & AI Threats (Dedicated Deep-Dive Page)", reason: "Explore Shor's quantum circuit, AI QEC acceleration, interactive LWE Lattice math, and the 2024–2035 migration roadmap." },
        { targetId: "crypto-cryptocurrency", label: "How Cryptocurrencies Work", reason: "See how secp256k1 public/private keypairs generate Bitcoin & Ethereum wallets." },
      ],
    },
    {
      id: "tls13-handshake",
      number: "6",
      title: "Putting It All Together: Inside a Real TLS 1.3 (HTTPS) 1-RTT Handshake",
      lead: "Every time you visit an HTTPS website, your browser executes a 1-round-trip (1-RTT) cryptographic choreography combining Asymmetric ECDHE/ML-KEM, X.509 Signatures, HKDF, and Symmetric AES-256-GCM.",
      paragraphs: [
        "In Flight 1, your browser sends ClientHello carrying a fresh ephemeral X25519 (and Hybrid ML-KEM-768) public key share. In Flight 2, the server replies with its own ephemeral key share, immediately derives the shared handshake secret via ECDHE, and encrypts its X.509 Certificate + Digital Signature + Finished MAC inside the very first response!",
        "Because both sides destroy their ephemeral ECDHE private keys right after deriving AES-256-GCM traffic keys via HKDF-SHA256, TLS 1.3 guarantees Perfect Forward Secrecy (PFS): even if a hacker steals the server's long-term private key next year, they still cannot decrypt yesterday's recorded sessions.",
      ],
      visualSlot: "asymmetric-tls13",
      visualCaption: "FIG 3.4 — Live TLS 1.3 1-RTT handshake sequence connecting Browser and HTTPS Server from ClientHello key shares to AES-256-GCM application data.",
    },
    {
      id: "pki-and-certificate-chains",
      number: "7",
      title: "X.509 Public Key Infrastructure (PKI), Certificate Chains & Transparency Logs",
      lead: "Diffie-Hellman stops passive eavesdroppers—but how does your browser know the public key it just received actually belongs to your bank and not to an active Man-in-the-Middle?",
      paragraphs: [
        "Public Key Infrastructure (PKI) binds domain identities to public keys through a hierarchical chain of cryptographic signatures. Your OS and browser ship with ~140 trusted Root Certificate Authorities (CAs) whose private keys live inside air-gapped offline HSM vaults. Root CAs sign Intermediate CAs, which verify domain ownership (e.g., via ACME / Let's Encrypt) and sign short-lived Leaf TLS certificates.",
        "When you visit an HTTPS site, your browser walks the signature chain from Leaf → Intermediate → Root CA and checks Certificate Transparency (CT) Merkle logs to ensure no compromised CA secretly issued a rogue certificate for that domain.",
      ],
      visualSlot: "asymmetric-pki",
      visualCaption: "FIG 3.6 — Interactive 3D X.509 PKI trust chain from offline Root CA vault through Intermediate CA and Leaf TLS server to the user's verified browser padlock.",
      table: {
        caption: "X.509 Certificate Hierarchy Tiers",
        headers: ["Tier", "Storage", "Validity", "Role"],
        rows: [
          ["Root CA", "Air-gapped offline HSM", "15–25 years", "Pre-installed trust anchor in OS/browser store"],
          ["Intermediate CA", "Online hardened HSM", "3–5 years", "Signs leaf certs; revocable without breaking root"],
          ["Leaf TLS Cert", "Web / Edge Server", "47–90 days", "Proves domain identity during TLS 1.3 handshake"],
        ],
      },
    },
    {
      id: "signal-double-ratchet",
      number: "8",
      title: "End-to-End Encrypted Messaging: X3DH & The Signal Double Ratchet",
      lead: "TLS protects your connection to a server, but the server still reads your messages. Modern E2EE messengers (Signal, WhatsApp, iMessage) combine Asymmetric + Symmetric ratchets so not even the server—or a future key thief—can read your chat history.",
      paragraphs: [
        "When Alice messages Bob while Bob's phone is offline, she fetches Bob's signed Pre-Key Bundle from the server and runs Extended Triple Diffie-Hellman (X3DH)—combining long-term identity keys with a one-time ephemeral X25519 key to establish an initial shared root secret with zero live round-trips.",
        "Every single message then advances the Double Ratchet: a Symmetric KDF Ratchet hashes the chain key forward one-way (providing Forward Secrecy so stealing today's phone key cannot decrypt yesterday's messages), while every reply performs a brand-new Diffie-Hellman Asymmetric Ratchet step (providing Post-Compromise / 'Self-Healing' Security so even if a spyware implant steals your current session state, security heals automatically as soon as Alice and Bob exchange one message!).",
      ],
      equation: {
        name: "Double Ratchet Key Evolution (Forward + Post-Compromise Secrecy)",
        latex: "(K_{\\text{root}}', K_{\\text{chain}}) = \\text{HKDF}(K_{\\text{root}}, \\text{X25519}(d_{\\text{new}}, Q_{\\text{peer}})), \\qquad K_{\\text{msg},i} = \\text{HMAC}(K_{\\text{chain},i}, \\text{0x01})",
        meaning: "Each turn injects fresh asymmetric DH entropy while each message irreversibly advances the symmetric chain key.",
      },
    },
    {
      id: "signature-schemes-compared",
      number: "9",
      title: "Modern Signature Schemes Compared: RSA-PSS, ECDSA, Ed25519, Schnorr & BLS",
      lead: "Not all digital signatures are created equal—modern engineering chooses schemes based on nonce safety, verification speed, signature size, and whether thousands of signatures can be aggregated into one.",
      paragraphs: [
        "Classic ECDSA (secp256k1, P-256) is fragile: if a buggy RNG ever reuses the signing nonce k across two messages, the private key is immediately exposed. Ed25519 (Daniel J. Bernstein, 2011) eliminates nonce-reuse catastrophes by deriving k deterministically via SHA-512(privateKey ∥ message), runs in constant time on Twisted Edwards curves, and verifies >20,000 signatures/second on a single CPU core.",
        "For consensus networks with 1,000,000+ validators (like Ethereum's Beacon Chain), verifying individual signatures would choke block times. BLS12-381 Pairing Signatures enable non-interactive Signature Aggregation: 100,000 validator signatures can be multiplied together into ONE single 48-byte aggregate signature verified in a single pairing check!",
      ],
      table: {
        caption: "Production Digital Signature Schemes Compared",
        headers: ["Scheme", "Sig Size", "Nonce Safety", "Aggregation?", "Primary Adoption"],
        rows: [
          ["RSA-2048-PSS", "256 bytes", "Deterministic/PSS", "No", "Legacy X.509 CAs, firmware signing"],
          ["ECDSA (secp256k1)", "64 bytes", "Fragile (use RFC 6979)", "No", "Bitcoin legacy, Ethereum TXs, WebAuthn (P-256)"],
          ["Ed25519", "64 bytes", "Built-in deterministic", "Batch verify", "SSH, Signal, Solana, TLS 1.3, Git signing"],
          ["Schnorr (BIP-340)", "64 bytes", "Deterministic", "Yes (MuSig2)", "Bitcoin Taproot multi-sig & privacy"],
          ["BLS12-381", "48 bytes", "Deterministic", "Yes (100k → 1!)", "Ethereum PoS Beacon Chain attestations"],
        ],
      },
    },
    {
      id: "mpc-threshold-and-passkeys",
      number: "10",
      title: "Threshold Signatures (MPC / FROST) & Phishing-Resistant Passkeys (WebAuthn)",
      lead: "Two modern asymmetric breakthroughs are eliminating passwords and single-key custody risks altogether: Multi-Party Computation (MPC) Threshold Signatures and hardware-bound FIDO2 Passkeys.",
      paragraphs: [
        "In Threshold Signatures (FROST for Schnorr/Ed25519, GG20/CGGMP for ECDSA), a single private key is NEVER assembled in one place—not even at creation! Instead, 3 independent devices run Distributed Key Generation (DKG) so each holds a secret share dᵢ. Any 2 devices jointly compute a standard 64-byte signature over the network without ever reconstructing d, making multi-party custody indistinguishable on-chain from a single-key signature.",
        "Meanwhile, FIDO2 / WebAuthn Passkeys replace phishable passwords with domain-bound P-256 asymmetric keypairs inside your phone or YubiKey Secure Enclave. Because the browser cryptographically binds the origin (`https://yourbank.com`) into the signed challenge, a lookalike phishing site (`https://yourbannk.com`) can NEVER replay or trick your Passkey into signing!",
      ],
      callout: {
        kind: "why",
        title: "Why Passkeys Defeat Even Sophisticated Real-Time Phishing Proxies",
        body: "Unlike SMS codes or 6-digit TOTP authenticator apps (which an attacker's reverse-proxy phishing page can steal and replay in real time), a WebAuthn Passkey signature mathematically covers the TLS origin domain verified by your browser—making cross-domain phishing cryptographically impossible.",
      },
    },
  ],
  entities: [
    { id: "keygen", name: "Bob's KeyGen HSM", role: "Keypair Mint", detail: "Generates private scalar d (or primes p,q) and derives public key Q = d·G inside tamper-proof hardware.", badge: "d → Q", tone: "accent" },
    { id: "ca", name: "Certificate Authority", role: "Trust Anchor", detail: "Signs Bob's X.509 certificate binding domain identity to public key Q so Mallory cannot spoof it.", badge: "X.509", tone: "safe" },
    { id: "directory", name: "Public Key Directory", role: "Open Distribution", detail: "Broadcasts Bob's public key Q openly; Eve may copy Q freely without compromising secrecy.", badge: "Public", tone: "neutral" },
    { id: "alice", name: "Alice (Encapsulator)", role: "Hybrid Sender", detail: "Verifies CA cert, mints a fresh 256-bit AES session key, and locks it under Bob's public key Q.", badge: "Wrap Key", tone: "primary" },
    { id: "ephemeral", name: "Ephemeral AES Key", role: "Bulk Speed Layer", detail: "Single-use symmetric key encrypted once by RSA/ECDH so megabytes of data encrypt at wire speed.", badge: "Session K", tone: "accent" },
    { id: "eve", name: "Eve / Mallory", role: "Adversary", detail: "Sees Q, ciphertext, and wrapped key—faces the Elliptic Curve Discrete Log Problem (ECDLP).", badge: "ECDLP", tone: "warn" },
    { id: "bob-dec", name: "Bob's Private Unwrapper", role: "Trapdoor Inverse", detail: "Applies private key d to unwrap the ephemeral AES session key and decrypt Alice's payload.", badge: "Private d", tone: "safe" },
  ],
  interactions: [
    { phase: "01 · Keypair", actor: "Bob HSM", target: "CA & Directory", artifact: "Public Key Q = d·G", detail: "Private key d never leaves Bob's HSM; public key Q is certified by the CA and published." },
    { phase: "02 · Cert Verify", actor: "Alice", target: "CA Root Key", artifact: "Verified Identity", detail: "Alice checks the CA signature on Bob's certificate to defeat Mallory's rogue-key substitution." },
    { phase: "03 · Hybrid Wrap", actor: "Alice", target: "Network Envelope", artifact: "[Enc_Q(K_aes) ∥ AES_K(M)]", detail: "Alice wraps a fresh symmetric key K_aes with Bob's public key and encrypts the message with K_aes." },
    { phase: "04 · Trapdoor Wall", actor: "Eve", target: "Intercepted Envelope", artifact: "Cannot solve d from Q", detail: "Knowing G and Q = d·G gives Eve no shortcut to recover private scalar d." },
    { phase: "05 · Unwrap", actor: "Bob HSM", target: "Plaintext M", artifact: "K_aes → M", detail: "Bob multiplies Alice's ephemeral point by private d to recover K_aes and decrypt the payload." },
  ],
  equations: [
    { name: "RSA Encryption & Decryption", latex: "c \\equiv m^{e} \\pmod{n}, \\qquad m \\equiv c^{d} \\pmod{n}, \\qquad e \\cdot d \\equiv 1 \\pmod{\\phi(n)}", meaning: "Modular exponentiation with public exponent e is inverted only with private exponent d derived from p and q." },
    { name: "Elliptic Curve Group Law (secp256k1)", latex: "y^2 \\equiv x^3 + 7 \\pmod{p}, \\qquad Q = \\underbrace{G + G + \\dots + G}_{d\\text{ times}} = d \\cdot G", meaning: "Double-and-add scalar multiplication computes Q in 256 steps; inverting Q → d takes ~2^128 steps." },
    { name: "ECDH Shared Secret", latex: "S_{\\text{Alice}} = a \\cdot (b \\cdot G) = (ab)\\cdot G = b \\cdot (a \\cdot G) = S_{\\text{Bob}}", meaning: "Commutativity of scalar multiplication lets Alice and Bob compute an identical secret S over a public wire." },
  ],
  threats: [
    { attack: "Man-in-the-Middle Key Swap", mechanism: "Mallory intercepts Bob's public key and hands Alice her own public key instead.", defense: "PKI Certificate Chains (X.509), Certificate Transparency logs, and SSH host-key pinning." },
    { attack: "Harvest Now, Decrypt Later (Quantum)", mechanism: "Adversaries store RSA/ECC handshakes today to break with future Shor's algorithm quantum computers.", defense: "Post-quantum hybrid KEMs like ML-KEM-768 (Kyber) + X25519 already rolling out in TLS 1.3." },
    { attack: "Timing & Side-Channel Leaks", mechanism: "Measuring CPU cache latency during scalar multiplication to infer bits of private key d.", defense: "Constant-time Montgomery ladder arithmetic and hardware secure enclaves (HSM)." },
  ],
  seeAlso: [
    { targetId: "crypto-post-quantum", label: "Post-Quantum & AI Threats", reason: "Full deep-dive on breaking RSA with Quantum + AI acceleration and migrating to ML-KEM / ML-DSA." },
    { targetId: "crypto-symmetric", label: "Symmetric Encryption & Decryption", reason: "See the fast AES-GCM cipher that encrypts the bulk payload inside a hybrid envelope." },
    { targetId: "crypto-foundations", label: "Cryptography in General", reason: "Review ECDSA digital signatures and SHA-256 hashing." },
  ],
  realWorldUses: ["TLS 1.3 ECDHE Handshake", "SSH Public-Key Auth", "PGP / Age File Encryption", "Apple iMessage PQ3", "Hardware Passkeys (WebAuthn)"],
}
