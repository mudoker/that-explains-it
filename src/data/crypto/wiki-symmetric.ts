import type { CryptoLesson } from "./types"

export const WIKI_SYMMETRIC: CryptoLesson = {
  id: "crypto-symmetric",
  name: "Symmetric Encryption & Decryption",
  shortName: "Symmetric (AES-GCM)",
  family: "Block & Stream Ciphers",
  tagline:
    "Single-key high-throughput encryption: how AES-256-GCM and ChaCha20-Poly1305 transform 128-bit state blocks through non-linear S-Boxes, Galois field mixing, and polynomial authentication.",
  summary:
    "Symmetric cryptography uses the exact same secret key K for both encryption and decryption. Because it relies on fast bitwise permutations, lookup tables, and finite-field arithmetic rather than huge prime exponentiation, it runs 1,000× to 10,000× faster than asymmetric ciphers—powering virtually all bulk data encryption on Earth, from HTTPS streams to full-disk SSDs.",
  attackLabel: "Forge Ciphertext Bit",
  attackDescription:
    "Flip 1 bit of ciphertext in transit; watch the receiver's GHASH polynomial tag mismatch and halt decryption before any corrupted plaintext escapes.",
  infobox: [
    { label: "Origin / Standard", value: "Rijndael by Joan Daemen & Vincent Rijmen → NIST FIPS 197 (2001)" },
    { label: "Predecessor Replaced", value: "DES (1977, 56-bit key — broken by EFF Deep Crack in 1998)" },
    { label: "Block / Key Sizes", value: "128-bit block · 128 / 192 / 256-bit keys (10 / 12 / 14 rounds)" },
    { label: "Modern AEAD Modes", value: "AES-256-GCM, ChaCha20-Poly1305, AES-GCM-SIV" },
    { label: "Hardware Throughput", value: "5–12 GB/s per core with Intel AES-NI / ARMv8 Crypto" },
  ],
  keyMetrics: [
    { label: "Block State", value: "4×4 Bytes", note: "128-bit matrix in GF(2⁸)" },
    { label: "AES-256 Rounds", value: "14 Rounds", note: "15 expanded 128-bit subkeys" },
    { label: "Wire Speed", value: "~10 GB/s", note: "Hardware AES-NI pipeline" },
  ],
  sections: [
    {
      id: "origin-and-why",
      number: "1",
      title: "Origin: From DES to Rijndael (AES) & Why Symmetric Ciphers Exist",
      lead: "In 1977, the US standardized DES (Data Encryption Standard) with a 56-bit key. By 1998, a custom $250,000 machine cracked a DES key in 56 hours by brute force—triggering an open global competition to design a replacement that could withstand decades of cryptanalysis.",
      paragraphs: [
        "Out of 15 international submissions, NIST selected Rijndael—designed by Belgian cryptographers Joan Daemen and Vincent Rijmen—as the Advanced Encryption Standard (AES) in 2001. Unlike DES's Feistel network (which transforms only half a block per round), AES is a Substitution–Permutation Network (SPN) that scrambles all 128 bits in every single round using clean algebraic operations over the finite Galois Field GF(2⁸).",
        "Why do we still need symmetric encryption when asymmetric encryption (RSA/ECC) exists? Speed and bandwidth. Encrypting a 4K movie or a 10 GB database backup with RSA would take hours of CPU time and inflate data size. Symmetric ciphers like AES-256-GCM and Daniel J. Bernstein's ChaCha20-Poly1305 execute in a handful of CPU clock cycles per byte, enabling gigabit HTTPS, 5G links, and transparent NVMe disk encryption with almost zero latency overhead.",
      ],
      visualSlot: "symmetric-diffusion",
      visualCaption: "FIG 2.0 — Shannon diffusion in action: flipping a single bit in Byte 0 cascades across all 16 state bytes within 2–3 rounds of AES.",
      callout: {
        kind: "why",
        title: "The Key-Distribution Tradeoff",
        body: "Symmetric encryption is extraordinarily fast, but has one fatal catch: Alice and Bob must BOTH already possess the identical secret key K before speaking. That is why real protocols like TLS 1.3 use Asymmetric Encryption first to negotiate a fresh symmetric key, then immediately switch to AES-GCM for the actual payload.",
      },
      links: [
        { targetId: "crypto-asymmetric", label: "Asymmetric Encryption & Hybrid TLS", reason: "See how ECDHE solves the symmetric key-distribution problem over an open wire." },
      ],
    },
    {
      id: "aead-pipeline",
      number: "2",
      title: "End-to-End AES-256-GCM Encryption & Mirror Decryption Pipeline",
      lead: "Modern symmetric encryption never ships raw ciphertext alone; it uses Authenticated Encryption with Associated Data (AEAD), packaging [Nonce ∥ Ciphertext ∥ 128-bit Auth Tag] into every frame.",
      paragraphs: [
        "On the sender side, Alice starts with a 256-bit shared key K and a unique 96-bit Nonce (Number Used Once) paired with a 32-bit block counter. The Key Expansion Unit stretches K into 15 distinct 128-bit round keys (K0..K14) using byte rotation (RotWord), S-Box substitution (SubWord), and round constants (Rcon). Meanwhile, the AES core encrypts each incrementing counter block to generate an unpredictable keystream that is XORed with plaintext P.",
        "Every resulting ciphertext block C_i is immediately folded into the GHASH Authenticator—a polynomial hash evaluated in GF(2¹²⁸) using secret hash subkey H = AES_K(0¹²⁸). This produces a 128-bit integrity tag T. When Bob receives the wire packet, he recomputes GHASH over the received ciphertext BEFORE decrypting. If Eve flipped even one bit in transit, Bob's tag T' ≠ T and the entire packet is discarded without leaking a single byte of corrupted plaintext.",
      ],
      visualSlot: "symmetric-macro",
      visualCaption: "FIG 2.1 — Nine entities in a live AES-256-GCM pipeline. Toggle 'Forge Ciphertext Bit' above to observe GHASH aborting decryption upon a 1-bit wire modification.",
      equation: {
        name: "AES-GCM Counter Mode & Polynomial Auth Tag",
        latex: "C_i = P_i \\oplus \\text{AES}_K(\\text{Nonce} \\parallel \\text{ctr}_i), \\qquad T = \\left(\\sum_{i=1}^{m} C_i H^{m-i+1}\\right) \\oplus \\text{AES}_K(\\text{Nonce} \\parallel 1)",
        meaning: "XOR with the AES counter keystream is its own inverse for decryption, while GHASH authenticates every ciphertext block in GF(2^128).",
      },
    },
    {
      id: "aes-state-matrix",
      number: "3",
      title: "Minute Details: Inside the AES 4×4 Byte State Matrix",
      lead: "Every 16-byte block entering AES is arranged column-by-column into a 4×4 grid of bytes. Each of the 14 rounds executes four precisely engineered, invertible byte transformations.",
      paragraphs: [
        "1. SubBytes (Non-Linear Confusion): Every single byte s[r,c] is replaced via the 256-entry Rijndael S-Box (for example, 0x53 → 0xED). Mathematically, the S-Box computes the multiplicative inverse of the byte in GF(2⁸) modulo x⁸+x⁴+x³+x+1, followed by an affine bit transform—eliminating algebraic patterns that linear and differential cryptanalysis exploit.",
        "2. ShiftRows & 3. MixColumns (Full-Block Diffusion): ShiftRows cyclically shifts row 0 by 0 bytes, row 1 left by 1, row 2 left by 2, and row 3 left by 3 so bytes from each column disperse across all four columns. MixColumns then multiplies each 4-byte column by a Maximum Distance Separable (MDS) matrix in GF(2⁸). Together, changing 1 single input bit diffuses across all 128 state bits in just 2 rounds! Finally, 4. AddRoundKey XORs all 16 bytes with the active 128-bit round subkey K[r]. Because every step is a bijection, direct block decryption simply runs InvShiftRows, InvSubBytes, InvMixColumns, and AddRoundKey in reverse key order K14 → K0.",
      ],
      visualSlot: "symmetric-matrix",
      visualCaption: "FIG 2.2 — Live byte-level AES 4×4 state matrix stepping through SubBytes, ShiftRows, MixColumns, and AddRoundKey alongside the inverse decryption mirror.",
      callout: {
        kind: "detail",
        title: "Why Round 14 Omits MixColumns",
        body: "The final round of AES intentionally skips MixColumns. Because MixColumns is a linear operation with no secret key mixed after it once K14 is applied, an attacker could simply invert a trailing MixColumns for free without knowing K14—so omitting it saves latency with zero security loss.",
      },
    },
    {
      id: "cipher-modes",
      number: "4",
      title: "Block Cipher Modes: Why ECB Leaks Patterns & Why CTR/GCM Won",
      lead: "A raw block cipher only encrypts a single 16-byte block. A 'Mode of Operation' defines how to safely encrypt multi-megabyte messages—and choosing the wrong mode completely breaks security even with AES-256.",
      paragraphs: [
        "Electronic Codebook (ECB) mode encrypts each 16-byte block independently with the same key K. If two plaintext blocks are identical (P₁ = P₃), their ciphertexts are ALWAYS identical (C₁ = C₃)—which is why encrypting a bitmap image in ECB mode famously leaves the entire silhouette of the Linux penguin visible!",
        "Cipher Block Chaining (CBC) fixed pattern leakage by XORing each plaintext block with the previous ciphertext block (starting with a random IV), but CBC is strictly sequential during encryption and historically suffered devastating Padding Oracle attacks (POODLE, Lucky13). Modern standards like TLS 1.3 banned both ECB and CBC, mandating parallelizable Counter-based AEAD modes (AES-GCM and ChaCha20-Poly1305) where every block encrypts an independent (Nonce ∥ Counter) tuple simultaneously across CPU cores and authenticates with a MAC tag.",
      ],
      visualSlot: "symmetric-modes",
      visualCaption: "FIG 2.3 — Live side-by-side comparison of ECB (leaking identical blocks P₁ = P₃ → C₁ = C₃), CBC (serial chaining), and CTR/GCM (parallel keystream + GHASH).",
      table: {
        caption: "Comparison of Modern Symmetric Ciphers & Modes",
        headers: ["Cipher / Mode", "Parallel Encrypt", "Built-in Auth Tag", "Nonce Reuse Risk", "Primary Deployment"],
        rows: [
          ["AES-ECB", "Yes", "No (Vulnerable)", "N/A (Deterministic)", "FORBIDDEN for multi-block data"],
          ["AES-CBC + HMAC", "No (Serial)", "Manual (Encrypt-then-MAC)", "Low (leaks prefix)", "Legacy TLS 1.2, older VPNs"],
          ["AES-256-GCM", "Yes (Full SIMD)", "Yes (128-bit GHASH)", "CATASTROPHIC (leaks keystream & H)", "TLS 1.3, QUIC, Cloud KMS"],
          ["ChaCha20-Poly1305", "Yes (ARX ops)", "Yes (128-bit Poly1305)", "CATASTROPHIC", "WireGuard, Mobile TLS (no AES-NI)"],
          ["AES-GCM-SIV", "Yes", "Yes (Synthetic IV)", "Safe (only leaks exact equality)", "Stateless cloud storage & microservices"],
        ],
      },
    },
    {
      id: "nonce-hygiene-and-pitfalls",
      number: "5",
      title: "Critical Operational Pitfalls: Nonce Reuse & Quantum Grover Bounds",
      lead: "AES-256 has no known practical algebraic break after 25 years of global cryptanalysis, yet real deployments still fail when engineers misuse nonces or forget authentication.",
      paragraphs: [
        "In AES-GCM or ChaCha20, reusing the same (Key, Nonce) pair even ONCE is catastrophic: XORing two ciphertexts cancels out the keystream (C₁ ⊕ C₂ = P₁ ⊕ P₂), immediately exposing both plaintexts AND allowing an attacker to solve for the GHASH authentication key H to forge arbitrary future packets. Always derive nonces from a monotonic counter or use 192-bit random nonces (XChaCha20-Poly1305). Against future quantum computers, Grover's search algorithm only halves effective key length—meaning AES-256 still retains a massive 128-bit post-quantum security margin.",
      ],
      links: [
        { targetId: "crypto-foundations", label: "Cryptography in General", reason: "Review why hardware CSPRNG entropy is essential for nonces and keys." },
        { targetId: "crypto-asymmetric", label: "Asymmetric Encryption (RSA & ECC)", reason: "Explore how public-key cryptography wraps and delivers symmetric session keys." },
      ],
    },
    {
      id: "stream-ciphers-chacha20",
      number: "6",
      title: "Stream Ciphers & ChaCha20-Poly1305 (Constant-Time ARX Design)",
      lead: "AES is unbeatable on CPUs with dedicated AES-NI silicon—but on low-power ARM smartphones, IoT microcontrollers, and older servers without hardware AES instructions, table-driven AES software is slow and vulnerable to cache-timing attacks.",
      paragraphs: [
        "To solve this, Daniel J. Bernstein designed ChaCha20 (2008), paired with the Poly1305 authenticator in RFC 8439. ChaCha20 organizes a 4×4 matrix of 32-bit words—four constant words ('expand 32-byte k'), eight 256-bit key words, one 32-bit block counter, and three 96-bit nonce words—and runs 20 rounds of ARX Quarter-Rounds (modular Addition, bit Rotation, and XOR).",
        "Because ARX uses ZERO lookup tables and ZERO secret-dependent branches, ChaCha20 executes in strictly constant time on every CPU architecture on Earth and runs 3× faster than software AES on mobile devices—making ChaCha20-Poly1305 the mandatory cipher of WireGuard VPN and a first-class TLS 1.3 cipher suite.",
      ],
      visualSlot: "symmetric-chacha",
      visualCaption: "FIG 2.4 — Live ChaCha20 4×4 32-bit word state matrix pulsing through constant-time Add-Rotate-XOR (ARX) column quarter-rounds.",
      equation: {
        name: "ChaCha20 ARX Quarter-Round",
        latex: "a \\mathrel{+}= b;\\; d \\mathrel{\\oplus}= a;\\; d \\lll 16 \\quad\\longrightarrow\\quad c \\mathrel{+}= d;\\; b \\mathrel{\\oplus}= c;\\; b \\lll 12",
        meaning: "Pure Add-XOR-Rotate operations eliminate S-Box cache-timing leaks while diffusing bits across all 512 state bits.",
      },
    },
    {
      id: "envelope-encryption-kms",
      number: "7",
      title: "Cloud KMS Envelope Encryption & Zero-Downtime Key Rotation",
      lead: "Sending a 10 GB database backup to a Hardware Security Module (HSM) over the network for encryption would choke bandwidth—Envelope Encryption solves this with a two-tier key hierarchy.",
      paragraphs: [
        "In production cloud systems (AWS KMS, GCP Cloud KMS, HashiCorp Vault), your application generates a fresh 256-bit Data Encryption Key (DEK) locally in RAM and encrypts the 10 GB file at hardware AES-NI speed (>5 GB/s). It then sends ONLY the tiny 32-byte DEK to the Cloud KMS HSM to be encrypted ('wrapped') under a root Key Encryption Key (KEK) that never leaves the tamper-resistant HSM silicon.",
        "The encrypted file and the wrapped DEK are stored together. When security policy mandates annual key rotation, the KMS simply re-wraps the 32-byte DEK under a new KEK in microseconds—eliminating the need to decrypt and re-encrypt terabytes of stored object data.",
      ],
      visualSlot: "symmetric-envelope",
      visualCaption: "FIG 2.6 — Interactive 3D Envelope Encryption architecture: fast local AES-256 DEK encrypts bulk files while the Cloud KMS HSM vault wraps only the 32-byte key.",
      equation: {
        name: "Two-Tier Envelope Encryption",
        latex: "C_{\\text{data}} = \\text{AES-GCM}_{\\text{DEK}}(M), \\qquad C_{\\text{key}} = \\text{Wrap}_{\\text{KEK}}(\\text{DEK})",
        meaning: "Bulk throughput stays local at CPU speed while master key custody stays hardware-isolated inside the HSM.",
      },
    },
    {
      id: "aead-pitfalls-and-siv",
      number: "8",
      title: "AEAD Failure Modes: The GCM Nonce-Reuse 'Forbidden Attack' & AES-GCM-SIV",
      lead: "AES-256-GCM is extraordinarily fast and secure—provided you NEVER violate its single golden rule: never encrypt two different messages with the same (Key, Nonce) pair.",
      paragraphs: [
        "Because AES-GCM uses CTR mode internally, encrypting two plaintexts M₁ and M₂ under the same Key K and 96-bit Nonce N generates the EXACT same keystream S. XORing the two ciphertexts immediately cancels the keystream (`C₁ ⊕ C₂ = M₁ ⊕ M₂`), leaking both plaintexts. Worse still, in Antoine Joux's 'Forbidden Attack', reusing a GCM nonce even ONCE exposes a polynomial equation in GF(2¹²⁸) that lets an attacker recover the secret GHASH authentication key H—allowing them to forge arbitrary valid authentication tags for ALL future messages under that key!",
        "Because random 96-bit nonces hit the Birthday Paradox collision bound after ~2³² (~4 billion) messages under one key, high-throughput systems either use strict monotonic counters (TLS 1.3), rotate keys every ~2³⁰ packets, switch to 192-bit-nonce XChaCha20-Poly1305 (safe for random nonces up to ~2⁸⁰ messages), or adopt Nonce-Misuse-Resistant AES-GCM-SIV (RFC 8452), which derives a synthetic IV from the plaintext itself.",
      ],
      equation: {
        name: "CTR Keystream Cancellation on Nonce Reuse",
        latex: "C_1 \\oplus C_2 = (M_1 \\oplus S) \\oplus (M_2 \\oplus S) = M_1 \\oplus M_2",
        meaning: "Reusing a (Key, Nonce) pair cancels the keystream completely and breaks both confidentiality and GCM GHASH authenticity.",
      },
      table: {
        caption: "Modern AEAD Ciphers & Nonce Safety Limits",
        headers: ["AEAD Cipher", "Nonce Size", "Random Nonce Limit", "Best Fit"],
        rows: [
          ["AES-256-GCM", "96 bits", "2³² msgs (use counter!)", "TLS 1.3, servers with AES-NI hardware"],
          ["ChaCha20-Poly1305", "96 bits", "2³² msgs (use counter!)", "Mobile ARM CPUs, WireGuard, constant-time software"],
          ["XChaCha20-Poly1305", "192 bits", "2⁸⁰ msgs (random safe!)", "Stateless cloud encryption, libsodium default"],
          ["AES-256-GCM-SIV", "96 bits", "Misuse-resistant!", "Distributed systems where nonce uniqueness is hard"],
        ],
      },
    },
    {
      id: "disk-encryption-xts",
      number: "9",
      title: "Full-Disk & Storage Encryption: AES-XTS, Sector Tweaks & Why GCM Doesn't Fit",
      lead: "Encrypting a 2 TB NVMe SSD is fundamentally different from encrypting a network packet: disk sectors have fixed 512-byte or 4 KB sizes with zero room to append a 12-byte nonce and 16-byte authentication tag.",
      paragraphs: [
        "If you encrypted every 4 KB disk sector with raw AES-ECB or a reused CTR counter, identical file blocks across the drive would produce identical ciphertext—and overwriting a single sector would reuse the keystream! Full-disk encryption standards (BitLocker, FileVault 2, Linux dm-crypt/LUKS) solve this with AES-XTS (XEX-based Tweaked-codebook mode with ciphertext Stealing, IEEE 1619).",
        "AES-XTS splits the key into two halves (K₁, K₂): it encrypts the disk's physical sector number i using K₂ to generate a unique per-sector Tweak T = AES_{K₂}(i) · αʲ in GF(2¹²⁸), then XORs T before and after encrypting each 16-byte block with K₁. This guarantees zero storage expansion, random-access sector reads/writes, and distinct ciphertexts even when identical files sit at different disk offsets.",
      ],
      equation: {
        name: "AES-XTS Tweaked Sector Block Encryption",
        latex: "C_j = \\text{AES}_{K_1}\\!\\left(P_j \\oplus T_j\\right) \\oplus T_j, \\qquad T_j = \\text{AES}_{K_2}(\\text{sector}) \\otimes \\alpha^j \\;\\text{ in }\\; \\text{GF}(2^{128})",
        meaning: "Multiplying the encrypted sector index by powers of α gives every 16-byte block on disk a unique tweak with zero extra storage bytes.",
      },
    },
    {
      id: "hardware-acceleration-aesni",
      number: "10",
      title: "Hardware Acceleration (AES-NI, ARMv8 Crypto) & Cache-Timing Defenses",
      lead: "Before hardware AES instructions arrived in 2010, software AES implementations used 4 KB lookup tables (T-tables) in L1 cache—which leaked secret key bytes to co-located VMs via cache-timing side-channels.",
      paragraphs: [
        "Modern x86-64 CPUs (AES-NI + PCLMULQDQ) and ARM64 chips (Apple M-series, AWS Graviton) execute an entire AES round—SubBytes, ShiftRows, MixColumns, and AddRoundKey—in a single constant-time silicon instruction (`AESENC`) with zero data-dependent memory lookups. Not only does this boost throughput from ~200 MB/s to >15 GB/s per core, it completely eliminates L1 cache-timing key extraction.",
        "On embedded microcontrollers or legacy ARM devices lacking AES silicon, ChaCha20-Poly1305 shines because its entire state transition uses only 32-bit Addition, Rotation, and XOR (ARX) operations—which are naturally constant-time on every CPU ever built and 3× faster than bit-sliced software AES.",
      ],
      table: {
        caption: "Symmetric Cipher Throughput & Side-Channel Safety by Hardware",
        headers: ["Platform", "AES-256-GCM", "ChaCha20-Poly1305", "Timing Safety"],
        rows: [
          ["Modern x86-64 / Apple Silicon", "8–20 GB/s (AES-NI / ARMv8)", "3–6 GB/s (AVX2 / NEON)", "Constant-time in silicon"],
          ["Budget ARM Phone / IoT", "0.1–0.3 GB/s (software)", "0.6–1.5 GB/s (NEON)", "ChaCha20 natively constant-time"],
          ["Legacy Lookup-Table AES", "~0.2 GB/s (T-tables)", "N/A", "VULNERABLE to L1 cache-timing!"],
        ],
      },
    },
  ],
  entities: [
    { id: "keyvault", name: "Shared Secret Key K", role: "256-bit Master Key", detail: "Identical key held by both Alice and Bob; must never be exposed on the wire.", badge: "256-bit", tone: "accent" },
    { id: "nonce", name: "Nonce / IV Counter", role: "Uniqueness Guard", detail: "96-bit nonce + 32-bit block counter ensures identical plaintext blocks encrypt differently.", badge: "96+32b", tone: "neutral" },
    { id: "keysched", name: "Key Expansion Unit", role: "Round Key Generator", detail: "Derives 15 distinct 128-bit round keys (K0..K14) using RotWord, SubWord, and Rcon.", badge: "K0..K14", tone: "primary" },
    { id: "aes-enc", name: "AES Encryption Core", role: "Confusion & Diffusion", detail: "Applies SubBytes, ShiftRows, MixColumns, and AddRoundKey across 14 rounds.", badge: "Encrypt", tone: "primary" },
    { id: "ghash", name: "GHASH Authenticator", role: "Integrity Tag", detail: "Computes a 128-bit polynomial MAC in GF(2^128) over ciphertext and AAD headers.", badge: "128b Tag", tone: "accent" },
    { id: "eve", name: "Eve on Channel", role: "Passive Sniffer", detail: "Captures [Nonce ∥ Ciphertext ∥ Tag], but cannot invert AES without key K.", badge: "Blocked", tone: "warn" },
    { id: "aes-dec", name: "AES Decryption Core", role: "Mirror Pipeline", detail: "Verifies GHASH tag first, then reverses round keys (or XORs CTR keystream) to recover plaintext.", badge: "Decrypt", tone: "safe" },
  ],
  interactions: [
    { phase: "01 · Key Schedule", actor: "Secret Key K", target: "Key Expansion", artifact: "Round Keys K0..K14", detail: "Master key expands into independent round subkeys so no two rounds reuse the same mask." },
    { phase: "02 · Confusion", actor: "State Matrix", target: "Rijndael S-Box", artifact: "SubBytes(s_i,j)", detail: "Each byte is replaced nonlinearly via multiplicative inverse in GF(2^8) + affine transform." },
    { phase: "03 · Diffusion", actor: "State Matrix", target: "ShiftRows & MixCols", artifact: "Full-Block Avalanche", detail: "Rows shift left by 0,1,2,3 bytes and columns multiply by MDS matrix, spreading 1 byte across all 16." },
    { phase: "04 · Authenticate", actor: "Ciphertext C", target: "GHASH Unit", artifact: "128-bit Auth Tag T", detail: "Every ciphertext block is folded into a GF(2^128) polynomial tag attached to the wire packet." },
    { phase: "05 · Mirror Decrypt", actor: "Bob Receiver", target: "Plaintext Output", artifact: "Verified Plaintext P", detail: "Bob recomputes T' with shared K; if T' = T, inverse rounds (or CTR XOR) recover exact bytes." },
  ],
  equations: [
    { name: "AES Round Transformation", latex: "S^{(r)} = \\text{AddRoundKey}\\!\\big(\\text{MixColumns}(\\text{ShiftRows}(\\text{SubBytes}(S^{(r-1)}))),\\, K^{(r)}\\big)", meaning: "Each AES round combines nonlinear byte substitution, row permutation, column diffusion, and round-key XOR." },
    { name: "AES-CTR Keystream Mode", latex: "C_i = P_i \\oplus \\text{AES}_K(\\text{Nonce} \\parallel \\text{ctr}_i), \\qquad P_i = C_i \\oplus \\text{AES}_K(\\text{Nonce} \\parallel \\text{ctr}_i)", meaning: "Encrypting incrementing counters turns AES into a parallelizable stream cipher where XOR is its own inverse." },
    { name: "GCM Polynomial Auth Tag", latex: "T = \\left(\\sum_{i=1}^{m} C_i \\cdot H^{m-i+1}\\right) \\oplus \\text{AES}_K(\\text{Nonce} \\parallel 1) \\pmod{x^{128}+x^7+x^2+x+1}", meaning: "GHASH authenticates ciphertext in GF(2^128) with hash subkey H = AES_K(0^128)." },
  ],
  threats: [
    { attack: "Nonce Reuse in GCM/CTR", mechanism: "Encrypting two messages with the same (K, Nonce) reveals P1 ⊕ P2 and leaks GHASH key H.", defense: "Strict monotonic 96-bit counters or AES-GCM-SIV nonce-misuse-resistant modes." },
    { attack: "ECB Pattern Leakage", mechanism: "Encrypting identical plaintext blocks independently preserves visual patterns (ECB penguin).", defense: "Never use ECB; always use authenticated streaming/chained modes like AES-GCM or ChaCha20-Poly1305." },
    { attack: "Key Distribution Bottleneck", mechanism: "Sharing secret key K securely before communication over an untrusted network.", defense: "Use asymmetric ECDHE key exchange to negotiate an ephemeral symmetric key per session." },
  ],
  seeAlso: [
    { targetId: "crypto-asymmetric", label: "Asymmetric Encryption & Decryption", reason: "Learn how public-key cryptography delivers the shared symmetric key." },
    { targetId: "crypto-foundations", label: "Cryptography in General", reason: "Explore SHA-256 hashing, CSPRNG entropy, and digital signatures." },
  ],
  realWorldUses: ["TLS 1.3 Record Layer (AES-256-GCM)", "WireGuard VPN (ChaCha20-Poly1305)", "Full-Disk Encryption (FileVault / BitLocker)", "Database Column Encryption"],
}
