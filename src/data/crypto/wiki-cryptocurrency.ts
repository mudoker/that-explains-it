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
      title: "Self-Custody Security, 51% Attacks & Irreversibility",
      lead: "Removing the bank removes counterparty risk and censorship—but shifts 100% of key-custody responsibility onto the user.",
      paragraphs: [
        "There is no 'Forgot Password' button or chargeback desk on a decentralized cryptocurrency network. Because transactions are mathematically irreversible once buried under confirmations, institutions and cautious individuals protect large holdings using air-gapped Hardware Wallets (which sign transactions inside a dedicated secure element without exposing the private key to an internet-connected PC) and Multi-Signature Vaults (e.g., 2-of-3 keys stored in geographically separated locations so losing any single key never loses funds).",
      ],
      links: [
        { targetId: "crypto-foundations", label: "Cryptography in General", reason: "Revisit the 4 cryptographic pillars that make self-custodied digital cash possible." },
        { targetId: "crypto-blockchain", label: "Blockchain Architecture", reason: "Review Merkle proofs, P2P gossip, and fork-choice finality." },
      ],
    },
    {
      id: "lightning-and-multisig",
      number: "6",
      title: "Instant Payments (Lightning Network) & Multi-Sig Custody Architecture",
      lead: "Waiting 10 minutes and paying a $2 on-chain fee doesn't work for buying a $4 coffee. The Lightning Network solves retail payments using cryptographic 2-of-2 Payment Channels.",
      paragraphs: [
        "Alice and Bob lock funds into a shared 2-of-2 Multi-Sig UTXO on Layer 1. Once open, they can trade thousands of instant off-chain payments back and forth in 50 milliseconds for sub-satoshi fees simply by co-signing updated balance sheets—using Hashed Timelock Contracts (HTLCs) to route payments atomically across multiple hops. Only opening and final channel settlement ever touch the base blockchain. For long-term savings, 2-of-3 Multi-Sig vaults distribute signing authority across three independent hardware keys so no single lost or stolen seed phrase can ever lose funds.",
      ],
      visualSlot: "currency-lightning",
      visualCaption: "FIG 5.4 — Live Lightning Network 2-of-2 off-chain balance updates paired with a 2-of-3 Multi-Sig self-custody hardware vault.",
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
